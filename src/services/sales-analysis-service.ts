// 銷售話術分析模組 - 支援多種話術模板分析
import { openaiClient } from '@/libs/openai';
import { searchVectorStore, RAGResult } from './rag-service';

export interface SalesTemplate {
  id: string;
  name: string;
  description: string;
  stages: string[];
  keywords: string[];
  industry: string[];
}

export interface SalesAnalysisResult {
  success: boolean;
  templateUsed: string;
  templateMatch: number; // 0-100
  analysis: {
    strengths: string[];
    weaknesses: string[];
    customerReactions: string[];
    recommendations: string[];
  };
  report: string;
  error?: string;
}

// 內建話術模板
export const SALES_TEMPLATES: SalesTemplate[] = [
  {
    id: 'sls',
    name: 'Straight Line Sales (直線銷售)',
    description: '快速建立信任、探索需求、引導成交的高效銷售方法',
    stages: [
      '開場白建立融洽關係',
      '資格認定確認客戶需求',
      '需求分析深入了解痛點',
      '產品介紹針對性展示價值',
      '處理異議回應客戶疑慮',
      '促成交易引導決策',
      '跟進服務確保滿意'
    ],
    keywords: ['開場', '資格', '需求', '產品', '異議', '成交', '跟進'],
    industry: ['保險', '房地產', '金融', '汽車', '軟體']
  },
  {
    id: 'aida',
    name: 'AIDA (注意-興趣-慾望-行動)',
    description: '經典的四階段注意力引導和行動激發模式',
    stages: [
      'Attention - 抓住客戶注意力',
      'Interest - 激發客戶興趣',
      'Desire - 創造購買慾望',
      'Action - 促成購買行動'
    ],
    keywords: ['注意', '興趣', '慾望', '行動', '吸引', '激發', '創造', '促成'],
    industry: ['廣告', '電商', '零售', '教育', '健康']
  },
  {
    id: 'fab',
    name: 'FAB (特徵-優勢-利益)',
    description: '從產品特徵到客戶利益的系統性價值呈現方法',
    stages: [
      'Feature - 介紹產品特徵',
      'Advantage - 說明相對優勢',
      'Benefit - 強調客戶利益',
      '確認理解和認同',
      '處理相關疑問',
      '基於利益促成決定'
    ],
    keywords: ['特徵', '優勢', '利益', '功能', '好處', '價值', '效果'],
    industry: ['科技', '製造', 'B2B', '專業服務', '醫療']
  },
  {
    id: 'spin',
    name: 'SPIN (情況-問題-暗示-需求滿足)',
    description: '通過策略性提問發掘和放大客戶需求的顧問式銷售',
    stages: [
      'Situation - 了解客戶現況',
      'Problem - 發掘客戶問題',
      'Implication - 放大問題影響',
      'Need-payoff - 確認解決價值',
      '提供針對性解決方案',
      '確認合作意願'
    ],
    keywords: ['情況', '問題', '影響', '需求', '現況', '困難', '後果', '解決'],
    industry: ['顧問', 'B2B', '大客戶', '複雜產品', '系統解決方案']
  },
  {
    id: 'challenger',
    name: 'Challenger Sale (挑戰式銷售)',
    description: '教育客戶、重塑思維、控制銷售流程的主導式銷售',
    stages: [
      '教育洞察 - 提供行業洞察',
      '重塑思維 - 挑戰現有認知',
      '情感共鳴 - 建立信任關係',
      '價值確認 - 讓客戶認同新觀點',
      '解決方案 - 提供獨特方案',
      '控制採購 - 引導採購流程'
    ],
    keywords: ['教育', '洞察', '挑戰', '重塑', '共鳴', '獨特', '控制'],
    industry: ['高科技', '創新產品', '變革服務', '策略顧問', '新興市場']
  },
  {
    id: 'consultative',
    name: 'Consultative Selling (顧問式銷售)',
    description: '深度了解需求、提供專業建議的長期關係建立方式',
    stages: [
      '建立信任 - 展現專業能力',
      '需求探索 - 深入挖掘需求',
      '解決方案設計 - 客製化方案',
      '價值呈現 - 量化方案價值',
      '風險管理 - 降低決策風險',
      '長期合作 - 建立夥伴關係'
    ],
    keywords: ['顧問', '信任', '探索', '客製', '量化', '風險', '夥伴'],
    industry: ['專業服務', '企業解決方案', '長期合約', '高價值產品', '戰略合作']
  }
];

// 自動識別話術模板
export function identifyTemplate(content: string): { template: SalesTemplate; confidence: number } {
  let bestMatch: SalesTemplate = SALES_TEMPLATES[0];
  let bestScore = 0;
  
  for (const template of SALES_TEMPLATES) {
    let score = 0;
    
    // 關鍵詞匹配
    const keywordMatches = template.keywords.filter(keyword => 
      content.toLowerCase().includes(keyword.toLowerCase())
    ).length;
    score += (keywordMatches / template.keywords.length) * 60;
    
    // 階段關鍵詞匹配
    const stageMatches = template.stages.filter(stage => {
      const stageKeywords = stage.toLowerCase().split(/[- ]/);
      return stageKeywords.some(kw => content.toLowerCase().includes(kw));
    }).length;
    score += (stageMatches / template.stages.length) * 40;
    
    if (score > bestScore) {
      bestScore = score;
      bestMatch = template;
    }
  }
  
  return {
    template: bestMatch,
    confidence: Math.min(100, Math.round(bestScore))
  };
}

// 分析銷售話術
export async function analyzeSalesScript(
  content: string, 
  templateId?: string,
  context?: string
): Promise<SalesAnalysisResult> {
  try {
    // 自動識別或使用指定模板
    const { template, confidence } = templateId 
      ? { template: SALES_TEMPLATES.find(t => t.id === templateId)!, confidence: 100 }
      : identifyTemplate(content);
    
    if (!template) {
      return {
        success: false,
        templateUsed: 'unknown',
        templateMatch: 0,
        analysis: {
          strengths: [],
          weaknesses: [],
          customerReactions: [],
          recommendations: []
        },
        report: '',
        error: '無法識別話術模板'
      };
    }
    
    // 檢索相關知識
    let ragContext = '';
    try {
      const ragResult = await searchVectorStore(content, 3);
      if (ragResult.success && ragResult.results && ragResult.results.length > 0) {
        ragContext = `\n\n【相關參考資料】\n${ragResult.results.map(r => r.document.content).join('\n\n')}`;
      }
    } catch (error) {
      console.log('RAG 檢索暫時無可用資料');
    }
    
    // 生成分析提示詞
    const analysisPrompt = `你是專業的銷售培訓師，請分析以下銷售話術。

【話術模板】：${template.name}
模板描述：${template.description}
標準流程：${template.stages.join(' → ')}

【待分析的話術】：
${content}

【分析背景】：
${context || '一般銷售場景'}

${ragContext}

請提供以下格式的專業分析：

## 📊 銷售話術分析報告

### ✅ 話術優點分析
（分析此話術運用了哪些有效的銷售技巧）

### ⚠️ 需要改進之處
（指出話術中的不足和可優化的地方）

### 💭 客戶可能的反應推演
（預測客戶聽到這些話術後的可能反應）

### 📈 改進建議
（提供3-5個具體的改進方案）

### 🎯 整體評估
**模板匹配度：** ${confidence}%
**建議評分：** [X]/10 分
[詳細評分理由]

請提供專業、實用、可執行的分析建議。`;

    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: '你是專業的銷售培訓師，擅長分析各種銷售話術並提供改進建議。'
        },
        {
          role: 'user',
          content: analysisPrompt
        }
      ],
      temperature: 0.3,
      max_tokens: 2000
    });
    
    const report = response.choices[0]?.message?.content || '分析報告生成失敗';
    
    // 提取結構化分析結果
    const analysis = extractAnalysisComponents(report);
    
    return {
      success: true,
      templateUsed: template.name,
      templateMatch: confidence,
      analysis,
      report
    };
    
  } catch (error) {
    console.error('銷售話術分析失敗:', error);
    return {
      success: false,
      templateUsed: 'unknown',
      templateMatch: 0,
      analysis: {
        strengths: ['話術分析過程中發生錯誤'],
        weaknesses: ['無法完成自動分析'],
        customerReactions: ['系統暫時無法預測客戶反應'],
        recommendations: ['請稍後重試或手動分析']
      },
      report: `分析過程中發生錯誤：${error instanceof Error ? error.message : '未知錯誤'}`,
      error: error instanceof Error ? error.message : '分析過程中發生錯誤'
    };
  }
}

// 從分析報告中提取結構化資訊
function extractAnalysisComponents(report: string): {
  strengths: string[];
  weaknesses: string[];
  customerReactions: string[];
  recommendations: string[];
} {
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const customerReactions: string[] = [];
  const recommendations: string[] = [];
  
  // 簡單的正則表達式提取（可以改進）
  const strengthMatches = report.match(/✅[^⚠️💭📈🎯]*/g);
  if (strengthMatches) {
    strengths.push(...strengthMatches.map(m => m.replace(/✅|[#*]/g, '').trim()));
  }
  
  const weaknessMatches = report.match(/⚠️[^✅💭📈🎯]*/g);
  if (weaknessMatches) {
    weaknesses.push(...weaknessMatches.map(m => m.replace(/⚠️|[#*]/g, '').trim()));
  }
  
  const reactionMatches = report.match(/💭[^✅⚠️📈🎯]*/g);
  if (reactionMatches) {
    customerReactions.push(...reactionMatches.map(m => m.replace(/💭|[#*]/g, '').trim()));
  }
  
  const recommendationMatches = report.match(/📈[^✅⚠️💭🎯]*/g);
  if (recommendationMatches) {
    recommendations.push(...recommendationMatches.map(m => m.replace(/📈|[#*]/g, '').trim()));
  }
  
  return {
    strengths: strengths.length > 0 ? strengths : ['話術整體結構合理'],
    weaknesses: weaknesses.length > 0 ? weaknesses : ['暫未發現明顯不足'],
    customerReactions: customerReactions.length > 0 ? customerReactions : ['客戶反應需要實際測試'],
    recommendations: recommendations.length > 0 ? recommendations : ['建議實際應用後收集反饋']
  };
}

// 批量分析多個話術
export async function analyzeBatchScripts(
  scripts: Array<{content: string; context?: string; templateId?: string}>
): Promise<SalesAnalysisResult[]> {
  const results: SalesAnalysisResult[] = [];
  
  for (const script of scripts) {
    const result = await analyzeSalesScript(script.content, script.templateId, script.context);
    results.push(result);
    
    // 避免 API 頻率限制
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  return results;
}

// 獲取所有可用模板
export function getAvailableTemplates(): SalesTemplate[] {
  return [...SALES_TEMPLATES];
}

// 根據行業推薦模板
export function recommendTemplatesByIndustry(industry: string): SalesTemplate[] {
  return SALES_TEMPLATES.filter(template => 
    template.industry.some(ind => 
      ind.toLowerCase().includes(industry.toLowerCase()) ||
      industry.toLowerCase().includes(ind.toLowerCase())
    )
  );
}
