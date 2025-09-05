import { NextRequest, NextResponse } from 'next/server';
import { ParserFactory } from '@/lib/parsers/ParserFactory';
import { ParsedDocument, ContentSegment } from '@/types/analysis';

// 暫時使用記憶體儲存，生產環境應使用資料庫
const documents = new Map<string, ParsedDocument>();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const analysisType = formData.get('analysisType') as string || 'auto';
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: '沒有檔案上傳' },
        { status: 400 }
      );
    }

    // 檢查檔案大小限制 (50MB)
    const maxSize = 50 * 1024 * 1024;
    const oversizedFiles = files.filter(file => file.size > maxSize);
    if (oversizedFiles.length > 0) {
      return NextResponse.json(
        { error: `檔案過大: ${oversizedFiles.map(f => f.name).join(', ')}。最大允許 50MB。` },
        { status: 400 }
      );
    }

    // 檢查檔案格式
    const supportedFormats = ParserFactory.getSupportedFormats();
    const unsupportedFiles = files.filter(file => {
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      return !supportedFormats.includes(ext);
    });
    
    if (unsupportedFiles.length > 0) {
      return NextResponse.json(
        { 
          error: `不支援的檔案格式: ${unsupportedFiles.map(f => f.name).join(', ')}`,
          supportedFormats: supportedFormats
        },
        { status: 400 }
      );
    }
    
    const documentId = crypto.randomUUID();
    const estimatedTime = ParserFactory.estimateProcessingTime(files);
    
    // 建立初始文檔記錄
    const document: ParsedDocument = {
      id: documentId,
      fileName: files.map(f => f.name).join(', '),
      fileType: files.map(f => f.type).join(', '),
      uploadedAt: new Date(),
      status: 'parsing',
      metadata: {
        fileSize: files.reduce((total, file) => total + file.size, 0),
        mimeType: files.map(f => f.type).join(', '),
        language: 'zh-TW'
      },
      segments: []
    };
    
    documents.set(documentId, document);
    
    // 非同步處理檔案
    processFilesAsync(documentId, files, analysisType);
    
    return NextResponse.json({
      documentId,
      status: 'uploaded',
      estimatedTime
    });
    
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: '上傳失敗', details: error?.message || error },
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
    const document = documents.get(documentId);
    if (!document) {
      throw new Error('找不到文檔記錄');
    }

    // 更新狀態：解析中
    document.status = 'parsing';
    documents.set(documentId, document);
    
    const allSegments: ContentSegment[] = [];
    
    // 處理每個檔案
    for (const file of files) {
      try {
        const buffer = Buffer.from(await file.arrayBuffer());
        const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
        const parser = ParserFactory.createParser(file.type, fileExtension);
        const segments = await parser.parse(buffer, file.name);
        
        // 為每個片段添加檔案來源資訊
        const fileSegments = segments.map(segment => ({
          ...segment,
          metadata: {
            ...segment.metadata,
            sourceFile: file.name,
            fileType: file.type
          } as any
        }));
        
        allSegments.push(...fileSegments);
      } catch (fileError: any) {
        console.error(`處理檔案 ${file.name} 時出錯:`, fileError);
        // 為無法處理的檔案添加錯誤片段
        allSegments.push({
          id: crypto.randomUUID(),
          type: 'text',
          content: `檔案 "${file.name}" 處理失敗: ${fileError?.message || fileError}`,
          metadata: {
            sourceFile: file.name,
            confidence: 0,
            error: true
          } as any
        });
      }
    }
    
    // 更新文檔片段
    document.segments = allSegments;
    document.status = 'parsed';
    documents.set(documentId, document);
    
    // 如果有有效的內容片段，開始AI分析
    const validSegments = allSegments.filter(s => 
      s.content.trim().length > 10 && !(s.metadata as any).error
    );
    
    if (validSegments.length > 0) {
      document.status = 'analyzing';
      documents.set(documentId, document);
      
      await performBasicAnalysis(documentId, validSegments);
    }
    
    // 完成處理
    document.status = 'completed';
    documents.set(documentId, document);
    
  } catch (error: any) {
    console.error('檔案處理錯誤:', error);
    const document = documents.get(documentId);
    if (document) {
      document.status = 'error';
      document.errorMessage = error?.message || error;
      documents.set(documentId, document);
    }
  }
}

// 基礎分析
async function performBasicAnalysis(documentId: string, segments: ContentSegment[]) {
  try {
    const document = documents.get(documentId);
    if (!document) return;
    
    // 簡單的內容分析
    const totalContent = segments.map(s => s.content).join(' ');
    const wordCount = totalContent.split(/\s+/).length;
    const hasDialogue = segments.some(s => s.type === 'dialogue');
    const participants = [...new Set(segments
      .filter(s => s.metadata.speaker)
      .map(s => s.metadata.speaker)
    )];
    
    // 檢測銷售相關關鍵詞
    const salesKeywords = [
      '客戶', '產品', '價格', '優惠', '合約', '簽約', '購買', '銷售',
      '需求', '解決方案', '報價', '折扣', '成交', '服務', '保證'
    ];
    
    const salesRelatedCount = salesKeywords.reduce((count, keyword) => {
      return count + (totalContent.match(new RegExp(keyword, 'g')) || []).length;
    }, 0);
    
    const isSalesRelated = salesRelatedCount > 3 || hasDialogue;
    
    // 建立基礎分析結果
    document.analysisResult = {
      id: crypto.randomUUID(),
      documentId,
      overview: {
        summary: `分析了 ${segments.length} 個內容片段，共 ${wordCount} 個詞。${
          isSalesRelated ? '內容包含銷售相關內容。' : '內容主要為一般文件。'
        }`,
        totalSegments: segments.length,
        salesSegments: isSalesRelated ? Math.floor(segments.length * 0.7) : 0,
        overallSentiment: 'neutral',
        keyFindings: [
          `總共處理 ${segments.length} 個內容段落`,
          `文字長度: ${wordCount} 詞`,
          hasDialogue ? `識別出 ${participants.length} 位對話參與者` : '無對話內容',
          isSalesRelated ? '包含銷售相關內容' : '一般文件內容'
        ]
      },
      salesFrameworkAnalysis: {
        framework: 'SLS',
        stageAnalysis: [
          {
            stage: '內容識別',
            present: true,
            effectiveness: isSalesRelated ? 7 : 4,
            suggestions: [
              isSalesRelated ? 
                '檢測到銷售相關內容，建議進行詳細分析' : 
                '未檢測到明顯銷售內容，可能需要人工確認'
            ]
          }
        ]
      },
      performanceMetrics: {
        closingProbability: isSalesRelated ? 60 : 20,
        objectionHandling: 50,
        needsDiscovery: isSalesRelated ? 70 : 30,
        presentationQuality: 60,
        overallScore: isSalesRelated ? 65 : 40
      },
      recommendations: {
        immediate: [
          '檔案已成功解析並準備分析',
          isSalesRelated ? '建議使用專業銷售分析工具進一步分析' : '建議檢查內容是否為銷售相關'
        ],
        followUp: [
          '可以上傳更多相關檔案進行比較分析',
          '建議定期更新和優化分析模型'
        ],
        scriptSuggestions: [
          isSalesRelated ? '基於內容特性，建議關注客戶需求探索階段' : '建議明確銷售目標和客戶定位'
        ]
      },
      detailedBreakdown: segments.slice(0, 5).map(segment => ({
        segmentId: segment.id,
        analysis: `內容類型: ${segment.type}，長度: ${segment.content.length} 字符`,
        issues: segment.content.length < 20 ? ['內容過短'] : [],
        improvements: ['可以提供更詳細的上下文信息']
      })),
      generatedAt: new Date()
    };
    
    documents.set(documentId, document);
    
  } catch (error: any) {
    console.error('分析錯誤:', error);
  }
}

// 獲取文檔列表
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const documentId = url.searchParams.get('id');
    
    if (documentId) {
      const document = documents.get(documentId);
      if (!document) {
        return NextResponse.json(
          { error: '找不到指定的文檔' },
          { status: 404 }
        );
      }
      return NextResponse.json(document);
    }
    
    // 返回所有文檔列表
    const allDocuments = Array.from(documents.values())
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
    
    return NextResponse.json({
      documents: allDocuments,
      total: allDocuments.length
    });
    
  } catch (error: any) {
    return NextResponse.json(
      { error: '獲取文檔失敗', details: error?.message || error },
      { status: 500 }
    );
  }
}
