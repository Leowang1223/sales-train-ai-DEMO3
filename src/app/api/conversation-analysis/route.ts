import { NextRequest, NextResponse } from 'next/server';
import { openaiClient } from '../../../libs/openai';

export async function POST(request: NextRequest) {
  try {
    const { chatMessages, isSuccess, customerType, profession } = await request.json();

    // 過濾出實際對話內容（排除系統訊息）
    const conversation = chatMessages
      .filter((msg: any) => !msg.content.includes('🎭') && !msg.content.includes('📋'))
      .map((msg: any) => `${msg.role === 'user' ? '👨‍💼 銷售員' : '👤 客戶'}：${msg.content}`)
      .join('\n');

    const analysisPrompt = `你是專業的銷售培訓師和績效分析專家，請對以下銷售對話進行深度復盤分析。

【對話記錄】
${conversation}

【基本資訊】
- 客戶類型：${customerType}
- 職業背景：${profession || '未指定'}
- 銷售結果：${isSuccess ? '成功成交' : '未成交/失敗'}

請從以下6個維度進行專業分析，每個維度請提供3-5個具體觀察點：

1. 【銷售技巧運用】- 分析銷售員使用了哪些銷售技巧，運用是否得當
2. 【客戶需求洞察】- 銷售員是否真正了解客戶需求和痛點
3. 【對話節奏控制】- 銷售員是否能有效引導對話節奏
4. 【異議處理能力】- 如何處理客戶的反對意見和疑慮
5. 【價值傳遞效果】- 產品價值是否有效傳遞給客戶
6. 【成交技巧運用】- 促成成交的關鍵動作和時機把握

請用條列式格式回答，每點包含具體觀察和改進建議。`;

    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: analysisPrompt }],
      temperature: 0.7,
      max_tokens: 1200
    });

    const analysis = response.choices[0]?.message?.content || '無法生成分析報告';

    return NextResponse.json({
      success: true,
      analysis: analysis,
      usage: response.usage
    });

  } catch (error: any) {
    console.error('Conversation analysis API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Unknown error'
      },
      { status: 500 }
    );
  }
}
