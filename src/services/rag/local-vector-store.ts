// 本地向量庫實現 - 使用餘弦相似度
import { VectorSearchConfig, DocumentSource, TextChunk, ChunkMetadata } from '@/types/rag';
import { SalesSimulationConfig } from '@/config/sales-sim';

interface StoredDocument {
  id: string;
  source: DocumentSource;
  chunks: StoredChunk[];
  metadata: any;
}

interface StoredChunk extends TextChunk {
  embedding: number[];
  metadata: ChunkMetadata;
}

interface SearchRequest {
  embedding: number[];
  topK: number;
  minScore: number;
  filters?: any[];
}

export class LocalVectorStore {
  private documents: Map<string, StoredDocument> = new Map();
  private chunks: Map<string, StoredChunk> = new Map();
  private index: Map<string, number[]> = new Map(); // chunk_id -> embedding

  /**
   * 添加文檔到向量庫
   */
  async addDocument(document: {
    filename: string;
    type: any;
    chunks: Array<TextChunk & { embedding: number[] }>;
    metadata: any;
  }): Promise<string> {
    const documentId = this.generateId('doc');
    
    const source: DocumentSource = {
      id: documentId,
      filename: document.filename,
      type: document.type,
      uploadDate: Date.now(),
      size: document.chunks.reduce((total, chunk) => total + chunk.text.length, 0),
      hash: this.generateHash(document.filename + Date.now()),
    };

    const storedChunks: StoredChunk[] = document.chunks.map((chunk, index) => {
      const chunkId = `${documentId}_chunk_${index}`;
      const storedChunk: StoredChunk = {
        id: chunkId,
        text: chunk.text,
        startIndex: chunk.startIndex,
        endIndex: chunk.endIndex,
        embedding: chunk.embedding,
        metadata: {
          embedding: chunk.embedding,
          keywords: this.extractKeywords(chunk.text),
          topics: this.extractTopics(chunk.text),
          sentiment: this.calculateSentiment(chunk.text),
          language: 'zh-TW',
          confidence: 0.9,
        },
      };
      
      this.chunks.set(chunkId, storedChunk);
      this.index.set(chunkId, chunk.embedding);
      
      return storedChunk;
    });

    const storedDocument: StoredDocument = {
      id: documentId,
      source,
      chunks: storedChunks,
      metadata: document.metadata,
    };

    this.documents.set(documentId, storedDocument);
    return documentId;
  }

  /**
   * 向量搜索
   */
  async search(request: SearchRequest): Promise<Array<{
    id: string;
    text: string;
    source: DocumentSource;
    score: number;
    chunk: TextChunk;
    metadata: ChunkMetadata;
  }>> {
    const results: Array<{
      id: string;
      text: string;
      source: DocumentSource;
      score: number;
      chunk: TextChunk;
      metadata: ChunkMetadata;
    }> = [];

    // 計算與所有chunks的相似度
    for (const [chunkId, embedding] of this.index.entries()) {
      const similarity = this.calculateCosineSimilarity(request.embedding, embedding);
      
      if (similarity >= request.minScore) {
        const chunk = this.chunks.get(chunkId)!;
        const document = this.findDocumentByChunkId(chunkId);
        
        if (document) {
          results.push({
            id: chunkId,
            text: chunk.text,
            source: document.source,
            score: similarity,
            chunk: {
              id: chunk.id,
              text: chunk.text,
              startIndex: chunk.startIndex,
              endIndex: chunk.endIndex,
            },
            metadata: chunk.metadata,
          });
        }
      }
    }

    // 排序並限制結果數量
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, request.topK);
  }

  /**
   * 刪除文檔
   */
  async deleteDocument(documentId: string): Promise<boolean> {
    const document = this.documents.get(documentId);
    if (!document) return false;

    // 刪除相關chunks
    for (const chunk of document.chunks) {
      this.chunks.delete(chunk.id);
      this.index.delete(chunk.id);
    }

    this.documents.delete(documentId);
    return true;
  }

  /**
   * 獲取文檔列表
   */
  async listDocuments(): Promise<DocumentSource[]> {
    return Array.from(this.documents.values()).map(doc => doc.source);
  }

  /**
   * 獲取統計信息
   */
  async getStats(): Promise<{
    documentsCount: number;
    chunksCount: number;
    totalSize: number;
  }> {
    const documentsCount = this.documents.size;
    const chunksCount = this.chunks.size;
    const totalSize = Array.from(this.documents.values())
      .reduce((total, doc) => total + doc.source.size, 0);

    return { documentsCount, chunksCount, totalSize };
  }

  /**
   * 健康檢查
   */
  async healthCheck(): Promise<{ status: string; details: any }> {
    try {
      const stats = await this.getStats();
      return {
        status: 'healthy',
        details: {
          ...stats,
          indexSize: this.index.size,
          memoryUsage: process.memoryUsage(),
        },
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          error: error instanceof Error ? error.message : String(error),
        },
      };
    }
  }

  /**
   * 計算餘弦相似度
   */
  private calculateCosineSimilarity(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      throw new Error('Vector dimensions must match');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vectorA.length; i++) {
      dotProduct += vectorA[i] * vectorB[i];
      normA += vectorA[i] * vectorA[i];
      normB += vectorB[i] * vectorB[i];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (normA * normB);
  }

  /**
   * 根據 chunk ID 找到對應的文檔
   */
  private findDocumentByChunkId(chunkId: string): StoredDocument | undefined {
    for (const document of this.documents.values()) {
      if (document.chunks.some(chunk => chunk.id === chunkId)) {
        return document;
      }
    }
    return undefined;
  }

  /**
   * 提取關鍵詞 (簡化版)
   */
  private extractKeywords(text: string): string[] {
    // 簡化的關鍵詞提取，實際可使用 NLP 庫
    const words = text
      .toLowerCase()
      .replace(/[^\w\s\u4e00-\u9fff]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2);
    
    const frequency: { [key: string]: number } = {};
    words.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });

    return Object.entries(frequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
  }

  /**
   * 提取主題 (簡化版)
   */
  private extractTopics(text: string): string[] {
    // 簡化的主題識別
    const topicKeywords = {
      '銷售': ['銷售', '客戶', '產品', '價格', '成交', '業績'],
      '技術': ['系統', '軟體', '功能', '技術', '實施', '整合'],
      '管理': ['管理', '流程', '效率', '團隊', '策略', '目標'],
      '財務': ['成本', '預算', '投資', '回報', 'ROI', '利潤'],
    };

    const topics: string[] = [];
    const lowerText = text.toLowerCase();

    for (const [topic, keywords] of Object.entries(topicKeywords)) {
      const matches = keywords.filter(keyword => lowerText.includes(keyword));
      if (matches.length >= 2) {
        topics.push(topic);
      }
    }

    return topics;
  }

  /**
   * 計算情感分數 (簡化版)
   */
  private calculateSentiment(text: string): number {
    // 簡化的情感分析，範圍 -1 到 1
    const positiveWords = ['好', '優秀', '滿意', '推薦', '有效', '成功'];
    const negativeWords = ['差', '失望', '問題', '困難', '失敗', '不好'];

    const lowerText = text.toLowerCase();
    let score = 0;

    positiveWords.forEach(word => {
      if (lowerText.includes(word)) score += 0.1;
    });

    negativeWords.forEach(word => {
      if (lowerText.includes(word)) score -= 0.1;
    });

    return Math.max(-1, Math.min(1, score));
  }

  /**
   * 生成唯一 ID
   */
  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 生成簡單雜湊
   */
  private generateHash(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }
}
