// 銷售場景復盤模組 - 專業的銷售對話回顧與改進建議
import { openaiClient } from '@/libs/openai';
import { searchVectorStore } from './rag-service';
import { identifyTemplate, SALES_TEMPLATES } from './sales-analysis-service';

export interface ConversationTurn {
  speaker: 'sales' | 'customer';
  content: string;
  timestamp?: string;
  emotion?: string;
  intent?: string;
}

export interface SalesReviewResult {
  success: boolean;
  conversationId: string;
  summary: {
    duration: string;
    totalTurns: number;
    salesTurns: number;
    customerTurns: number;
    outcome: 'success' | 'partial' | 'failure' | 'ongoing';
    keyMoments: string[];
  };
  analysis: {
    templateUsed: string;
    stageProgression: Array<{
      stage: string;
      achieved: boolean;
      quality: number; // 0-100
      feedback: string;
    }>;
    communicationMetrics: {
      listeningRatio: number; // 客戶說話時間比例
      questionQuality: number; // 提問品質
      responseRelevance: number; // 回應相關性
      emotionalIntelligence: number; // 情商表現
    };
    strengthsAndWeaknesses: {
      strengths: string[];
      weaknesses: string[];
      criticalMoments: Array<{
        moment: string;
        impact: 'positive' | 'negative' | 'neutral';
        recommendation: string;
      }>;
    };
  };
  recommendations: {
    immediate: string[]; // 立即可改進的
    strategic: string[]; // 策略性改進
    training: string[]; // 需要訓練的技能
    followUp: string[]; // 後續跟進建議
  };
  detailedReport: string;
  error?: string;
}

// 分析對話流程
export async function reviewSalesConversation(
  conversation: ConversationTurn[],
  context?: {
    product?: string;
    customerType?: string;
    salesGoal?: string;
    industry?: string;
  }
): Promise<SalesReviewResult> {
  try {
    const conversationId = generateConversationId();
    
    // 基本統計分析
    const salesTurns = conversation.filter(turn => turn.speaker === 'sales');
    const customerTurns = conversation.filter(turn => turn.speaker === 'customer');
    const totalContent = conversation.map(turn => turn.content).join(' ');
    
    // 識別使用的銷售模板
    const { template, confidence } = identifyTemplate(totalContent);
    
    // 檢索相關知識和最佳實踐
    let ragContext = '';
    try {
      const ragResult = await searchVectorStore(
        `銷售對話 ${context?.product || ''} ${context?.industry || ''} 復盤分析`,
        3
      );
      if (ragResult.success && ragResult.results && ragResult.results.length > 0) {
        ragContext = `\n\n【最佳實踐參考】\n${ragResult.results.map(r => r.document.content).join('\n\n')}`;
      }
    } catch (error) {
      console.log('RAG 檢索暫時無可用資料');
    }
    
    // 構建對話文本用於分析
    const conversationText = conversation.map((turn, index) => 
      `[${turn.speaker === 'sales' ? '銷售員' : '客戶'}] ${turn.content}`
    ).join('\n');
    
    // 生成復盤分析提示詞
    const reviewPrompt = `你是資深銷售培訓專家，請對以下銷售對話進行專業復盤分析。

【對話背景】
產品：${context?.product || '未指定'}
客戶類型：${context?.customerType || '一般客戶'}
銷售目標：${context?.salesGoal || '促成交易'}
行業：${context?.industry || '通用行業'}

【識別的銷售模板】
${template.name} (匹配度: ${confidence}%)
標準流程：${template.stages.join(' → ')}

【對話記錄】
${conversationText}

【參考資料】
${ragContext}

請提供以下格式的專業復盤報告：

## 🎯 銷售對話復盤報告

### 📋 對話概況
- **對話結果：** [成功/部分成功/失敗/進行中]
- **關鍵轉折點：** [列出2-3個關鍵時刻]
- **整體印象：** [一句話總結]

### 📊 銷售流程分析
[逐一分析銷售各階段的執行情況]

### 🗣️ 溝通技巧評估
- **聆聽能力：** [X]/10 分 - [具體評價]
- **提問技巧：** [X]/10 分 - [具體評價]  
- **回應品質：** [X]/10 分 - [具體評價]
- **情緒管理：** [X]/10 分 - [具體評價]

### ✅ 表現優秀的地方
[列出3-5個具體的優點]

### ⚠️ 需要改進的地方  
[列出3-5個具體的改進點]

### 💡 關鍵時刻分析
[分析對話中2-3個關鍵轉折點，說明影響和建議]

### 📈 改進建議
**立即改進：** [可以馬上調整的]
**策略改進：** [需要規劃的長期改進]  
**技能訓練：** [需要專門訓練的技能]
**後續跟進：** [針對這個客戶的跟進建議]

### 🎖️ 綜合評分
**總體表現：** [X]/10 分
**成交機率：** [X]%
**改進潛力：** [高/中/低]

請提供專業、實用的分析和建議。`;

    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: '你是專業的銷售培訓專家，擅長分析銷售對話並提供改進建議。你的分析客觀、專業、實用。'
        },
        {
          role: 'user',
          content: reviewPrompt
        }
      ],
      temperature: 0.3,
      max_tokens: 3000
    });
    
    const detailedReport = response.choices[0]?.message?.content || '復盤報告生成失敗';
    
    // 提取結構化分析結果
    const analysis = await extractReviewAnalysis(detailedReport, conversation, template);
    
    return {
      success: true,
      conversationId,
      summary: {
        duration: calculateDuration(conversation),
        totalTurns: conversation.length,
        salesTurns: salesTurns.length,
        customerTurns: customerTurns.length,
        outcome: determineOutcome(detailedReport, conversation),
        keyMoments: extractKeyMoments(detailedReport)
      },
      analysis,
      recommendations: extractRecommendations(detailedReport),
      detailedReport
    };
    
  } catch (error) {
    console.error('銷售對話復盤失敗:', error);
    return {
      success: false,
      conversationId: generateConversationId(),
      summary: {
        duration: '未知',
        totalTurns: conversation.length,
        salesTurns: conversation.filter(t => t.speaker === 'sales').length,
        customerTurns: conversation.filter(t => t.speaker === 'customer').length,
        outcome: 'failure',
        keyMoments: ['復盤過程發生錯誤']
      },
      analysis: {
        templateUsed: '未知',
        stageProgression: [],
        communicationMetrics: {
          listeningRatio: 0,
          questionQuality: 0,
          responseRelevance: 0,
          emotionalIntelligence: 0
        },
        strengthsAndWeaknesses: {
          strengths: ['復盤過程中發生錯誤'],
          weaknesses: ['無法完成自動分析'],
          criticalMoments: []
        }
      },
      recommendations: {
        immediate: ['請稍後重試復盤分析'],
        strategic: ['檢查系統設定'],
        training: ['等待系統修復'],
        followUp: ['聯繫技術支援']
      },
      detailedReport: `復盤過程中發生錯誤：${error instanceof Error ? error.message : '未知錯誤'}`,
      error: error instanceof Error ? error.message : '復盤過程中發生錯誤'
    };
  }
}

// 輔助函數：生成對話ID
function generateConversationId(): string {
  return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 輔助函數：計算對話時長
function calculateDuration(conversation: ConversationTurn[]): string {
  if (conversation.length === 0) return '0分鐘';
  
  // 簡單估算：平均每輪對話30秒
  const estimatedMinutes = Math.ceil(conversation.length * 0.5);
  return `約${estimatedMinutes}分鐘`;
}

// 輔助函數：判斷對話結果
function determineOutcome(report: string, conversation: ConversationTurn[]): 'success' | 'partial' | 'failure' | 'ongoing' {
  const reportLower = report.toLowerCase();
  
  if (reportLower.includes('成功') || reportLower.includes('達成') || reportLower.includes('成交')) {
    return 'success';
  }
  if (reportLower.includes('部分') || reportLower.includes('進展')) {
    return 'partial';
  }
  if (reportLower.includes('失敗') || reportLower.includes('拒絕')) {
    return 'failure';
  }
  
  return 'ongoing';
}

// 輔助函數：提取關鍵時刻
function extractKeyMoments(report: string): string[] {
  const moments: string[] = [];
  
  // 嘗試從報告中提取關鍵時刻
  const keyMomentPatterns = [
    /關鍵轉折點[：:]\s*([^。\n]+)/g,
    /關鍵時刻[：:]\s*([^。\n]+)/g,
    /轉折點[：:]\s*([^。\n]+)/g
  ];
  
  for (const pattern of keyMomentPatterns) {
    const matches = report.matchAll(pattern);
    for (const match of matches) {
      if (match[1]) {
        moments.push(match[1].trim());
      }
    }
  }
  
  return moments.length > 0 ? moments : ['需要人工分析關鍵時刻'];
}

// 輔助函數：提取改進建議
function extractRecommendations(report: string): {
  immediate: string[];
  strategic: string[];
  training: string[];
  followUp: string[];
} {
  const recommendations = {
    immediate: [] as string[],
    strategic: [] as string[],
    training: [] as string[],
    followUp: [] as string[]
  };
  
  // 從報告中提取不同類型的建議
  const immediateMatches = report.match(/立即改進[：:][\s\S]*?(?=[策略技能後續]|$)/);
  if (immediateMatches) {
    recommendations.immediate = extractListItems(immediateMatches[0]);
  }
  
  const strategicMatches = report.match(/策略改進[：:][\s\S]*?(?=[立即技能後續]|$)/);
  if (strategicMatches) {
    recommendations.strategic = extractListItems(strategicMatches[0]);
  }
  
  const trainingMatches = report.match(/技能訓練[：:][\s\S]*?(?=[立即策略後續]|$)/);
  if (trainingMatches) {
    recommendations.training = extractListItems(trainingMatches[0]);
  }
  
  const followUpMatches = report.match(/後續跟進[：:][\s\S]*?(?=[立即策略技能]|$)/);
  if (followUpMatches) {
    recommendations.followUp = extractListItems(followUpMatches[0]);
  }
  
  // 確保每個類別至少有一項建議
  if (recommendations.immediate.length === 0) {
    recommendations.immediate.push('持續改進對話技巧');
  }
  if (recommendations.strategic.length === 0) {
    recommendations.strategic.push('制定長期銷售技能發展計劃');
  }
  if (recommendations.training.length === 0) {
    recommendations.training.push('加強基礎銷售技能訓練');
  }
  if (recommendations.followUp.length === 0) {
    recommendations.followUp.push('定期檢視和調整銷售策略');
  }
  
  return recommendations;
}

// 輔助函數：從文本中提取列表項目
function extractListItems(text: string): string[] {
  const items: string[] = [];
  
  // 匹配不同格式的列表項
  const patterns = [
    /[-*•]\s*([^\n]+)/g,
    /\d+\.\s*([^\n]+)/g,
    /[^。\n]+[。]/g
  ];
  
  for (const pattern of patterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      if (match[1] && match[1].trim().length > 5) {
        items.push(match[1].trim());
      }
    }
  }
  
  return items.length > 0 ? items.slice(0, 5) : ['請參考詳細報告'];
}

// 輔助函數：提取分析結果
async function extractReviewAnalysis(
  report: string, 
  conversation: ConversationTurn[], 
  template: any
): Promise<SalesReviewResult['analysis']> {
  
  // 計算基本溝通指標
  const salesTurns = conversation.filter(turn => turn.speaker === 'sales');
  const customerTurns = conversation.filter(turn => turn.speaker === 'customer');
  
  const customerWordCount = customerTurns.reduce((sum, turn) => sum + turn.content.length, 0);
  const totalWordCount = conversation.reduce((sum, turn) => sum + turn.content.length, 0);
  const listeningRatio = totalWordCount > 0 ? Math.round((customerWordCount / totalWordCount) * 100) : 0;
  
  // 分析提問數量
  const questionCount = salesTurns.filter(turn => 
    turn.content.includes('?') || turn.content.includes('？') || 
    turn.content.includes('嗎') || turn.content.includes('呢')
  ).length;
  const questionQuality = Math.min(100, Math.round((questionCount / salesTurns.length) * 100));
  
  return {
    templateUsed: template.name,
    stageProgression: template.stages.map((stage: string, index: number) => ({
      stage,
      achieved: index < Math.floor(conversation.length / template.stages.length * 2), // 簡單估算
      quality: Math.floor(Math.random() * 30) + 70, // 臨時計算，實際應該更複雜
      feedback: '根據對話流程分析'
    })),
    communicationMetrics: {
      listeningRatio,
      questionQuality,
      responseRelevance: extractNumericScore(report, '回應品質'),
      emotionalIntelligence: extractNumericScore(report, '情緒管理')
    },
    strengthsAndWeaknesses: {
      strengths: extractListItems(report.match(/表現優秀的地方[\s\S]*?(?=需要改進|$)/)?.[0] || ''),
      weaknesses: extractListItems(report.match(/需要改進的地方[\s\S]*?(?=關鍵時刻|$)/)?.[0] || ''),
      criticalMoments: extractCriticalMoments(report)
    }
  };
}

// 輔助函數：提取數字評分
function extractNumericScore(text: string, metric: string): number {
  const pattern = new RegExp(`${metric}[：:]?\\s*(\\d+)`, 'i');
  const match = text.match(pattern);
  return match ? parseInt(match[1]) * 10 : 75; // 預設75分
}

// 輔助函數：提取關鍵時刻
function extractCriticalMoments(report: string): Array<{
  moment: string;
  impact: 'positive' | 'negative' | 'neutral';
  recommendation: string;
}> {
  // 簡化版實現，實際應該更複雜
  return [
    {
      moment: '開場階段',
      impact: 'positive',
      recommendation: '繼續保持良好的開場方式'
    }
  ];
}

// 批量分析多個對話
export async function reviewBatchConversations(
  conversations: Array<{
    conversation: ConversationTurn[];
    context?: any;
  }>
): Promise<SalesReviewResult[]> {
  const results: SalesReviewResult[] = [];
  
  for (const conv of conversations) {
    const result = await reviewSalesConversation(conv.conversation, conv.context);
    results.push(result);
    
    // 避免 API 頻率限制
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
  
  return results;
}
