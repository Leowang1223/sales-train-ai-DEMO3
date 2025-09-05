// API 路由：銷售話術分析
import { NextRequest, NextResponse } from 'next/server';
import { analyzeSalesScript, getAvailableTemplates } from '@/services/sales-analysis-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, templateId, context } = body;
    
    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { success: false, error: '請提供有效的話術內容' },
        { status: 400 }
      );
    }
    
    // 執行話術分析
    const analysisResult = await analyzeSalesScript(content, templateId, context);
    
    return NextResponse.json(analysisResult);
    
  } catch (error) {
    console.error('銷售話術分析 API 錯誤:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : '分析過程中發生錯誤',
        message: '銷售話術分析失敗'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // 返回可用的話術模板
    const templates = getAvailableTemplates();
    
    return NextResponse.json({
      success: true,
      templates: templates.map(template => ({
        id: template.id,
        name: template.name,
        description: template.description,
        stages: template.stages,
        industry: template.industry
      }))
    });
    
  } catch (error) {
    console.error('獲取話術模板 API 錯誤:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : '獲取模板失敗'
      },
      { status: 500 }
    );
  }
}
