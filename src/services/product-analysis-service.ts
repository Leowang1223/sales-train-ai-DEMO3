import { openaiClient } from '@/libs/openai';

interface ProductData {
  id: string;
  name: string;
  price?: number;
  features: string[];
  benefits: string[];
  faqs: Array<{ question: string; answer: string }>;
  category: string;
  description: string;
  metadata: {
    source: string;
    uploadedAt: Date;
    fileName: string;
    fileType: string;
  };
}

export class ProductAnalysisService {
  private pineconeClient: any = null;

  constructor() {
    // 只在服務端初始化Pinecone
    if (typeof window === 'undefined') {
      this.initializePinecone();
    }
  }

  private async initializePinecone() {
    try {
      const { Pinecone } = await import('@pinecone-database/pinecone');
      this.pineconeClient = new Pinecone({
        apiKey: process.env.PINECONE_API_KEY || '',
      });
    } catch (error) {
      console.warn('Pinecone 初始化失敗，使用模擬模式:', error);
    }
  }

  async analyzeProductContent(
    content: string,
    category: string,
    fileName: string,
    fileType: string
  ): Promise<ProductData> {
    try {
      // 使用OpenAI分析商品內容
      const analysisPrompt = `
請分析以下商品資料，提取結構化資訊：

商品內容：
${content}

請以JSON格式返回以下資訊：
{
  "name": "商品名稱",
  "price": 商品價格（如果有）,
  "features": ["功能1", "功能2", ...],
  "benefits": ["賣點1", "賣點2", ...],
  "faqs": [{"question": "問題", "answer": "答案"}, ...],
  "description": "商品描述"
}

如果資訊不完整，請根據內容合理推斷。
`;

      const response = await openaiClient.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: '你是一個專業的商品分析助手，能夠從各種檔案內容中提取商品資訊。' },
          { role: 'user', content: analysisPrompt }
        ],
        temperature: 0.3,
        max_tokens: 2000
      });

      const analysisResult = response.choices[0]?.message?.content;
      let parsedData;

      try {
        parsedData = JSON.parse(analysisResult || '{}');
      } catch (parseError) {
        // 如果JSON解析失敗，使用預設值
        parsedData = {
          name: fileName.replace(/\.[^/.]+$/, ''), // 移除副檔名
          features: [],
          benefits: [],
          faqs: [],
          description: content.substring(0, 500) + '...'
        };
      }

      const productData: ProductData = {
        id: crypto.randomUUID(),
        name: parsedData.name || fileName.replace(/\.[^/.]+$/, ''),
        price: parsedData.price,
        features: parsedData.features || [],
        benefits: parsedData.benefits || [],
        faqs: parsedData.faqs || [],
        category: category,
        description: parsedData.description || content.substring(0, 500),
        metadata: {
          source: 'upload',
          uploadedAt: new Date(),
          fileName: fileName,
          fileType: fileType
        }
      };

      // 儲存到向量資料庫
      await this.storeProductInVectorDB(productData);

      return productData;

    } catch (error) {
      console.error('商品分析失敗:', error);
      throw new Error('商品分析處理失敗');
    }
  }

  private async storeProductInVectorDB(productData: ProductData) {
    try {
      if (!this.pineconeClient) {
        console.log('Pinecone未初始化，跳過向量儲存');
        return;
      }

      const index = this.pineconeClient.index('product-knowledge');

      // 生成嵌入向量
      const embedding = await this.generateEmbedding(productData);

      // 準備向量資料
      const vectorData = {
        id: productData.id,
        values: embedding,
        metadata: {
          name: productData.name,
          category: productData.category,
          features: JSON.stringify(productData.features),
          benefits: JSON.stringify(productData.benefits),
          description: productData.description,
          fileName: productData.metadata.fileName,
          uploadedAt: productData.metadata.uploadedAt.toISOString()
        }
      };

      // 儲存到Pinecone
      await index.upsert([vectorData]);

      console.log(`商品 ${productData.name} 已儲存到向量資料庫`);

    } catch (error) {
      console.error('向量資料庫儲存失敗:', error);
      // 不拋出錯誤，讓流程繼續
    }
  }

  private async generateEmbedding(productData: ProductData): Promise<number[]> {
    try {
      const textToEmbed = `
商品名稱: ${productData.name}
分類: ${productData.category}
功能: ${productData.features.join(', ')}
賣點: ${productData.benefits.join(', ')}
描述: ${productData.description}
      `.trim();

      const response = await openaiClient.embeddings.create({
        model: 'text-embedding-3-small',
        input: textToEmbed,
        encoding_format: 'float'
      });

      return response.data[0].embedding;

    } catch (error) {
      console.error('生成嵌入向量失敗:', error);
      // 返回零向量作為備用
      return new Array(1536).fill(0);
    }
  }

  async searchProducts(query: string, category?: string, limit: number = 5) {
    try {
      if (!this.pineconeClient) {
        console.log('Pinecone未初始化，返回空結果');
        return { products: [], total: 0 };
      }

      const index = this.pineconeClient.index('product-knowledge');

      // 生成查詢嵌入向量
      const queryEmbedding = await openaiClient.embeddings.create({
        model: 'text-embedding-3-small',
        input: query,
        encoding_format: 'float'
      });

      // 搜尋相似商品
      const searchResponse = await index.query({
        vector: queryEmbedding.data[0].embedding,
        topK: limit,
        includeMetadata: true,
        filter: category ? { category: { $eq: category } } : undefined
      });

      const products = searchResponse.matches?.map((match: any) => ({
        id: match.id,
        name: match.metadata?.name as string,
        category: match.metadata?.category as string,
        features: JSON.parse((match.metadata?.features as string) || '[]'),
        benefits: JSON.parse((match.metadata?.benefits as string) || '[]'),
        description: match.metadata?.description as string,
        score: match.score
      })) || [];

      return { products, total: products.length };

    } catch (error) {
      console.error('商品搜尋失敗:', error);
      return { products: [], total: 0 };
    }
  }
}
