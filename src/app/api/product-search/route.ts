import { NextRequest, NextResponse } from 'next/server';
import { ProductAnalysisService } from '@/services/product-analysis-service';

const productAnalysisService = new ProductAnalysisService();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, category, limit = 5 } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: '查詢內容不能為空' },
        { status: 400 }
      );
    }

    const result = await productAnalysisService.searchProducts(query, category, limit);

    return NextResponse.json({
      success: true,
      query: query,
      category: category,
      results: result.products,
      total: result.total
    });

  } catch (error) {
    console.error('商品搜索API錯誤:', error);
    return NextResponse.json(
      { error: '商品搜索失敗', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: '商品搜索API',
    usage: 'POST /api/product-search',
    parameters: {
      query: '搜索關鍵字 (必填)',
      category: '商品分類 (可選)',
      limit: '返回結果數量 (預設5)'
    }
  });
}
