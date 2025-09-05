// 銷售模擬系統全局配置
export const SalesSimulationConfig = {
  // OpenAI 設定
  openai: {
    model: 'gpt-4o',
    maxTokens: 1000,
    temperature: 0.7,
    topP: 0.9,
    frequencyPenalty: 0.1,
    presencePenalty: 0.1,
  },

  // RAG 設定
  rag: {
    topK: 5,
    minScore: 0.7,
    maxChunkSize: 1000,
    chunkOverlap: 200,
    algorithm: 'cosine' as const,
    rerank: true,
    rerankTopK: 10,
    hallucinationThreshold: 0.6,
  },

  // 向量化設定
  embedding: {
    model: 'text-embedding-3-small',
    dimensions: 1536,
    maxTokens: 8191,
    batchSize: 100,
  },

  // 對話引擎設定
  dialogue: {
    maxTurns: 20,
    sessionTimeout: 3600000, // 1 hour in ms
    responseDelay: {
      min: 500,
      max: 2000,
    },
    customerPersonalities: {
      analytical: {
        responsePatterns: ['需要更多數據', '能否提供具體數字', '我需要比較其他選項'],
        decisionSpeed: 'slow',
        objectionStyle: 'factual',
      },
      intuitive: {
        responsePatterns: ['這聽起來不錯', '感覺很有趣', '我的直覺告訴我'],
        decisionSpeed: 'fast',
        objectionStyle: 'emotional',
      },
      skeptical: {
        responsePatterns: ['我不太確定', '這真的有效嗎', '聽起來太好了'],
        decisionSpeed: 'very_slow',
        objectionStyle: 'challenging',
      },
    },
  },

  // 話術技巧設定
  techniques: {
    effectiveness: {
      threshold: 0.6,
      measurementInterval: 3, // every 3 turns
    },
    progression: {
      allowBacktrack: true,
      skipStages: false,
      autoAdvance: false,
    },
  },

  // 產品數據設定
  products: {
    upload: {
      maxFileSize: 50 * 1024 * 1024, // 50MB
      allowedTypes: ['pdf', 'docx', 'txt', 'csv', 'xlsx', 'html'],
      processingTimeout: 300000, // 5 minutes
    },
    scraping: {
      timeout: 30000,
      maxPages: 10,
      respectRobots: true,
      userAgent: 'SalesSimulation-Bot/1.0',
    },
  },

  // 存儲設定
  storage: {
    vectorStore: {
      provider: 'local',
      persistPath: './data/vectors',
      indexName: 'sales-knowledge',
    },
    sessions: {
      provider: 'memory',
      maxSessions: 1000,
      cleanupInterval: 3600000, // 1 hour
    },
  },

  // 安全與防護設定
  security: {
    hallucination: {
      enabled: true,
      strictMode: true,
      confidenceThreshold: 0.8,
      maxUnsupportedClaims: 2,
    },
    rateLimiting: {
      enabled: true,
      requestsPerMinute: 30,
      requestsPerHour: 500,
    },
    contentFilter: {
      enabled: true,
      blacklistedWords: ['confidential', 'internal', 'proprietary'],
    },
  },

  // 開發與測試設定
  development: {
    mockMode: false,
    verboseLogging: true,
    debugRAG: false,
    simulateNetworkDelay: false,
  },

  // 效能設定
  performance: {
    caching: {
      enabled: true,
      ttl: 3600000, // 1 hour
      maxSize: 1000,
    },
    concurrency: {
      maxConcurrentRequests: 10,
      queueTimeout: 30000,
    },
  },
} as const;

// 話術技巧特定配置
export const TechniqueConfigs = {
  SLS: {
    stages: ['建立信任', '找出需求', '展示價值', '處理異議', '成交'],
    keyMetrics: ['信任度', '需求明確度', '價值認知', '異議解決', '成交意願'],
    timingRules: {
      minStageTime: 2, // minimum turns per stage
      maxStageTime: 5, // maximum turns per stage
    },
  },
  AIDA: {
    stages: ['引起注意', '激發興趣', '建立欲望', '促成行動'],
    keyMetrics: ['注意力', '興趣度', '欲望強度', '行動準備'],
    timingRules: {
      minStageTime: 1,
      maxStageTime: 4,
    },
  },
  SPIN: {
    stages: ['情況探詢', '問題探詢', '暗示探詢', '需求確認'],
    keyMetrics: ['情況了解', '問題識別', '影響認知', '需求確認'],
    timingRules: {
      minStageTime: 2,
      maxStageTime: 6,
    },
  },
  Challenger: {
    stages: ['教育洞察', '客制調整', '控制討論'],
    keyMetrics: ['洞察接受度', '個人化程度', '討論主導權'],
    timingRules: {
      minStageTime: 3,
      maxStageTime: 7,
    },
  },
  FAB: {
    stages: ['功能介紹', '優勢說明', '利益強調'],
    keyMetrics: ['功能理解', '優勢認知', '利益感受'],
    timingRules: {
      minStageTime: 1,
      maxStageTime: 3,
    },
  },
  GPCT: {
    stages: ['目標了解', '計畫探詢', '挑戰識別', '時間確認'],
    keyMetrics: ['目標清晰度', '計畫完整性', '挑戰嚴重性', '時間急迫性'],
    timingRules: {
      minStageTime: 2,
      maxStageTime: 5,
    },
  },
} as const;

// 客戶角色預設
export const CustomerRolePresets = {
  tech_startup_cto: {
    industry: 'Technology',
    role: 'CTO',
    painPoints: ['技術債務', '團隊擴張', '系統架構'],
    budget: 'medium',
    decisionStyle: 'analytical',
    communicationStyle: 'data-driven',
    objections: ['ROI 不明確', '實施複雜度', '團隊學習成本'],
  },
  manufacturing_manager: {
    industry: 'Manufacturing',
    role: 'Operations Manager',
    painPoints: ['效率提升', '成本控制', '品質管理'],
    budget: 'high',
    decisionStyle: 'consensus',
    communicationStyle: 'direct',
    objections: ['投資回收期', '員工培訓', '系統整合'],
  },
  retail_owner: {
    industry: 'Retail',
    role: 'Business Owner',
    painPoints: ['客戶獲取', '庫存管理', '競爭壓力'],
    budget: 'low',
    decisionStyle: 'intuitive',
    communicationStyle: 'relationship-focused',
    objections: ['預算限制', '學習曲線', '維護成本'],
  },
} as const;

export type ConfigKey = keyof typeof SalesSimulationConfig;
export type TechniqueConfigKey = keyof typeof TechniqueConfigs;
export type CustomerRolePreset = keyof typeof CustomerRolePresets;
