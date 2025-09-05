/**
 * 行業模擬與行銷基線整合 API
 * 提供完整的教學與模擬配置服務
 */

import { 
  generateIndustryYAMLWithMarketing,
  generateIndustryConfig,
  validateConfig,
  IndustryConfig 
} from './industry-simulation';

import {
  createTeachingModule,
  generateStageGuidance,
  getSLSStagesFromSalesStage,
  SLSDetailedStage
} from './marketing-baseline';

import { SalesStage } from './sales-stages';

// 整合配置類型
export interface IntegratedTrainingConfig {
  industryConfig: IndustryConfig;
  marketingGuidance: {
    [stage in SalesStage]: {
      slsStages: SLSDetailedStage[];
      guidance: ReturnType<typeof createTeachingModule>;
      scenarios: Array<{
        id: string;
        title: string;
        stageGuidance: string;
      }>;
    };
  };
  yaml: string;
  validation: {
    valid: boolean;
    errors: string[];
  };
}

// 主要整合函數
export function generateIntegratedTrainingConfig(keywords: string[]): IntegratedTrainingConfig {
  // 1. 生成基礎行業配置
  const industryConfig = generateIndustryConfig(keywords);
  
  // 2. 驗證配置
  const validation = validateConfig(industryConfig);
  
  // 3. 生成 YAML
  const yaml = generateIndustryYAMLWithMarketing(keywords, true);
  
  // 4. 為每個銷售階段生成行銷指導
  const salesStages: SalesStage[] = ['prospect', 'qualify', 'present', 'handle', 'close', 'follow_up'];
  const marketingGuidance = {} as IntegratedTrainingConfig['marketingGuidance'];
  
  salesStages.forEach(stage => {
    const slsStages = getSLSStagesFromSalesStage(stage);
    const guidance = createTeachingModule(stage, 'SLS');
    
    // 找到對應的情境
    const relevantScenarios = industryConfig.scenarios.filter(scenario => 
      scenario.id.includes(stage) || Math.random() > 0.5 // 隨機分配或根據 ID 匹配
    );
    
    const scenarios = relevantScenarios.map(scenario => ({
      id: scenario.id,
      title: scenario.title,
      stageGuidance: slsStages.length > 0 
        ? generateStageGuidance(slsStages[0], 'SLS')
        : `${stage} 階段指導待補充`
    }));
    
    marketingGuidance[stage] = {
      slsStages,
      guidance,
      scenarios
    };
  });
  
  return {
    industryConfig,
    marketingGuidance,
    yaml,
    validation
  };
}

// 根據特定場景生成訓練指導
export function generateScenarioTraining(
  keywords: string[],
  targetStage: SalesStage,
  customerMessage: string
): {
  industryContext: string;
  stageGuidance: string;
  suggestedResponse: string;
  coachingPoints: string[];
  complianceReminders: string[];
} {
  const config = generateIndustryConfig(keywords);
  const slsStages = getSLSStagesFromSalesStage(targetStage);
  const mainSlsStage = slsStages[0] || 'Opening';
  
  const stageGuidance = generateStageGuidance(mainSlsStage, 'SLS');
  
  // 根據行業生成建議回應
  const industryType = config.industry.split('_')[0];
  const suggestedResponse = generateSuggestedResponse(
    customerMessage,
    targetStage,
    industryType,
    config.keywords
  );
  
  // 教練要點
  const coachingPoints = generateCoachingPoints(targetStage, mainSlsStage);
  
  // 合規提醒
  const complianceReminders = config.products[0]?.compliance_notes || [
    "避免承諾具體數字",
    "以官方資料為準",
    "引導客戶了解完整條件"
  ];
  
  return {
    industryContext: `行業：${config.industry}，關鍵字：${config.keywords.join(', ')}`,
    stageGuidance,
    suggestedResponse,
    coachingPoints,
    complianceReminders
  };
}

// 生成建議回應
function generateSuggestedResponse(
  customerMessage: string,
  stage: SalesStage,
  industryType: string,
  keywords: string[]
): string {
  const responses = {
    prospect: `感謝您對${keywords[0]}的關注。我想先了解一下您目前的需求，這樣能為您提供更適合的建議。請問...`,
    qualify: `我理解您對${keywords[0]}的考量。為了給您最適合的方案，想確認一下：[具體探索問題]`,
    present: `基於您剛才提到的需求，我們的${keywords[0]}服務能夠...[對應價值點]`,
    handle: `我理解您的考量。其實很多客戶一開始也有類似的疑慮，讓我說明一下...[引用相關資料]`,
    close: `看起來這個方案符合您的需求。接下來我建議我們可以...[明確下一步]`,
    follow_up: `感謝您的時間。我會整理今天討論的重點給您，同時...`
  };
  
  return responses[stage] || "根據客戶訊息調整回應內容";
}

// 生成教練要點
function generateCoachingPoints(stage: SalesStage, slsStage: SLSDetailedStage): string[] {
  const basePoints = {
    prospect: ["建立融洽關係", "了解基本需求", "取得進一步對話同意"],
    qualify: ["深入探索痛點", "確認決策資格", "追問影響層面"],
    present: ["映射需求到價值", "使用 FAB 技巧", "提供相關證據"],
    handle: ["同理客戶疑慮", "澄清真正異議", "引用資料回應"],
    close: ["提出明確下一步", "降低決策風險", "確認時間安排"],
    follow_up: ["總結重點共識", "確認後續行動", "維持聯繫管道"]
  };
  
  const slsSpecific = {
    Opening: ["30秒內完成自我介紹", "設定對話議程"],
    Rapport: ["找到共同點", "降低防備心"],
    NeedsDiscovery: ["開放式提問", "追問3層為什麼"],
    ValueBuild: ["FAB對應痛點", "Three Tens信心建立"],
    Objection: ["Feel-Felt-Found技巧", "RTBQ保持主導"],
    Close: ["二選一選項", "試探性成交"],
    FollowUp: ["會後總結", "下次預約"]
  };
  
  return [
    ...(basePoints[stage] || []),
    ...(slsSpecific[slsStage] || [])
  ];
}

// 批量生成多個行業配置
export function generateMultipleIndustries(industryKeywords: Record<string, string[]>): Record<string, string> {
  const results: Record<string, string> = {};
  
  Object.entries(industryKeywords).forEach(([industryName, keywords]) => {
    try {
      const yaml = generateIndustryYAMLWithMarketing(keywords, true);
      results[industryName] = yaml;
    } catch (error) {
      results[industryName] = `# 生成失敗: ${error}`;
    }
  });
  
  return results;
}

// 模擬對話訓練
export function simulateConversationTraining(
  keywords: string[],
  conversationHistory: Array<{ role: 'customer' | 'agent', message: string }>,
  currentStage: SalesStage
): {
  nextStageRecommendation: SalesStage;
  guidance: string;
  suggestedQuestions: string[];
  riskAlerts: string[];
} {
  const config = generateIndustryConfig(keywords);
  const currentSlsStages = getSLSStagesFromSalesStage(currentStage);
  
  // 分析對話歷史，建議下一階段
  const nextStage = analyzeConversationProgress(conversationHistory, currentStage);
  
  // 生成指導
  const guidance = currentSlsStages.length > 0 
    ? generateStageGuidance(currentSlsStages[0], 'SLS')
    : '階段指導生成中...';
  
  // 建議問題
  const suggestedQuestions = generateSuggestedQuestions(nextStage, config.keywords);
  
  // 風險提醒
  const riskAlerts = analyzeComplianceRisks(conversationHistory, config);
  
  return {
    nextStageRecommendation: nextStage,
    guidance,
    suggestedQuestions,
    riskAlerts
  };
}

// 分析對話進度
function analyzeConversationProgress(
  history: Array<{ role: 'customer' | 'agent', message: string }>,
  currentStage: SalesStage
): SalesStage {
  const stageOrder: SalesStage[] = ['prospect', 'qualify', 'present', 'handle', 'close', 'follow_up'];
  const currentIndex = stageOrder.indexOf(currentStage);
  
  // 簡單的進度分析邏輯
  const lastCustomerMessage = history.filter(h => h.role === 'customer').pop()?.message || '';
  
  if (lastCustomerMessage.includes('價格') || lastCustomerMessage.includes('貴')) {
    return 'handle';
  } else if (lastCustomerMessage.includes('考慮') || lastCustomerMessage.includes('決定')) {
    return 'close';
  } else if (currentIndex < stageOrder.length - 1) {
    return stageOrder[currentIndex + 1];
  }
  
  return currentStage;
}

// 生成建議問題
function generateSuggestedQuestions(stage: SalesStage, keywords: string[]): string[] {
  const questionTemplates = {
    prospect: [`您好，我是專門協助${keywords[0]}的顧問...`, `關於${keywords[0]}，您目前有什麼需求嗎？`],
    qualify: [`在${keywords[0]}方面，您遇到的最大挑戰是什麼？`, `如果這個問題不解決，會帶來什麼影響？`],
    present: [`基於您的需求，讓我為您介紹...`, `這個方案如何解決您剛才提到的問題？`],
    handle: [`我理解您的考量，想確認的是...`, `除了這個考慮，還有其他擔心的地方嗎？`],
    close: [`看起來這個方案適合您，我們接下來...`, `您比較傾向於哪個時間開始？`],
    follow_up: [`今天討論的重點，我會整理給您`, `下次我們可以更深入討論...`]
  };
  
  return questionTemplates[stage] || ['根據對話情況調整問題'];
}

// 分析合規風險
function analyzeComplianceRisks(
  history: Array<{ role: 'customer' | 'agent', message: string }>,
  config: IndustryConfig
): string[] {
  const agentMessages = history.filter(h => h.role === 'agent').map(h => h.message);
  const risks: string[] = [];
  
  // 檢查是否有禁止聲明
  const bannedClaims = config.products[0]?.banned_claims || [];
  
  agentMessages.forEach(message => {
    bannedClaims.forEach(banned => {
      if (message.includes('100%') || message.includes('保證') || message.includes('一定')) {
        risks.push(`可能違反合規：${banned}`);
      }
    });
    
    // 檢查數字承諾
    if (/\d+%|\d+元|\d+天/.test(message)) {
      risks.push('包含具體數字，請確認是否經過審核');
    }
  });
  
  return risks;
}
