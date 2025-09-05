// RAG API 路由 - 處理文檔搜索和分析請求
import { NextRequest, NextResponse } from 'next/server';
import { RAGCoreService } from '@/services/rag/rag-core';
import { RAGRequest, RAGResponse } from '@/types/rag';

const ragService = new RAGCoreService();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 驗證搜索請求
    const validationResult = validateRAGRequest(body);
    if (!validationResult.isValid) {
      return NextResponse.json(
        { error: validationResult.error },
        { status: 400 }
      );
    }

    const ragRequest: RAGRequest = body;
    
    // 執行 RAG 搜索
    const response: RAGResponse = await ragService.search(ragRequest);
    
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('RAG search API error:', error);
    return NextResponse.json(
      { error: 'RAG 搜索失敗', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // 健康檢查
    const healthStatus = await ragService.healthCheck();
    
    return NextResponse.json(healthStatus, { 
      status: healthStatus.status === 'healthy' ? 200 : 503 
    });
  } catch (error) {
    console.error('RAG health check API error:', error);
    return NextResponse.json(
      { status: 'unhealthy', error: 'RAG 服務檢查失敗' },
      { status: 503 }
    );
  }
}

function validateRAGRequest(body: any): { isValid: boolean; error?: string } {
  if (!body) {
    return { isValid: false, error: '請求體不能為空' };
  }

  if (!body.query || typeof body.query !== 'string') {
    return { isValid: false, error: '查詢內容是必需的' };
  }

  if (!body.sessionId || typeof body.sessionId !== 'string') {
    return { isValid: false, error: '會話ID是必需的' };
  }

  if (body.topK && (typeof body.topK !== 'number' || body.topK < 1 || body.topK > 50)) {
    return { isValid: false, error: 'topK 必須是 1-50 之間的數字' };
  }

  if (body.minScore && (typeof body.minScore !== 'number' || body.minScore < 0 || body.minScore > 1)) {
    return { isValid: false, error: 'minScore 必須是 0-1 之間的數字' };
  }

  return { isValid: true };
}
