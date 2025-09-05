import { NextResponse } from 'next/server';
import { openaiClient, OPENAI_CONFIG } from '@/libs/openai';

export async function GET() {
  try {
    // 檢查環境變數
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'OpenAI API Key 未設置',
          configured: false
        }, 
        { status: 500 }
      );
    }

    // 測試 OpenAI 連接
    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: '請回答：你好，這是一個測試連接。請簡短回覆確認。'
        }
      ],
      max_tokens: 50
    });

    return NextResponse.json({
      success: true,
      configured: OPENAI_CONFIG.isConfigured(),
      model: OPENAI_CONFIG.model,
      response: response.choices[0]?.message?.content || '無回應',
      usage: response.usage
    });

  } catch (error: any) {
    console.error('OpenAI API 測試失敗:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || '未知錯誤',
        configured: OPENAI_CONFIG.isConfigured()
      }, 
      { status: 500 }
    );
  }
}
