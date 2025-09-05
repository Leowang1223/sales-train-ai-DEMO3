# 銷售績效分析系統 - PRD & 技術實現

## 🎯 1. 目標與願景

### 核心目標
建立「新開始分析」流程：允許上傳任何常見格式的檔案，系統自動：
1. 解析/轉譯 → 統一成結構化片段（segments）
2. 如果包含對話或銷售內容 → 套用話術分析（SLS、AIDA、SPIN、FAB、挑戰式銷售等）
3. 產出復盤報告（重點摘要、成交/流失因素、異議清單、下一步話術腳本）

### 使用場景
- 銷售通話錄音分析
- 客戶會議記錄復盤
- 郵件往來分析
- 聊天記錄分析
- 銷售簡報效果評估

## 🏗️ 2. 系統架構與資料流

```
Frontend (Next.js/React)
     ↓
POST /api/upload (多檔上傳)
     ↓
Ingestion Worker (檔案類型識別)
     ↓
Parser Router (根據MIME類型選擇解析器)
     ↓
Normalizer (統一輸出 ParsedDoc + segments[])
     ↓
Analysis Worker (AI分析引擎)
     ↓
Report Generator (生成銷售復盤報告)
     ↓
GET /api/analysis/:id (返回分析結果)
```

## 📄 3. 支援檔案格式

### 階段一：核心格式
- **文字檔案**: `.txt`, `.md`
- **PDF文件**: 文字抽取 + OCR回退
- **Office文件**: `.docx`, `.pptx`, `.xlsx`, `.csv`
- **聊天記錄**: `.json`, `.csv` (speaker/timestamp/text 格式)

### 階段二：多媒體格式
- **圖片**: `.jpg`, `.png`, `.pdf` (OCR文字識別)
- **音頻**: `.mp3`, `.wav`, `.m4a` (語音轉文字)
- **視頻**: `.mp4`, `.mov` (音軌提取 + 語音轉文字)

## 💾 4. 資料結構定義

### ParsedDocument
```typescript
interface ParsedDocument {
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
    duration?: number; // 音視頻長度
  };
  segments: ContentSegment[];
  analysisResult?: SalesAnalysisResult;
}
```

### ContentSegment
```typescript
interface ContentSegment {
  id: string;
  type: 'text' | 'dialogue' | 'table' | 'image_text';
  content: string;
  metadata: {
    speaker?: string;
    timestamp?: Date | string;
    confidence?: number;
    pageNumber?: number;
    slideNumber?: number;
  };
  salesContext?: {
    isSalesRelated: boolean;
    stage?: SalesStage;
    sentiment?: 'positive' | 'neutral' | 'negative';
    intent?: string;
  };
}
```

### SalesAnalysisResult
```typescript
interface SalesAnalysisResult {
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
}
```

## 🔌 5. API 設計

### 5.1 檔案上傳 API
```typescript
// POST /api/upload
interface UploadRequest {
  files: File[];
  analysisType?: 'auto' | 'sales_call' | 'presentation' | 'email_chain';
  metadata?: {
    industry?: string;
    customerType?: string;
    expectedOutcome?: string;
  };
}

interface UploadResponse {
  documentId: string;
  status: 'uploaded' | 'parsing';
  estimatedTime: number; // 預估處理時間（秒）
}
```

### 5.2 分析狀態查詢 API
```typescript
// GET /api/analysis/:documentId/status
interface StatusResponse {
  documentId: string;
  status: 'parsing' | 'parsed' | 'analyzing' | 'completed' | 'error';
  progress: number; // 0-100
  currentStep: string;
  error?: string;
}
```

### 5.3 分析結果 API
```typescript
// GET /api/analysis/:documentId
interface AnalysisResponse {
  document: ParsedDocument;
  analysis: SalesAnalysisResult;
  generatedAt: Date;
}
```

## 🤖 6. AI 提示詞設計

### 6.1 內容分類提示詞
```typescript
const CONTENT_CLASSIFICATION_PROMPT = `
分析以下內容片段，判斷是否包含銷售相關對話或內容：

內容: {content}

請以JSON格式回應：
{
  "isSalesRelated": boolean,
  "confidence": number (0-1),
  "salesStage": "prospecting|qualifying|presenting|handling_objections|closing|follow_up",
  "participants": ["speaker1", "speaker2"],
  "sentiment": "positive|neutral|negative",
  "keyTopics": ["topic1", "topic2"]
}
`;
```

### 6.2 銷售框架分析提示詞
```typescript
const SALES_FRAMEWORK_ANALYSIS_PROMPT = `
你是專業的銷售教練。分析以下銷售對話，評估使用的銷售框架效果：

對話內容: {segments}
分析框架: {framework} (SLS/AIDA/SPIN/FAB/Challenger)

評估要點：
1. 框架各階段執行情況
2. 話術效果評分 (1-10)
3. 客戶回應分析
4. 改進建議

請以結構化JSON格式回應，包含：
- 各階段分析
- 效果評分
- 具體改進建議
- 下一步話術腳本
`;
```

### 6.3 綜合復盤提示詞
```typescript
const COMPREHENSIVE_REVIEW_PROMPT = `
基於銷售對話分析，生成詳細復盤報告：

分析數據: {analysisData}

生成內容：
1. 執行摘要 (3-5句話)
2. 成交機率評估 (含理由)
3. 關鍵成功因素
4. 主要風險點
5. 客戶異議清單
6. 即時改進建議
7. 後續跟進腳本

語調：專業、建設性、可操作
`;
```

## 🏭 7. 檔案解析器實現

### 7.1 Parser 工廠模式
```typescript
// src/lib/parsers/ParserFactory.ts
export class ParserFactory {
  static createParser(mimeType: string, fileExtension: string): FileParser {
    switch (true) {
      case mimeType.includes('text/'):
        return new TextParser();
      case mimeType.includes('application/pdf'):
        return new PdfParser();
      case mimeType.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document'):
        return new DocxParser();
      case mimeType.includes('application/vnd.openxmlformats-officedocument.presentationml.presentation'):
        return new PptxParser();
      case mimeType.includes('text/csv') || fileExtension === '.csv':
        return new CsvParser();
      case mimeType.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'):
        return new XlsxParser();
      case mimeType.includes('application/json'):
        return new JsonChatParser();
      case mimeType.includes('audio/'):
        return new AudioParser();
      case mimeType.includes('video/'):
        return new VideoParser();
      case mimeType.includes('image/'):
        return new ImageOcrParser();
      default:
        throw new Error(`Unsupported file type: ${mimeType}`);
    }
  }
}
```

### 7.2 基礎 Parser 介面
```typescript
// src/lib/parsers/BaseParser.ts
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
```

### 7.3 PDF 解析器
```typescript
// src/lib/parsers/PdfParser.ts
import * as pdf from 'pdf-parse';
import { createWorker } from 'tesseract.js';

export class PdfParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      // 嘗試文字提取
      const data = await pdf(file);
      
      if (data.text.trim().length > 100) {
        return this.parseTextContent(data.text);
      }
      
      // 回退到 OCR
      return await this.performOcr(file);
    } catch (error) {
      console.error('PDF parsing error:', error);
      return await this.performOcr(file);
    }
  }
  
  private parseTextContent(text: string): ContentSegment[] {
    const pages = text.split('\f'); // 分頁符號
    return pages.map((pageContent, index) => 
      this.createSegment(pageContent, 'text', { pageNumber: index + 1 })
    );
  }
  
  private async performOcr(file: Buffer): Promise<ContentSegment[]> {
    const worker = await createWorker('chi_tra+eng');
    try {
      const { data: { text } } = await worker.recognize(file);
      return [this.createSegment(text, 'text', { confidence: 0.8 })];
    } finally {
      await worker.terminate();
    }
  }
}
```

### 7.4 音頻解析器
```typescript
// src/lib/parsers/AudioParser.ts
import { OpenAI } from 'openai';

export class AudioParser extends FileParser {
  private openai = new OpenAI();
  
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      // 使用 OpenAI Whisper API
      const response = await this.openai.audio.transcriptions.create({
        file: new File([file], fileName),
        model: 'whisper-1',
        language: 'zh',
        response_format: 'verbose_json',
        timestamp_granularities: ['segment']
      });
      
      return response.segments?.map(segment => 
        this.createSegment(
          segment.text, 
          'dialogue',
          {
            timestamp: segment.start,
            confidence: segment.avg_logprob || 0.8
          }
        )
      ) || [];
    } catch (error) {
      console.error('Audio parsing error:', error);
      throw new Error('音頻轉文字失敗');
    }
  }
}
```

## 🛠️ 8. 實現骨架

### 8.1 上傳 API 路由
```typescript
// src/app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ParserFactory } from '@/lib/parsers/ParserFactory';
import { AnalysisEngine } from '@/lib/analysis/AnalysisEngine';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const analysisType = formData.get('analysisType') as string || 'auto';
    
    const documentId = crypto.randomUUID();
    
    // 保存初始文檔記錄
    await saveDocument({
      id: documentId,
      status: 'parsing',
      metadata: {
        fileCount: files.length,
        analysisType
      }
    });
    
    // 非同步處理檔案
    processFilesAsync(documentId, files, analysisType);
    
    return NextResponse.json({
      documentId,
      status: 'uploaded',
      estimatedTime: estimateProcessingTime(files)
    });
    
  } catch (error) {
    return NextResponse.json(
      { error: '上傳失敗', details: error.message },
      { status: 500 }
    );
  }
}

async function processFilesAsync(
  documentId: string, 
  files: File[], 
  analysisType: string
) {
  try {
    // 更新狀態：解析中
    await updateDocumentStatus(documentId, 'parsing');
    
    const allSegments: ContentSegment[] = [];
    
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const parser = ParserFactory.createParser(file.type, file.name);
      const segments = await parser.parse(buffer, file.name);
      allSegments.push(...segments);
    }
    
    // 更新文檔片段
    await updateDocumentSegments(documentId, allSegments);
    await updateDocumentStatus(documentId, 'analyzing');
    
    // AI 分析
    const analysisEngine = new AnalysisEngine();
    const analysisResult = await analysisEngine.analyze(allSegments, analysisType);
    
    // 保存分析結果
    await saveAnalysisResult(documentId, analysisResult);
    await updateDocumentStatus(documentId, 'completed');
    
  } catch (error) {
    console.error('File processing error:', error);
    await updateDocumentStatus(documentId, 'error', error.message);
  }
}
```

### 8.2 分析引擎
```typescript
// src/lib/analysis/AnalysisEngine.ts
export class AnalysisEngine {
  private openai = new OpenAI();
  
  async analyze(
    segments: ContentSegment[], 
    analysisType: string
  ): Promise<SalesAnalysisResult> {
    
    // 1. 內容分類
    const classifiedSegments = await this.classifySegments(segments);
    
    // 2. 銷售相關片段篩選
    const salesSegments = classifiedSegments.filter(s => s.salesContext?.isSalesRelated);
    
    if (salesSegments.length === 0) {
      return this.generateNonSalesAnalysis(segments);
    }
    
    // 3. 銷售框架分析
    const frameworkAnalysis = await this.analyzeSalesFramework(salesSegments);
    
    // 4. 績效評估
    const performanceMetrics = await this.evaluatePerformance(salesSegments);
    
    // 5. 生成建議
    const recommendations = await this.generateRecommendations(
      salesSegments, 
      frameworkAnalysis, 
      performanceMetrics
    );
    
    return {
      id: crypto.randomUUID(),
      documentId: '', // 將由調用方設置
      overview: await this.generateOverview(salesSegments),
      salesFrameworkAnalysis: frameworkAnalysis,
      performanceMetrics,
      recommendations,
      detailedBreakdown: await this.generateDetailedBreakdown(salesSegments)
    };
  }
  
  private async classifySegments(segments: ContentSegment[]): Promise<ContentSegment[]> {
    const batchSize = 5;
    const results: ContentSegment[] = [];
    
    for (let i = 0; i < segments.length; i += batchSize) {
      const batch = segments.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(segment => this.classifySingleSegment(segment))
      );
      results.push(...batchResults);
    }
    
    return results;
  }
  
  private async classifySingleSegment(segment: ContentSegment): Promise<ContentSegment> {
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{
          role: 'system',
          content: CONTENT_CLASSIFICATION_PROMPT
        }, {
          role: 'user',
          content: segment.content
        }],
        temperature: 0.1,
        response_format: { type: 'json_object' }
      });
      
      const classification = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        ...segment,
        salesContext: {
          isSalesRelated: classification.isSalesRelated || false,
          stage: classification.salesStage,
          sentiment: classification.sentiment || 'neutral',
          intent: classification.keyTopics?.join(', ')
        }
      };
    } catch (error) {
      console.error('Classification error:', error);
      return segment;
    }
  }
}
```

### 8.3 前端集成
```typescript
// src/hooks/useAnalysis.ts
import { useState } from 'react';

export interface AnalysisHook {
  uploadFiles: (files: File[]) => Promise<string>;
  getAnalysisStatus: (documentId: string) => Promise<StatusResponse>;
  getAnalysisResult: (documentId: string) => Promise<AnalysisResponse>;
  isUploading: boolean;
  error: string | null;
}

export function useAnalysis(): AnalysisHook {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const uploadFiles = async (files: File[]): Promise<string> => {
    setIsUploading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('上傳失敗');
      }
      
      const data: UploadResponse = await response.json();
      return data.documentId;
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知錯誤');
      throw err;
    } finally {
      setIsUploading(false);
    }
  };
  
  const getAnalysisStatus = async (documentId: string): Promise<StatusResponse> => {
    const response = await fetch(`/api/analysis/${documentId}/status`);
    if (!response.ok) throw new Error('狀態查詢失敗');
    return response.json();
  };
  
  const getAnalysisResult = async (documentId: string): Promise<AnalysisResponse> => {
    const response = await fetch(`/api/analysis/${documentId}`);
    if (!response.ok) throw new Error('結果獲取失敗');
    return response.json();
  };
  
  return {
    uploadFiles,
    getAnalysisStatus,
    getAnalysisResult,
    isUploading,
    error
  };
}
```

## ✅ 9. 驗收條件

### 9.1 功能驗收
- [ ] 支援所有指定檔案格式上傳
- [ ] 檔案解析準確率 > 90%
- [ ] 銷售內容識別準確率 > 85%
- [ ] 分析報告包含所有必要模塊
- [ ] 處理時間 < 2分鐘（單檔案 < 10MB）

### 9.2 技術驗收
- [ ] API 回應時間 < 3秒
- [ ] 支援並發處理多檔案
- [ ] 錯誤處理完整覆蓋
- [ ] 檔案大小限制 50MB
- [ ] 支援進度追蹤

### 9.3 用戶體驗驗收
- [ ] 上傳進度視覺化
- [ ] 分析狀態即時更新
- [ ] 報告可匯出 PDF
- [ ] 移動端適配
- [ ] 多語言支援（中英文）

## 🚀 10. 實施計劃

### Phase 1: 基礎架構 (Week 1-2)
- API 路由設計
- 檔案上傳邏輯
- 基礎解析器（Text, PDF, DOCX）
- 資料庫 Schema

### Phase 2: AI 分析引擎 (Week 3-4)
- OpenAI 集成
- 提示詞調優
- 分析邏輯實現
- 結果格式化

### Phase 3: 高級功能 (Week 5-6)
- 音視頻處理
- OCR 圖片識別
- 批量處理優化
- 報告生成

### Phase 4: 優化與測試 (Week 7-8)
- 性能優化
- 錯誤處理完善
- 用戶體驗調優
- 完整測試

---

## 📝 使用說明

將此 PRD 分段提供給 GitHub Copilot，按以下順序實施：

1. **資料結構定義** → 複製 "4. 資料結構定義" 部分
2. **API 設計** → 複製 "5. API 設計" 部分  
3. **解析器實現** → 複製 "7. 檔案解析器實現" 部分
4. **分析引擎** → 複製 "8.2 分析引擎" 部分
5. **前端集成** → 複製 "8.3 前端集成" 部分

每個部分都可以獨立實現和測試，最終組合成完整的銷售分析系統。
