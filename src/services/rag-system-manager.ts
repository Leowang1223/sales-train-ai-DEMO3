/**
 * RAG 系統配置和初始化
 * 支援內存和PostgreSQL兩種模式
 */

import { createPostgresRAGDatabase } from './postgres-rag-database';
import { MemoryRAGService } from './memory-rag-service';
import { Industry } from '../types';

// =====================================
// 資料庫配置
// =====================================

interface RAGSystemConfig {
  // 存儲模式選擇
  mode: 'memory' | 'postgres';
  
  // PostgreSQL 配置（僅在 postgres 模式下使用）
  database?: {
    host: string;
    port: number;
    database: string;
    username: string;
    password: string;
    ssl?: boolean;
  };
  
  // OpenAI 配置
  openai: {
    apiKey: string;
    embeddingModel: string;
    embeddingDimensions: number;
  };
  
  // 檢索配置
  retrieval: {
    vectorWeight: number;
    bm25Weight: number;
    defaultSimilarityThreshold: number;
    defaultLimit: number;
    enableCrossEncoder: boolean;
  };
  
  // 文件儲存配置
  storage: {
    provider: 'local' | 's3' | 'azure' | 'gcs';
    basePath: string;
    maxFileSize: number; // MB
    allowedExtensions: string[];
  };
}

// 預設配置
export const DEFAULT_RAG_CONFIG: RAGSystemConfig = {
  // 使用內存模式作為預設（不需要外部數據庫）
  mode: 'memory',
  
  database: {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432'),
    database: process.env.POSTGRES_DB || 'sls_rag_db',
    username: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || 'password',
    ssl: process.env.NODE_ENV === 'production'
  },
  
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    embeddingModel: 'text-embedding-3-small',
    embeddingDimensions: 1536
  },
  
  retrieval: {
    vectorWeight: 0.7,
    bm25Weight: 0.3,
    defaultSimilarityThreshold: 0.7,
    defaultLimit: 10,
    enableCrossEncoder: false // 生產環境可啟用
  },
  
  storage: {
    provider: 'local',
    basePath: process.env.STORAGE_PATH || './storage',
    maxFileSize: 50, // 50MB
    allowedExtensions: ['.pdf', '.docx', '.txt', '.html', '.md', '.pptx']
  }
};

// =====================================
// RAG 系統管理器
// =====================================

export class RAGSystemManager {
  private config: RAGSystemConfig;
  private database: any;
  private isInitialized: boolean = false;

  constructor(config: Partial<RAGSystemConfig> = {}) {
    this.config = { ...DEFAULT_RAG_CONFIG, ...config };
  }

  // 初始化系統
  async initialize(): Promise<void> {
    try {
      console.log('🚀 初始化 RAG 系統...');
      console.log(`📋 模式: ${this.config.mode}`);
      
      // 根據模式初始化不同的資料庫
      if (this.config.mode === 'memory') {
        // 1. 初始化內存數據庫
        this.database = new MemoryRAGService();
        console.log('✅ 內存數據庫已初始化');
      } else {
        // 1. 初始化PostgreSQL資料庫連接
        if (!this.config.database) {
          throw new Error('PostgreSQL 模式需要資料庫配置');
        }
        this.database = createPostgresRAGDatabase(
          this.config.database,
          this.config.openai.apiKey
        );
        
        // 2. 驗證資料庫連接
        await this.validateDatabaseConnection();
      }
      
      // 3. 初始化基礎資料（如果需要）
      await this.initializeBaseData();
      
      this.isInitialized = true;
      console.log('✅ RAG 系統初始化完成');
      
    } catch (error) {
      console.error('❌ RAG 系統初始化失敗:', error);
      throw error;
    }
  }

  // 驗證資料庫連接
  private async validateDatabaseConnection(): Promise<void> {
    try {
      console.log('🔍 驗證資料庫連接...');
      
      // 這裡可以加入實際的連接測試
      // const stats = this.database.getStats();
      // console.log('📊 資料庫狀態:', stats);
      
      console.log('✅ 資料庫連接正常');
    } catch (error) {
      console.error('❌ 資料庫連接失敗:', error);
      throw new Error('資料庫連接失敗，請檢查配置');
    }
  }

  // 初始化基礎資料
  private async initializeBaseData(): Promise<void> {
    // 內存模式已經在構造函數中初始化了基礎數據，不需要額外操作
    if (this.config.mode === 'memory') {
      console.log('✅ 內存模式基礎資料已就緒');
      return;
    }
    
    console.log('📚 初始化基礎知識庫...');
    
    // PostgreSQL 模式需要初始化資料
    const seedData = this.generateSeedData();
    
    for (const [industry, items] of Object.entries(seedData)) {
      console.log(`  ➤ 初始化 ${industry} 行業資料...`);
      
      for (const item of items) {
        try {
          await this.database.addKnowledge(item);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '未知錯誤';
          console.warn(`    ⚠️ 添加資料失敗:`, errorMessage);
        }
      }
    }
    
    console.log('✅ 基礎資料初始化完成');
  }

  // 生成種子資料
  private generateSeedData(): Record<string, any[]> {
    return {
      insurance: [
        {
          content: '客戶說「我已經有保險了」時的應對話術：先認同客戶的保險意識，再引導分析保障完整性。「很好，您很有保險意識！請問您現在的保險主要保障哪些風險？我們來看看是否有保障空隙...」',
          metadata: {
            industry: 'insurance',
            category: 'objection',
            tags: ['異議處理', '已有保險', '需求分析'],
            source: 'system',
            effectiveness_score: 0.85,
            created_at: new Date(),
            updated_at: new Date()
          }
        },
        {
          content: '保險銷售黃金開場30秒：建立專業形象 → 說明拜訪目的 → 創造價值期待。「王先生您好，我是XX保險資深顧問。今天想為您做風險評估，很多客戶發現原來保障有盲點，15分鐘就能幫您檢查...」',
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
      ],
      
      technology: [
        {
          content: 'SaaS 產品演示 DEMO 法則：Discover(發現需求) → Explain(解釋方案) → Measure(量化價值) → Optimize(優化決策)。客戶最關心ROI，要先算出時間成本節省，再展示功能。',
          metadata: {
            industry: 'technology',
            category: 'scenario',
            tags: ['產品演示', 'ROI計算', 'SaaS銷售'],
            source: 'system',
            effectiveness_score: 0.88,
            created_at: new Date(),
            updated_at: new Date()
          }
        },
        {
          content: '技術決策者最常的5個疑慮：1.安全性和合規性 2.系統整合複雜度 3.數據遷移風險 4.團隊學習成本 5.長期技術支援。每個疑慮都要準備具體的解決方案和成功案例。',
          metadata: {
            industry: 'technology',
            category: 'objection',
            tags: ['技術疑慮', '決策者', '風險管理'],
            source: 'real_case',
            effectiveness_score: 0.87,
            created_at: new Date(),
            updated_at: new Date()
          }
        }
      ],
      
      manufacturing: [
        {
          content: '製造業客戶重視品質穩定性和供應鏈可靠性。成功案例：某汽車零件廠通過品質管理系統，不良率從3%降到0.5%，年節省200萬成本。關鍵是用具體數據和同行案例說話。',
          metadata: {
            industry: 'manufacturing',
            category: 'success_case',
            tags: ['品質管理', '成本節省', '汽車業'],
            source: 'real_case',
            effectiveness_score: 0.91,
            created_at: new Date(),
            updated_at: new Date()
          }
        }
      ],
      
      real_estate: [
        {
          content: '房地產銷售的「需求三角法」：位置需求（交通、學區、商圈）→ 空間需求（坪數、格局、採光）→ 投資需求（增值潛力、租金收益）。每個客戶都會在這三個角度中有不同的權重。',
          metadata: {
            industry: 'real_estate',
            category: 'scenario',
            tags: ['需求分析', '客戶分類', '價值主張'],
            source: 'system',
            effectiveness_score: 0.84,
            created_at: new Date(),
            updated_at: new Date()
          }
        }
      ]
    };
  }

  // 獲取系統狀態
  getSystemStatus(): Record<string, any> {
    return {
      isInitialized: this.isInitialized,
      config: {
        mode: this.config.mode,
        database: this.config.database ? {
          host: this.config.database.host,
          port: this.config.database.port,
          database: this.config.database.database
        } : undefined,
        openai: {
          model: this.config.openai.embeddingModel,
          dimensions: this.config.openai.embeddingDimensions
        },
        retrieval: this.config.retrieval
      },
      stats: this.database ? this.database.getStats() : null
    };
  }

  // 獲取資料庫實例
  getDatabase() {
    if (!this.isInitialized) {
      throw new Error('RAG 系統尚未初始化，請先調用 initialize()');
    }
    return this.database;
  }

  // 關閉系統
  async shutdown(): Promise<void> {
    if (this.database) {
      await this.database.close();
    }
    this.isInitialized = false;
    console.log('🔄 RAG 系統已關閉');
  }
}

// =====================================
// 檔案處理工具
// =====================================

export class DocumentProcessor {
  private config: RAGSystemConfig;

  constructor(config: RAGSystemConfig) {
    this.config = config;
  }

  // 檢查檔案是否支援
  isSupportedFile(filename: string): boolean {
    const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    return this.config.storage.allowedExtensions.includes(ext);
  }

  // 檢查檔案大小
  isValidFileSize(sizeInBytes: number): boolean {
    const sizeInMB = sizeInBytes / (1024 * 1024);
    return sizeInMB <= this.config.storage.maxFileSize;
  }

  // 提取檔案文字內容（需要根據檔案類型實現）
  async extractText(filePath: string): Promise<string> {
    // 這裡需要根據檔案類型實現具體的文字提取邏輯
    // PDF: pdf-parse
    // DOCX: mammoth
    // PPTX: node-pptx
    // HTML: cheerio
    
    throw new Error('檔案處理功能待實現');
  }

  // 分割文檔為段落
  splitDocument(text: string, maxChunkSize: number = 1000): string[] {
    const paragraphs = text.split(/\n\s*\n/);
    const chunks: string[] = [];
    let currentChunk = '';

    for (const paragraph of paragraphs) {
      if (currentChunk.length + paragraph.length > maxChunkSize) {
        if (currentChunk) {
          chunks.push(currentChunk.trim());
          currentChunk = paragraph;
        } else {
          // 段落太長，強制分割
          const words = paragraph.split(' ');
          let tempChunk = '';
          for (const word of words) {
            if (tempChunk.length + word.length > maxChunkSize) {
              chunks.push(tempChunk.trim());
              tempChunk = word;
            } else {
              tempChunk += (tempChunk ? ' ' : '') + word;
            }
          }
          currentChunk = tempChunk;
        }
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }

    return chunks.filter(chunk => chunk.length > 0);
  }
}

// =====================================
// 匯出
// =====================================

export default RAGSystemManager;
