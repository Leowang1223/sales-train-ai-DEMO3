// 銷售分析系統的核心類型定義

export interface ParsedDocument {
  id: string;
  fileName: string;
  fileType: string;
  uploadedAt: Date;
  status: 'parsing' | 'parsed' | 'analyzing' | 'completed' | 'error';
  metadata: {
    fileSize: number;
    mimeType: string;
    language?: string;
    participants?: string[];
    duration?: number; // 音視頻長度（秒）
  };
  segments: ContentSegment[];
  analysisResult?: SalesAnalysisResult;
  errorMessage?: string;
}

export interface ContentSegment {
  id: string;
  type: 'text' | 'dialogue' | 'table' | 'image_text';
  content: string;
  metadata: {
    speaker?: string;
    timestamp?: Date | string;
    confidence?: number;
    pageNumber?: number;
    slideNumber?: number;
    sourceFile?: string;
    fileType?: string;
    error?: boolean;
    [key: string]: any; // 允許動態屬性
  };
  salesContext?: {
    isSalesRelated: boolean;
    stage?: SalesStage;
    sentiment?: 'positive' | 'neutral' | 'negative';
    intent?: string;
  };
}

export type SalesStage = 
  | 'prospecting' 
  | 'qualifying' 
  | 'presenting' 
  | 'handling_objections' 
  | 'closing' 
  | 'follow_up';

export interface SalesAnalysisResult {
  id: string;
  documentId: string;
  overview: {
    summary: string;
    totalSegments: number;
    salesSegments: number;
    overallSentiment: string;
    keyFindings: string[];
  };
  salesFrameworkAnalysis: {
    framework: 'SLS' | 'AIDA' | 'SPIN' | 'FAB' | 'Challenger';
    stageAnalysis: {
      stage: string;
      present: boolean;
      effectiveness: number; // 1-10
      suggestions: string[];
    }[];
  };
  performanceMetrics: {
    closingProbability: number;
    objectionHandling: number;
    needsDiscovery: number;
    presentationQuality: number;
    overallScore: number;
  };
  recommendations: {
    immediate: string[];
    followUp: string[];
    scriptSuggestions: string[];
  };
  detailedBreakdown: {
    segmentId: string;
    analysis: string;
    issues: string[];
    improvements: string[];
  }[];
  generatedAt: Date;
}

// API 請求/回應類型
export interface UploadRequest {
  files: File[];
  analysisType?: 'auto' | 'sales_call' | 'presentation' | 'email_chain';
  metadata?: {
    industry?: string;
    customerType?: string;
    expectedOutcome?: string;
  };
}

export interface UploadResponse {
  documentId: string;
  status: 'uploaded' | 'parsing';
  estimatedTime: number; // 預估處理時間（秒）
}

export interface StatusResponse {
  documentId: string;
  status: 'parsing' | 'parsed' | 'analyzing' | 'completed' | 'error';
  progress: number; // 0-100
  currentStep: string;
  error?: string;
}

export interface AnalysisResponse {
  document: ParsedDocument;
  analysis: SalesAnalysisResult;
  generatedAt: Date;
}

// 檔案解析器介面
export abstract class FileParser {
  abstract parse(file: Buffer, fileName: string): Promise<ContentSegment[]>;
  
  protected createSegment(
    content: string, 
    type: ContentSegment['type'], 
    metadata: Partial<ContentSegment['metadata']> = {}
  ): ContentSegment {
    return {
      id: crypto.randomUUID(),
      type,
      content: content.trim(),
      metadata: {
        confidence: 1.0,
        ...metadata
      }
    };
  }
}

// AI 提示詞常量
export const CONTENT_CLASSIFICATION_PROMPT = `
你是專業的銷售內容分析師。分析以下內容片段，判斷是否包含銷售相關對話或內容。

分析要點：
1. 是否包含銷售對話、產品介紹、客戶互動
2. 銷售階段識別（探勘、需求確認、展示、異議處理、成交、追蹤）
3. 情感傾向分析
4. 關鍵話題提取

內容: {content}

請以JSON格式回應：
{
  "isSalesRelated": boolean,
  "confidence": number (0-1),
  "salesStage": "prospecting|qualifying|presenting|handling_objections|closing|follow_up",
  "participants": ["speaker1", "speaker2"],
  "sentiment": "positive|neutral|negative",
  "keyTopics": ["topic1", "topic2"],
  "salesIndicators": ["indicator1", "indicator2"]
}
`;

export const SALES_FRAMEWORK_ANALYSIS_PROMPT = `
你是專業的銷售教練和分析師。分析以下銷售對話，評估銷售框架的執行效果。

對話內容: {segments}
分析框架: {framework} (SLS/AIDA/SPIN/FAB/Challenger)

評估維度：
1. 框架各階段的執行情況和完整性
2. 每個階段的話術效果評分 (1-10分)
3. 客戶回應和參與度分析
4. 銷售技巧運用的專業度
5. 成交機率評估

請以結構化JSON格式回應，包含：
{
  "frameworkExecution": {
    "framework": string,
    "stageAnalysis": [
      {
        "stage": string,
        "present": boolean,
        "effectiveness": number (1-10),
        "evidence": string,
        "suggestions": string[]
      }
    ],
    "overallScore": number (1-10)
  },
  "customerEngagement": {
    "responsiveness": number (1-10),
    "objections": string[],
    "positiveSignals": string[],
    "concerns": string[]
  },
  "improvements": {
    "immediate": string[],
    "technique": string[],
    "followUp": string[]
  }
}
`;

export const COMPREHENSIVE_REVIEW_PROMPT = `
基於詳細的銷售對話分析數據，生成專業的銷售復盤報告。

分析數據: {analysisData}
銷售框架分析: {frameworkAnalysis}
客戶互動數據: {customerData}

生成完整復盤報告，包含：

1. 執行摘要 (3-5句話，突出關鍵發現)
2. 成交機率評估 (百分比 + 詳細理由)
3. 關鍵成功因素識別
4. 主要風險點和改進機會
5. 客戶異議清單 (含建議回應)
6. 即時行動建議 (優先級排序)
7. 後續跟進策略和話術腳本
8. 學習和改進重點

要求：
- 語調專業、建設性、可操作
- 提供具體的話術建議
- 包含客觀的數據評分
- 突出可立即執行的改進點

請以JSON格式回應，結構清晰便於前端展示。
`;
