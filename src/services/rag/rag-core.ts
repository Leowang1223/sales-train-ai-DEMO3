// RAG 核心服務 - 資料匯入、向量化、檢索、引用標註、幻覺防護
import { OpenAI } from 'openai';
import { 
  RAGRequest, 
  RAGResponse, 
  RAGResult, 
  DocumentProcessingResult,
  TextChunk,
  HallucinationFlag 
} from '@/types/rag';
import { SalesSimulationConfig } from '@/config/sales-sim';
import { LocalVectorStore } from './local-vector-store';
import { HallucinationGuard } from './hallucination-guard';

export class RAGCoreService {
  private openai: OpenAI;
  private vectorStore: LocalVectorStore;
  private hallucinationGuard: HallucinationGuard;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.vectorStore = new LocalVectorStore();
    this.hallucinationGuard = new HallucinationGuard();
  }

  /**
   * 處理文檔並建立向量索引
   */
  async processDocument(
    file: File | Buffer, 
    metadata: { filename: string; type: string }
  ): Promise<DocumentProcessingResult> {
    const startTime = Date.now();
    
    try {
      // 1. 文檔解析
      const text = await this.extractText(file, metadata.type);
      
      // 2. 文本分塊
      const chunks = this.chunkText(text);
      
      // 3. 生成嵌入向量
      const chunksWithEmbeddings = await this.generateEmbeddings(chunks);
      
      // 4. 存儲到向量庫
      const documentId = await this.vectorStore.addDocument({
        filename: metadata.filename,
        type: metadata.type as any,
        chunks: chunksWithEmbeddings,
        metadata: {
          title: metadata.filename,
          createdDate: Date.now(),
          wordCount: text.length,
          language: 'zh-TW',
        },
      });

      return {
        documentId,
        chunks: chunks.map(chunk => ({
          id: chunk.id,
          text: chunk.text,
          startIndex: chunk.startIndex,
          endIndex: chunk.endIndex,
        })),
        metadata: {
          title: metadata.filename,
          createdDate: Date.now(),
          wordCount: text.length,
          language: 'zh-TW',
        },
        processingTime: Date.now() - startTime,
        status: 'success',
      };
    } catch (error) {
      return {
        documentId: '',
        chunks: [],
        metadata: {},
        processingTime: Date.now() - startTime,
        status: 'failed',
        errors: [error instanceof Error ? error.message : String(error)],
      };
    }
  }

  /**
   * 執行 RAG 檢索
   */
  async search(request: RAGRequest): Promise<RAGResponse> {
    const startTime = Date.now();
    
    try {
      // 1. 生成查詢向量
      const queryEmbedding = await this.generateQueryEmbedding(request.query);
      
      // 2. 向量搜索
      const searchResults = await this.vectorStore.search({
        embedding: queryEmbedding,
        topK: request.topK || SalesSimulationConfig.rag.topK,
        minScore: request.minScore || SalesSimulationConfig.rag.minScore,
        filters: request.filters,
      });

      // 3. 重排序 (如果啟用)
      const rerankedResults = SalesSimulationConfig.rag.rerank 
        ? await this.rerank(request.query, searchResults)
        : searchResults;

      // 4. 格式化結果
      const ragResults = await this.formatResults(rerankedResults, request.query);

      // 5. 幻覺檢測
      const hallucinationFlags = await this.hallucinationGuard.validateResults(
        request.query,
        ragResults
      );

      return {
        results: ragResults,
        totalMatches: searchResults.length,
        processingTime: Date.now() - startTime,
        confidence: this.calculateConfidence(ragResults, hallucinationFlags),
      };
    } catch (error) {
      throw new Error(`RAG search failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * 生成增強回應 (RAG + LLM)
   */
  async generateEnhancedResponse(
    query: string,
    ragResults: RAGResult[],
    context?: string
  ): Promise<{
    response: string;
    sources: string[];
    hallucinationFlags: HallucinationFlag[];
    confidence: number;
  }> {
    // 1. 構建增強提示
    const enhancedPrompt = this.buildEnhancedPrompt(query, ragResults, context);
    
    // 2. 生成回應
    const completion = await this.openai.chat.completions.create({
      model: SalesSimulationConfig.openai.model,
      messages: [
        {
          role: 'system',
          content: `你是一個專業的銷售助手。請基於提供的文檔片段回答問題。
          
重要規則：
1. 只使用提供的文檔片段中的資訊
2. 如果片段中沒有相關資訊，明確說明
3. 引用具體的片段編號
4. 不要編造或推測資訊
5. 保持客觀和事實性`
        },
        {
          role: 'user',
          content: enhancedPrompt
        }
      ],
      max_tokens: SalesSimulationConfig.openai.maxTokens,
      temperature: SalesSimulationConfig.openai.temperature,
    });

    const response = completion.choices[0]?.message?.content || '';
    
    // 3. 幻覺檢測
    const hallucinationFlags = await this.hallucinationGuard.validateResponse(
      query,
      response,
      ragResults
    );

    // 4. 提取來源
    const sources = this.extractSources(response, ragResults);

    return {
      response,
      sources,
      hallucinationFlags,
      confidence: this.calculateResponseConfidence(response, ragResults, hallucinationFlags),
    };
  }

  private async extractText(file: File | Buffer, type: string): Promise<string> {
    // 模擬文本提取 (實際實現會根據文件類型使用不同的解析器)
    if (file instanceof File) {
      return await file.text();
    }
    
    // 對於 Buffer，這裡需要根據類型實現具體解析
    switch (type) {
      case 'pdf':
        // 實際會使用 pdf-parse 或類似庫
        return file.toString('utf-8');
      case 'docx':
        // 實際會使用 mammoth 或類似庫
        return file.toString('utf-8');
      case 'txt':
        return file.toString('utf-8');
      default:
        return file.toString('utf-8');
    }
  }

  private chunkText(text: string): TextChunk[] {
    const { maxChunkSize, chunkOverlap } = SalesSimulationConfig.rag;
    const chunks: TextChunk[] = [];
    
    let startIndex = 0;
    let chunkId = 0;
    
    while (startIndex < text.length) {
      const endIndex = Math.min(startIndex + maxChunkSize, text.length);
      let chunkText = text.slice(startIndex, endIndex);
      
      // 嘗試在單詞邊界分割
      if (endIndex < text.length) {
        const lastSpaceIndex = chunkText.lastIndexOf(' ');
        if (lastSpaceIndex > maxChunkSize * 0.8) {
          chunkText = chunkText.slice(0, lastSpaceIndex);
        }
      }
      
      chunks.push({
        id: `chunk_${chunkId++}`,
        text: chunkText,
        startIndex,
        endIndex: startIndex + chunkText.length,
      });
      
      startIndex += chunkText.length - chunkOverlap;
    }
    
    return chunks;
  }

  private async generateEmbeddings(chunks: TextChunk[]): Promise<Array<TextChunk & { embedding: number[] }>> {
    const embeddings: number[][] = [];
    const { batchSize } = SalesSimulationConfig.embedding;
    
    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize);
      const response = await this.openai.embeddings.create({
        model: SalesSimulationConfig.embedding.model,
        input: batch.map(chunk => chunk.text),
      });
      
      embeddings.push(...response.data.map(item => item.embedding));
    }
    
    return chunks.map((chunk, index) => ({
      ...chunk,
      embedding: embeddings[index],
    }));
  }

  private async generateQueryEmbedding(query: string): Promise<number[]> {
    const response = await this.openai.embeddings.create({
      model: SalesSimulationConfig.embedding.model,
      input: query,
    });
    
    return response.data[0].embedding;
  }

  private async rerank(query: string, results: any[]): Promise<any[]> {
    // 簡化版重排序，實際可使用更複雜的模型
    return results.sort((a, b) => b.score - a.score);
  }

  private async formatResults(results: any[], query: string): Promise<RAGResult[]> {
    return results.map((result, index) => ({
      id: `result_${index}`,
      content: result.text,
      source: result.source,
      score: result.score,
      chunk: result.chunk,
      metadata: result.metadata,
      highlights: this.generateHighlights(result.text, query),
    }));
  }

  private generateHighlights(text: string, query: string) {
    const highlights = [];
    const queryWords = query.toLowerCase().split(' ');
    
    for (const word of queryWords) {
      const regex = new RegExp(word, 'gi');
      let match;
      while ((match = regex.exec(text)) !== null) {
        highlights.push({
          startIndex: match.index,
          endIndex: match.index + match[0].length,
          type: 'keyword' as const,
        });
      }
    }
    
    return highlights;
  }

  private buildEnhancedPrompt(query: string, ragResults: RAGResult[], context?: string): string {
    let prompt = `問題: ${query}\n\n`;
    
    if (context) {
      prompt += `背景: ${context}\n\n`;
    }
    
    prompt += `相關文檔片段:\n`;
    ragResults.forEach((result, index) => {
      prompt += `[片段 ${index + 1}] (來源: ${result.source.filename}, 信心度: ${result.score.toFixed(2)})\n`;
      prompt += `${result.content}\n\n`;
    });
    
    prompt += `請基於上述片段回答問題，並標明引用的片段編號。`;
    
    return prompt;
  }

  private extractSources(response: string, ragResults: RAGResult[]): string[] {
    const sources = new Set<string>();
    
    // 尋找片段引用
    const citationPattern = /\[片段\s+(\d+)\]/g;
    let match;
    while ((match = citationPattern.exec(response)) !== null) {
      const fragmentIndex = parseInt(match[1]) - 1;
      if (fragmentIndex >= 0 && fragmentIndex < ragResults.length) {
        sources.add(ragResults[fragmentIndex].source.filename);
      }
    }
    
    return Array.from(sources);
  }

  private calculateConfidence(ragResults: RAGResult[], hallucinationFlags: HallucinationFlag[]): number {
    if (ragResults.length === 0) return 0;
    
    const avgScore = ragResults.reduce((sum, result) => sum + result.score, 0) / ragResults.length;
    const hallucinationPenalty = hallucinationFlags.length * 0.1;
    
    return Math.max(0, avgScore - hallucinationPenalty);
  }

  private calculateResponseConfidence(
    response: string, 
    ragResults: RAGResult[], 
    hallucinationFlags: HallucinationFlag[]
  ): number {
    const baseConfidence = this.calculateConfidence(ragResults, hallucinationFlags);
    
    // 檢查回應是否承認資訊不足
    const acknowledgesLimitations = /不確定|沒有足夠資訊|無法確認|需要更多資料/.test(response);
    const limitationBonus = acknowledgesLimitations ? 0.1 : 0;
    
    return Math.min(1, baseConfidence + limitationBonus);
  }

  /**
   * 健康檢查
   */
  async healthCheck(): Promise<{ status: string; details: any }> {
    try {
      const vectorStoreStatus = await this.vectorStore.healthCheck();
      const embeddingTest = await this.generateQueryEmbedding('test');
      
      return {
        status: 'healthy',
        details: {
          vectorStore: vectorStoreStatus,
          embedding: embeddingTest.length > 0,
          timestamp: Date.now(),
        },
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          error: error instanceof Error ? error.message : String(error),
          timestamp: Date.now(),
        },
      };
    }
  }
}
