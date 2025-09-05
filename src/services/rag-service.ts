/**
 * RAG 向量資料庫服務
 * 支援多行業知識庫檢索、檔案上傳解析和優化
 */

import { openaiClient } from '@/libs/openai';

export interface KnowledgeItem {
  id: string;
  content: string;
  metadata: {
    industry: string;
    category: string; // 改為支持任意字符串
    tags: string[];
    source: 'system' | 'user_feedback' | 'real_case' | 'uploaded_file';
    effectiveness_score?: number;
    created_at: Date;
    updated_at: Date;
    // 新增檔案相關元資料
    fileName?: string;
    fileType?: string;
    chunkIndex?: number;
    totalChunks?: number;
  };
  embedding?: number[];
}

export interface VectorDocument {
  id: string;
  content: string;
  metadata: {
    fileName: string;
    fileType: string;
    uploadedAt: Date;
    chunkIndex: number;
    totalChunks: number;
    sourceDocument: string;
  };
  embedding?: number[];
}

export interface SearchResult {
  document: VectorDocument;
  similarity: number;
  relevanceScore: number;
}

export interface RAGResult {
  success: boolean;
  results?: SearchResult[];
  summary?: string;
  error?: string;
}

export interface RAGSearchParams {
  query: string;
  industry: string;
  category?: string;
  limit?: number;
  similarity_threshold?: number;
}

export interface RAGSearchResult {
  items: KnowledgeItem[];
  total_count: number;
  search_time_ms: number;
}

// 模擬向量資料庫類別
class VectorDatabase {
  private knowledge_base: Map<string, KnowledgeItem[]> = new Map();

  constructor() {
    this.initializeIndustryData();
  }

  // 初始化各行業基礎資料
  private initializeIndustryData() {
    // 保險業資料
    this.knowledge_base.set('insurance', [
      {
        id: 'ins_001',
        content: '客戶說「我已經有保險了」時，要先認同客戶的保險意識，然後引導分析現有保障的完整性。話術：「很好，您很有保險意識！不過我想請教一下，您現在的保險主要保障哪些風險？醫療、意外、還是壽險？」',
        metadata: {
          industry: 'insurance',
          category: 'objection',
          tags: ['已有保險', '異議處理', '探索需求'],
          source: 'system',
          effectiveness_score: 0.85,
          created_at: new Date(),
          updated_at: new Date()
        }
      },
      {
        id: 'ins_002',
        content: '保險銷售開場黃金30秒：建立專業形象 → 說明拜訪目的 → 創造價值期待。範例：「王先生您好，我是XX保險的資深顧問張專員。今天來是想為您做一個完整的風險評估，很多客戶都發現原來自己的保障有盲點，只需要15分鐘就能幫您檢查...」',
        metadata: {
          industry: 'insurance',
          category: 'script',
          tags: ['開場白', '建立信任', '價值陳述'],
          source: 'real_case',
          effectiveness_score: 0.92,
          created_at: new Date(),
          updated_at: new Date()
        }
      }
    ]);

    // SaaS 資料
    this.knowledge_base.set('technology', [
      {
        id: 'saas_001',
        content: 'SaaS產品演示的DEMO法則：Discover(發現需求) → Explain(解釋方案) → Measure(量化價值) → Optimize(優化決策)。客戶最關心ROI，要先算出時間成本節省，再展示功能。',
        metadata: {
          industry: 'technology',
          category: 'scenario',
          tags: ['產品演示', 'ROI計算', 'SaaS銷售'],
          source: 'system',
          effectiveness_score: 0.88,
          created_at: new Date(),
          updated_at: new Date()
        }
      }
    ]);

    // 製造業資料
    this.knowledge_base.set('manufacturing', [
      {
        id: 'mfg_001',
        content: '製造業客戶重視品質穩定性和供應鏈可靠性。成功案例：某汽車零件廠通過我們的品質管理系統，不良率從3%降到0.5%，每年節省成本200萬。關鍵是要用具體數據和同行案例說話。',
        metadata: {
          industry: 'manufacturing',
          category: 'success_case',
          tags: ['品質管理', '成本節省', '同行案例'],
          source: 'real_case',
          effectiveness_score: 0.94,
          created_at: new Date(),
          updated_at: new Date()
        }
      }
    ]);

    // 房地產資料
    this.knowledge_base.set('real_estate', [
      {
        id: 'real_001',
        content: '房仲銷售心理學：客戶看房時的微表情分析很重要。眼神停留超過3秒的地方就是興趣點，要立即強化說明。如果客戶反覆確認格局圖，代表已經在想像居住情境，這時要引導成交。',
        metadata: {
          industry: 'real_estate',
          category: 'scenario',
          tags: ['看房技巧', '心理分析', '成交信號'],
          source: 'real_case',
          effectiveness_score: 0.89,
          created_at: new Date(),
          updated_at: new Date()
        }
      }
    ]);
  }

  // 關鍵詞抽取
  extractKeywords(text: string): string[] {
    const keywords = [];
    
    // 行業關鍵詞
    const industryKeywords = {
      insurance: ['保險', '保障', '理賠', '保費', '受益人', '保單'],
      technology: ['軟體', '系統', 'SaaS', 'API', '雲端', '數位化'],
      manufacturing: ['生產', '品質', '製造', '工廠', '供應鏈', '成本'],
      real_estate: ['房屋', '地段', '投資', '貸款', '裝潢', '坪數']
    };

    // 銷售場景關鍵詞
    const scenarioKeywords = ['開場', '異議', '成交', '跟進', '演示', '報價'];
    
    // 簡化的關鍵詞抽取邏輯
    for (const [industry, words] of Object.entries(industryKeywords)) {
      for (const word of words) {
        if (text.includes(word)) {
          keywords.push(word);
        }
      }
    }

    for (const word of scenarioKeywords) {
      if (text.includes(word)) {
        keywords.push(word);
      }
    }

    return [...new Set(keywords)];
  }

  // 語意搜尋 (簡化版)
  async semanticSearch(params: RAGSearchParams): Promise<RAGSearchResult> {
    const startTime = Date.now();
    const { query, industry, category, limit = 5, similarity_threshold = 0.7 } = params;
    
    console.log('🔍 RAG 搜尋參數:', params);
    
    // 抽取查詢關鍵詞
    const queryKeywords = this.extractKeywords(query);
    console.log('🏷️ 抽取關鍵詞:', queryKeywords);

    // 獲取行業資料
    const industryData = this.knowledge_base.get(industry) || [];
    
    // 計算相似度並排序
    const scoredItems = industryData
      .filter(item => !category || item.metadata.category === category)
      .map(item => {
        let score = 0;
        
        // 關鍵詞匹配分數
        const itemKeywords = [...item.metadata.tags, ...this.extractKeywords(item.content)];
        const matchCount = queryKeywords.filter(kw => 
          itemKeywords.some(ik => ik.includes(kw) || kw.includes(ik))
        ).length;
        
        score += (matchCount / queryKeywords.length) * 0.6;
        
        // 內容相似度 (簡化版)
        const contentSimilarity = this.calculateTextSimilarity(query, item.content);
        score += contentSimilarity * 0.4;
        
        // 加權效果分數
        if (item.metadata.effectiveness_score) {
          score *= item.metadata.effectiveness_score;
        }

        return { ...item, similarity_score: score };
      })
      .filter(item => item.similarity_score >= similarity_threshold)
      .sort((a, b) => b.similarity_score - a.similarity_score)
      .slice(0, limit);

    const searchTime = Date.now() - startTime;
    
    console.log('✅ RAG 搜尋結果:', {
      found: scoredItems.length,
      top_score: scoredItems[0]?.similarity_score,
      search_time: searchTime
    });

    return {
      items: scoredItems,
      total_count: scoredItems.length,
      search_time_ms: searchTime
    };
  }

  // 簡化的文本相似度計算
  private calculateTextSimilarity(text1: string, text2: string): number {
    const words1 = new Set(text1.toLowerCase().split(/\s+/));
    const words2 = new Set(text2.toLowerCase().split(/\s+/));
    
    const intersection = new Set([...words1].filter(word => words2.has(word)));
    const union = new Set([...words1, ...words2]);
    
    return intersection.size / union.size;
  }

  // 新增知識項目
  async addKnowledgeItem(industry: string, item: Omit<KnowledgeItem, 'id'>): Promise<string> {
    const id = `${industry}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newItem: KnowledgeItem = {
      ...item,
      id
    };

    if (!this.knowledge_base.has(industry)) {
      this.knowledge_base.set(industry, []);
    }

    this.knowledge_base.get(industry)!.push(newItem);
    
    console.log('📝 新增知識項目:', { id, industry, category: item.metadata.category });
    return id;
  }

  // 優化使用者話術
  async optimizeUserScript(originalScript: string, feedback: {
    effectiveness_score: number;
    improvements: string[];
    context: string;
  }): Promise<KnowledgeItem> {
    const optimizedContent = `
原始話術：${originalScript}

優化建議：
${feedback.improvements.map(imp => `• ${imp}`).join('\n')}

使用情境：${feedback.context}

實際效果評分：${feedback.effectiveness_score}/1.0
    `.trim();

    const optimizedItem: Omit<KnowledgeItem, 'id'> = {
      content: optimizedContent,
      metadata: {
        industry: 'general', // 或從 context 推斷
        category: 'user_improvement',
        tags: this.extractKeywords(originalScript),
        source: 'user_feedback',
        effectiveness_score: feedback.effectiveness_score,
        created_at: new Date(),
        updated_at: new Date()
      }
    };

    const id = await this.addKnowledgeItem('general', optimizedItem);
    
    console.log('🔄 優化使用者話術:', { 
      id, 
      original_length: originalScript.length,
      score: feedback.effectiveness_score 
    });

    return { ...optimizedItem, id };
  }

  // 獲取行業統計
  getIndustryStats(): Record<string, { total: number; by_category: Record<string, number> }> {
    const stats: Record<string, { total: number; by_category: Record<string, number> }> = {};

    for (const [industry, items] of this.knowledge_base.entries()) {
      stats[industry] = {
        total: items.length,
        by_category: {}
      };

      for (const item of items) {
        const category = item.metadata.category;
        stats[industry].by_category[category] = (stats[industry].by_category[category] || 0) + 1;
      }
    }

    return stats;
  }
}

// 導出單例實例
export const vectorDB = new VectorDatabase();

// RAG 增強的提示詞生成
export async function generateRAGEnhancedPrompt(
  originalPrompt: string, 
  industry: string,
  functionType: 'teaching' | 'simulation' | 'analysis' | 'general' = 'general'
): Promise<string> {
  try {
    // 搜尋相關知識
    const searchResults = await vectorDB.semanticSearch({
      query: originalPrompt,
      industry,
      limit: 3,
      similarity_threshold: 0.5
    });

    if (searchResults.items.length === 0) {
      console.log('ℹ️ 未找到相關 RAG 內容，使用原始提示');
      return originalPrompt;
    }

    // 構建增強提示
    const relevantKnowledge = searchResults.items
      .map((item, index) => `
${index + 1}. 【${item.metadata.category}】${item.content}
   (效果評分: ${item.metadata.effectiveness_score || 'N/A'} | 來源: ${item.metadata.source})
      `.trim())
      .join('\n\n');

    const enhancedPrompt = `
${originalPrompt}

## 🎯 相關知識庫參考 (基於 RAG 檢索)

${relevantKnowledge}

請基於上述真實案例和最佳實踐，提供更精準和實用的回答。優先參考效果評分較高的內容。
    `.trim();

    console.log('✨ RAG 增強提示詞:', {
      original_length: originalPrompt.length,
      enhanced_length: enhancedPrompt.length,
      knowledge_items: searchResults.items.length,
      search_time: searchResults.search_time_ms
    });

    return enhancedPrompt;

  } catch (error) {
    console.error('❌ RAG 增強失敗:', error);
    return originalPrompt;
  }
}

// ==================== 檔案處理向量化功能 ====================

// 簡單的檔案向量資料庫
class FileVectorStore {
  private documents: VectorDocument[] = [];
  private embeddings: Map<string, number[]> = new Map();
  
  async addDocument(doc: VectorDocument): Promise<void> {
    try {
      // 生成文字嵌入向量
      const embedding = await this.generateEmbedding(doc.content);
      doc.embedding = embedding;
      
      this.documents.push(doc);
      this.embeddings.set(doc.id, embedding);
      
      console.log(`✅ 向量文檔已添加: ${doc.id}`);
    } catch (error) {
      console.error('❌ 添加向量文檔失敗:', error);
      throw error;
    }
  }
  
  async search(query: string, topK: number = 5): Promise<SearchResult[]> {
    try {
      const queryEmbedding = await this.generateEmbedding(query);
      
      const results: SearchResult[] = [];
      
      for (const doc of this.documents) {
        if (doc.embedding) {
          const similarity = this.cosineSimilarity(queryEmbedding, doc.embedding);
          results.push({
            document: doc,
            similarity,
            relevanceScore: similarity * 100
          });
        }
      }
      
      // 按相似度排序並返回前 topK 個結果
      return results
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, topK);
        
    } catch (error) {
      console.error('❌ 向量搜索失敗:', error);
      return [];
    }
  }
  
  private async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await openaiClient.embeddings.create({
        model: 'text-embedding-3-small',
        input: text.substring(0, 8000) // 限制輸入長度
      });
      
      return response.data[0].embedding;
    } catch (error) {
      console.error('生成嵌入向量失敗:', error);
      // 返回隨機向量作為備用
      return Array.from({ length: 1536 }, () => Math.random());
    }
  }
  
  private cosineSimilarity(a: number[], b: number[]): number {
    const dotProduct = a.reduce((sum, a_i, i) => sum + a_i * b[i], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, a_i) => sum + a_i * a_i, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, b_i) => sum + b_i * b_i, 0));
    
    if (magnitudeA === 0 || magnitudeB === 0) return 0;
    return dotProduct / (magnitudeA * magnitudeB);
  }
  
  getDocumentCount(): number {
    return this.documents.length;
  }
  
  getAllDocuments(): VectorDocument[] {
    return [...this.documents];
  }
  
  clear(): void {
    this.documents = [];
    this.embeddings.clear();
  }
}

// 全局檔案向量資料庫實例
export const fileVectorStore = new FileVectorStore();

// 文字分塊函數
export function chunkText(text: string, chunkSize: number = 1000, overlap: number = 200): string[] {
  const chunks: string[] = [];
  let start = 0;
  
  while (start < text.length) {
    let end = start + chunkSize;
    
    // 如果不是最後一塊，尋找最近的句號或換行符
    if (end < text.length) {
      const nextPeriod = text.indexOf('。', start + chunkSize - overlap);
      const nextNewline = text.indexOf('\n', start + chunkSize - overlap);
      
      if (nextPeriod !== -1 && nextPeriod <= start + chunkSize + overlap) {
        end = nextPeriod + 1;
      } else if (nextNewline !== -1 && nextNewline <= start + chunkSize + overlap) {
        end = nextNewline + 1;
      }
    }
    
    chunks.push(text.substring(start, end).trim());
    start = end - overlap;
  }
  
  return chunks.filter(chunk => chunk.length > 0);
}

// 將解析後的資料加入向量資料庫
export async function addToVectorStore(parsedData: any): Promise<{ success: boolean; error?: string }> {
  try {
    const chunks = chunkText(parsedData.content);
    
    for (let i = 0; i < chunks.length; i++) {
      const docId = `${parsedData.metadata.fileName}_chunk_${i}_${Date.now()}`;
      
      const vectorDoc: VectorDocument = {
        id: docId,
        content: chunks[i],
        metadata: {
          fileName: parsedData.metadata.fileName,
          fileType: parsedData.metadata.fileType,
          uploadedAt: parsedData.metadata.extractedAt || new Date(),
          chunkIndex: i,
          totalChunks: chunks.length,
          sourceDocument: parsedData.metadata.fileName
        }
      };
      
      await fileVectorStore.addDocument(vectorDoc);
    }
    
    console.log(`✅ 成功將 ${chunks.length} 個文字塊加入向量資料庫`);
    return { success: true };
    
  } catch (error) {
    console.error('❌ 加入向量資料庫失敗:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '向量化處理失敗'
    };
  }
}

// RAG 檢索函數
export async function searchVectorStore(query: string, topK: number = 5): Promise<RAGResult> {
  try {
    if (fileVectorStore.getDocumentCount() === 0) {
      return {
        success: false,
        error: '向量資料庫為空，請先上傳並解析檔案'
      };
    }
    
    const results = await fileVectorStore.search(query, topK);
    
    if (results.length === 0) {
      return {
        success: true,
        results: [],
        summary: '未找到相關內容'
      };
    }
    
    // 生成檢索結果摘要
    const relevantContent = results
      .map(r => r.document.content)
      .join('\n\n');
    
    const summary = await generateRAGSummary(query, relevantContent);
    
    return {
      success: true,
      results,
      summary
    };
    
  } catch (error) {
    console.error('❌ RAG 檢索失敗:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '檢索過程中發生錯誤'
    };
  }
}

// 生成檢索結果摘要
async function generateRAGSummary(query: string, relevantContent: string): Promise<string> {
  try {
    const prompt = `基於以下檢索到的內容，回答用戶的問題。

用戶問題：${query}

相關內容：
${relevantContent}

請提供簡潔、準確的回答，如果內容不足以回答問題，請說明缺少什麼資訊。`;

    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: '你是一個專業的資訊摘要助手，能夠基於提供的內容準確回答問題。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 500
    });
    
    return response.choices[0]?.message?.content || '無法生成摘要';
    
  } catch (error) {
    console.error('❌ 生成摘要失敗:', error);
    return '摘要生成過程中發生錯誤';
  }
}

// 獲取檔案向量資料庫狀態
export function getVectorStoreStatus(): {
  documentCount: number;
  documents: Array<{fileName: string; fileType: string; chunkCount: number}>;
} {
  const allDocs = fileVectorStore.getAllDocuments();
  const fileMap = new Map<string, {fileType: string; chunkCount: number}>();
  
  allDocs.forEach(doc => {
    const fileName = doc.metadata.fileName;
    if (fileMap.has(fileName)) {
      fileMap.get(fileName)!.chunkCount++;
    } else {
      fileMap.set(fileName, {
        fileType: doc.metadata.fileType,
        chunkCount: 1
      });
    }
  });
  
  const documents = Array.from(fileMap.entries()).map(([fileName, info]) => ({
    fileName,
    fileType: info.fileType,
    chunkCount: info.chunkCount
  }));
  
  return {
    documentCount: allDocs.length,
    documents
  };
}

// 清空檔案向量資料庫
export function clearVectorStore(): void {
  fileVectorStore.clear();
  console.log('📁 檔案向量資料庫已清空');
}
