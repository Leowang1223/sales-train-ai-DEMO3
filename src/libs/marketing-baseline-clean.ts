/**
 * 行銷基線教學框架
 * 整合 AIDA、PAS 和 SLS 方法論
 */

import { SalesStage as SystemSalesStage } from './sales-stages';

// 定義 SLS 詳細階段類型 (更詳細的內部教學階段)
export type SLSDetailedStage = 
  | 'Opening'      // 開場
  | 'Rapport'      // 建立融洽關係
  | 'NeedsDiscovery' // 需求探索
  | 'ValueBuild'   // 價值建構
  | 'Objection'    // 異議處理  
  | 'Close'        // 成交
  | 'FollowUp';    // 追蹤

// 映射 SLS 詳細階段到現有銷售階段
export const SLS_TO_SALES_STAGE_MAPPING: Record<SLSDetailedStage, SystemSalesStage> = {
  Opening: 'prospect',
  Rapport: 'prospect', 
  NeedsDiscovery: 'qualify',
  ValueBuild: 'present',
  Objection: 'handle',
  Close: 'close',
  FollowUp: 'follow_up'
};

// 反向映射：銷售階段到 SLS 詳細階段
export const SALES_STAGE_TO_SLS_MAPPING: Record<SystemSalesStage, SLSDetailedStage[]> = {
  prospect: ['Opening', 'Rapport'],
  qualify: ['NeedsDiscovery'],
  present: ['ValueBuild'],
  handle: ['Objection'],
  close: ['Close'],
  follow_up: ['FollowUp']
};

// AIDA 框架定義
export const AIDA_FRAMEWORK = {
  Awareness: {
    goals: ["建立問題意識", "引起注意"],
    tactics: ["一句話電梯簡介", "社會證據(通用)"]
  },
  Interest: {
    goals: ["釐清需求", "建立相關性"],
    tactics: ["開放式提問", "痛點清單"]
  },
  Desire: {
    goals: ["映射價值到痛點", "形塑期待"],
    tactics: ["FAB(功能-優勢-好處)", "案例簡述"]
  },
  Action: {
    goals: ["引導下一步", "降低風險"],
    tactics: ["試用/試算/預約 CTA", "風險逆轉(退款/保固-僅允許通用表述)"]
  }
};

// PAS 框架定義
export const PAS_FRAMEWORK = {
  Problem: ["鎖定核心痛點"],
  Agitate: ["放大不解決的代價(禁止編造數字)"],
  Solution: ["對應產品好處，僅使用 KB 允許的主張"]
};

// SLS (Straight Line Sales) 框架定義
export const SLS_FRAMEWORK = {
  core_principles: [
    "控制對話節奏與方向（以提問為主，非長篇輸出）",
    "直線前進：從開場到收尾，盡量減少岔題",
    "狀態管理與語氣（自信、溫暖、好奇）",
    "Three Tens：產品、公司、你（業務）三種信心同時拉高"
  ],
  stages: {
    Opening: {
      goals: ["在30秒內設定議程與取得允許", "建立專業與友善第一印象"],
      tactics: ["微同意(可以用30秒了解彼此嗎)", "時間界定", "一句話價值主張"],
      example_lines: [
        "嗨，我是{rep}，我會用 30 秒確認是否值得更深入，可以嗎？"
      ]
    },
    Rapport: {
      goals: ["降低防備", "找到小共鳴"],
      tactics: ["鏡像與標籤", "小型個人化(地區/角色/行業)"]
    },
    NeedsDiscovery: {
      goals: ["確立痛點/目標/優先序", "初步資格確認(BAN/T)"],
      tactics: ["開放式提問→追問 3 層為什麼", "問題→影響→當前解法→理想狀態"],
      example_questions: [
        "目前你是怎麼處理 {pain} 的？哪個環節最卡？",
        "如果維持現況，三個月後會帶來什麼影響？"
      ]
    },
    ValueBuild: {
      goals: ["對齊需求→對應價值", "拉高 Three Tens"],
      tactics: ["用 FAB 映射到痛點", "引用 KB 社會證據/案例(僅限允許主張)", "未核可的數字/承諾一律省略"],
      checklist: ["每個價值點都要回扣到一個已確認的痛點"]
    },
    Objection: {
      goals: ["找出真正的障礙(隔離)", "以證據回到價值(Loop)"],
      tactics: [
        "同理→澄清→隔離真正異議→引用來源回到價值→試探性收尾",
        "RTBQ：回應 + 橋接到提問，保持主導但不強壓"
      ],
      patterns: {
        "Feel-Felt-Found + RTBQ": "我理解你的感受；很多人也有類似顧慮，他們發現…（引 KB 來源）。這樣說是否貼近你的情況？若可，我們先___作為下一步？"
      }
    },
    Close: {
      goals: ["明確下一步", "降低風險(僅限 KB 允許)"],
      tactics: ["二選一下一步", "試用/試算/預約 CTA", "風險逆轉僅可用通用表述"]
    },
    FollowUp: {
      goals: ["鞏固共識", "避免失聯"],
      tactics: ["會後摘要與來源連結", "確認下次會議時間與議程"]
    }
  }
};

// 技能卡片定義
export const SKILL_CARDS = {
  FAB: {
    name: "FAB",
    template: "功能：{feature} → 優勢：{advantage} → 好處：{benefit}"
  },
  RTBQ: {
    name: "RTBQ",
    template: "回應 + 橋接到提問：{response}；想確認：{question}?"
  },
  "SLS-Loop": {
    name: "SLS-Loop",
    template: "同理→澄清→隔離→引用來源回到價值→試問閉合"
  },
  ThreeTens: {
    name: "ThreeTens",
    template: "產品可信度:{product_evidence}｜公司可信度:{company_evidence}｜業務可信度:{you_evidence}"
  }
};

// SLS 詳細階段對應到行銷階段
export const SLS_STAGE_MAPPING = {
  Opening: "Awareness",
  Rapport: "Awareness", 
  NeedsDiscovery: "Interest",
  ValueBuild: "Desire",
  Objection: "Desire",
  Close: "Action",
  FollowUp: "Action"
} as const;

// 禁止聲明規則
export const BANNED_CLAIM_RULES = [
  "禁止編造價格/到貨時間/法規/保證/數據",
  "如 KB 無對應條目，必須以提問澄清替代回答"
];

// 教練評分標準 - 使用 SLS 詳細階段
export const COACH_RUBRIC: Record<SLSDetailedStage, string[]> = {
  Opening: [
    "是否清楚自我介紹", 
    "是否說明對話目標 <= 1 句",
    "是否 30 秒內完成議程設定與取得同意"
  ],
  Rapport: [
    "是否有鏡像/標籤或小型個人化"
  ],
  NeedsDiscovery: [
    "是否用開放式問題", 
    "是否追問細節(why/impact)",
    "是否追問 ≥2 次為什麼", 
    "是否覆蓋基本資格（如決策者/時程）"
  ],
  ValueBuild: [
    "是否使用 FAB", 
    "是否引用來源段落",
    "是否每個主張皆有 KB 來源", 
    "是否回扣到已確認痛點"
  ],
  Objection: [
    "是否先同理再回應(RTBQ)", 
    "是否以證據澄清",
    "是否完成隔離再作答", 
    "是否使用 RTBQ 保持對話主導"
  ],
  Close: [
    "是否提出明確下一步(日期/形式)",
    "是否提出明確下一步與時間"
  ],
  FollowUp: []
};

// 教學框架獲取函數
export function getFrameworkGuidance(stage: SLSDetailedStage, framework: 'AIDA' | 'PAS' | 'SLS' = 'SLS') {
  const marketingStage = SLS_STAGE_MAPPING[stage];
  
  switch (framework) {
    case 'AIDA':
      return AIDA_FRAMEWORK[marketingStage as keyof typeof AIDA_FRAMEWORK];
    case 'PAS':
      return PAS_FRAMEWORK;
    case 'SLS':
      return SLS_FRAMEWORK.stages[stage];
    default:
      return SLS_FRAMEWORK.stages[stage];
  }
}

// 技能卡片獲取函數
export function getSkillCard(skillName: keyof typeof SKILL_CARDS) {
  return SKILL_CARDS[skillName];
}

// 教練評分獲取函數
export function getCoachRubric(stage: SLSDetailedStage) {
  return COACH_RUBRIC[stage] || [];
}

// 從系統銷售階段獲取對應的 SLS 詳細階段
export function getSLSStagesFromSalesStage(salesStage: SystemSalesStage): SLSDetailedStage[] {
  return SALES_STAGE_TO_SLS_MAPPING[salesStage] || [];
}

// 生成階段指導提示
export function generateStageGuidance(stage: SLSDetailedStage, framework: 'AIDA' | 'PAS' | 'SLS' = 'SLS'): string {
  const guidance = getFrameworkGuidance(stage, framework);
  const rubric = getCoachRubric(stage);
  
  let prompt = `## ${stage} 階段指導 (${framework} 框架)\n\n`;
  
  if (framework === 'SLS' && guidance) {
    const slsGuidance = guidance as any; // 簡化類型處理
    prompt += `**目標：**\n${slsGuidance.goals?.map((g: string) => `- ${g}`).join('\n') || ''}\n\n`;
    prompt += `**策略：**\n${slsGuidance.tactics?.map((t: string) => `- ${t}`).join('\n') || ''}\n\n`;
    
    if (slsGuidance.example_lines && slsGuidance.example_lines.length > 0) {
      prompt += `**示例話術：**\n${slsGuidance.example_lines.map((l: string) => `- ${l}`).join('\n')}\n\n`;
    }
    
    if (slsGuidance.example_questions && slsGuidance.example_questions.length > 0) {
      prompt += `**示例問題：**\n${slsGuidance.example_questions.map((q: string) => `- ${q}`).join('\n')}\n\n`;
    }

    if (slsGuidance.checklist && slsGuidance.checklist.length > 0) {
      prompt += `**檢查清單：**\n${slsGuidance.checklist.map((c: string) => `- ${c}`).join('\n')}\n\n`;
    }

    if (slsGuidance.patterns) {
      prompt += `**模式：**\n`;
      Object.entries(slsGuidance.patterns).forEach(([name, template]) => {
        prompt += `- **${name}：** ${template}\n`;
      });
      prompt += '\n';
    }
  }
  
  if (rubric.length > 0) {
    prompt += `**評分標準：**\n${rubric.map((r: string) => `- ${r}`).join('\n')}\n\n`;
  }
  
  prompt += `**禁止事項：**\n${BANNED_CLAIM_RULES.map((r: string) => `- ${r}`).join('\n')}\n`;
  
  return prompt;
}

// 創建教學模式函數 - 根據當前銷售階段生成詳細教學指導
export function createTeachingModule(salesStage: SystemSalesStage, framework: 'AIDA' | 'PAS' | 'SLS' = 'SLS') {
  const slsStages = getSLSStagesFromSalesStage(salesStage);
  
  return {
    salesStage,
    slsStages,
    guidance: slsStages.map(stage => ({
      stage,
      content: generateStageGuidance(stage, framework),
      skillCards: Object.values(SKILL_CARDS),
      rubric: getCoachRubric(stage)
    })),
    coreGuidelines: framework === 'SLS' ? SLS_FRAMEWORK.core_principles : [],
    bannedRules: BANNED_CLAIM_RULES
  };
}
