// API 路由：銷售對話復盤
import { NextRequest, NextResponse } from 'next/server';
import { reviewSalesConversation, ConversationTurn } from '@/services/sales-review-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { conversation, context } = body;
    
    if (!conversation || !Array.isArray(conversation)) {
      return NextResponse.json(
        { success: false, error: '請提供有效的對話記錄' },
        { status: 400 }
      );
    }
    
    // 驗證對話格式
    const isValidConversation = conversation.every((turn: any) => 
      turn && 
      typeof turn.speaker === 'string' && 
      ['sales', 'customer'].includes(turn.speaker) &&
      typeof turn.content === 'string' &&
      turn.content.trim().length > 0
    );
    
    if (!isValidConversation) {
      return NextResponse.json(
        { 
          success: false, 
          error: '對話格式不正確。每個對話回合必須包含 speaker (sales/customer) 和 content' 
        },
        { status: 400 }
      );
    }
    
    // 執行對話復盤分析
    const reviewResult = await reviewSalesConversation(
      conversation as ConversationTurn[], 
      context
    );
    
    return NextResponse.json(reviewResult);
    
  } catch (error) {
    console.error('銷售對話復盤 API 錯誤:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : '復盤過程中發生錯誤',
        message: '銷售對話復盤失敗'
      },
      { status: 500 }
    );
  }
}

// 獲取復盤示例和說明
export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      usage: {
        description: '銷售對話復盤 API - 分析銷售對話並提供改進建議',
        endpoint: 'POST /api/review',
        requestFormat: {
          conversation: [
            {
              speaker: 'sales',
              content: '您好，我是XX公司的銷售代表...',
              timestamp: '2024-01-01T10:00:00Z', // 可選
              emotion: 'friendly', // 可選
              intent: 'greeting' // 可選
            },
            {
              speaker: 'customer',
              content: '你好，請問有什麼可以幫助我的嗎？',
              timestamp: '2024-01-01T10:00:30Z', // 可選
              emotion: 'neutral', // 可選
              intent: 'inquiry' // 可選
            }
          ],
          context: {
            product: '保險產品', // 可選
            customerType: '中小企業主', // 可選
            salesGoal: '促成購買意願', // 可選
            industry: '金融保險' // 可選
          }
        },
        responseFormat: {
          success: true,
          conversationId: 'conv_1234567890_abc123',
          summary: {
            duration: '約15分鐘',
            totalTurns: 20,
            salesTurns: 10,
            customerTurns: 10,
            outcome: 'success|partial|failure|ongoing',
            keyMoments: ['開場成功建立信任', '客戶表達購買意願']
          },
          analysis: {
            templateUsed: 'Straight Line Sales',
            stageProgression: '各階段執行情況',
            communicationMetrics: '溝通技巧評分',
            strengthsAndWeaknesses: '優缺點分析'
          },
          recommendations: {
            immediate: '立即可改進的建議',
            strategic: '策略性改進建議',
            training: '需要訓練的技能',
            followUp: '後續跟進建議'
          },
          detailedReport: '完整的復盤分析報告'
        }
      },
      examples: [
        {
          title: '成功案例復盤',
          conversation: [
            {
              speaker: 'sales',
              content: '王先生您好，我是保險顧問李小明。感謝您對我們產品的興趣。'
            },
            {
              speaker: 'customer',
              content: '你好，我想了解一下你們的保險產品。'
            },
            {
              speaker: 'sales',
              content: '當然，為了為您推薦最合適的方案，我想先了解一下您目前的家庭狀況和保障需求，可以嗎？'
            },
            {
              speaker: 'customer',
              content: '好的，我今年35歲，有太太和一個小孩，主要想要健康保障。'
            }
          ],
          context: {
            product: '健康保險',
            customerType: '家庭經濟支柱',
            salesGoal: '了解需求並建立信任',
            industry: '保險'
          }
        }
      ]
    });
    
  } catch (error) {
    console.error('獲取復盤說明 API 錯誤:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : '獲取說明失敗'
      },
      { status: 500 }
    );
  }
}
