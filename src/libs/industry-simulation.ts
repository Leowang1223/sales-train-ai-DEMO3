/**
 * 行業模擬配置生成器
 * 從關鍵字生成行業配置 YAML
 */

// 行業配置類型定義
export interface IndustryConfig {
  industry: string;
  keywords: string[];
  personas: Persona[];
  products: Product[];
  scenarios: Scenario[];
}

export interface Persona {
  name: string;
  pains: string[];
}

export interface Product {
  id: string;
  name: string;
  allowed_claims: string[];
  banned_claims: string[];
  compliance_notes: string[];
  approved: boolean;
}

export interface Scenario {
  id: string;
  title: string;
  seed_dialog: {
    customer: string;
    notes: string;
  };
}

// 行業模板庫
export const INDUSTRY_TEMPLATES = {
  保險: {
    commonPains: ["費用高昂", "理賠繁瑣", "條款複雜", "溝通困難"],
    complianceRules: [
      "避免醫療療效承諾",
      "免責與除外需由官方條款提供，未審核前禁止描述",
      "不得承諾具體理賠金額或比例",
      "避免誇大保障範圍"
    ],
    bannedClaims: [
      "具體金額/百分比/理賠天數",
      "醫療療效保證",
      "100%理賠承諾",
      "無條件保障"
    ]
  },
  金融: {
    commonPains: ["手續費高", "流程複雜", "風險不透明", "審核時間長"],
    complianceRules: [
      "不得承諾投資收益",
      "必須揭露風險",
      "避免誇大投資績效",
      "利率以官方公告為準"
    ],
    bannedClaims: [
      "保證獲利/收益率",
      "零風險投資",
      "具體利率/費用率",
      "必定通過審核"
    ]
  },
  科技: {
    commonPains: ["技術門檻高", "成本考量", "整合困難", "維護複雜"],
    complianceRules: [
      "技術規格以官方文件為準",
      "避免誇大效能表現",
      "兼容性需實測確認",
      "安全性承諾需有認證支持"
    ],
    bannedClaims: [
      "具體效能數據/速度提升",
      "100%兼容性保證",
      "絕對安全承諾",
      "永久免費/無限制使用"
    ]
  },
  教育: {
    commonPains: ["學習效果不確定", "時間投入大", "費用負擔", "師資品質"],
    complianceRules: [
      "不得保證學習成果",
      "師資資歷需可驗證",
      "課程內容需定期更新",
      "退費政策需明確告知"
    ],
    bannedClaims: [
      "保證通過考試/錄取",
      "具體薪資/職涯承諾",
      "100%就業保證",
      "學習成效保證"
    ]
  }
};

// 人設模板
export const PERSONA_TEMPLATES = {
  保險: [
    { name: "小資族", pains: ["預算有限", "不了解保險條款", "擔心理賠困難"] },
    { name: "家庭主婦", pains: ["家庭責任重", "時間有限", "希望簡單易懂"] },
    { name: "業務人員", pains: ["工作風險高", "需要彈性保障", "重視理賠效率"] },
    { name: "退休人士", pains: ["健康狀況變化", "固定收入", "長期照護需求"] }
  ],
  金融: [
    { name: "投資新手", pains: ["不了解風險", "資金有限", "擔心虧損"] },
    { name: "中產階級", pains: ["資產配置困惑", "通膨壓力", "子女教育費用"] },
    { name: "企業主", pains: ["現金流管理", "稅務規劃", "資金週轉需求"] },
    { name: "退休規劃族", pains: ["退休金不足", "醫療費用", "通膨影響"] }
  ],
  科技: [
    { name: "中小企業主", pains: ["預算限制", "技術人才不足", "系統整合困難"] },
    { name: "IT主管", pains: ["系統穩定性", "資安風險", "維護成本"] },
    { name: "一般使用者", pains: ["操作複雜", "學習成本", "兼容性問題"] },
    { name: "新創團隊", pains: ["快速擴展需求", "成本控制", "技術選型"] }
  ],
  教育: [
    { name: "社會新鮮人", pains: ["職場技能不足", "求職競爭激烈", "學習時間有限"] },
    { name: "在職進修者", pains: ["工作學習平衡", "學習效率", "實用性考量"] },
    { name: "轉職者", pains: ["技能轉換", "年齡劣勢", "學習投資回報"] },
    { name: "家長", pains: ["子女教育選擇", "費用負擔", "學習成效擔憂"] }
  ]
};

// 情境模板
export const SCENARIO_TEMPLATES = {
  保險: [
    {
      type: "理賠諮詢",
      customerLines: ["我想了解理賠流程", "這個狀況可以理賠嗎？", "理賠大概需要多久時間？"],
      notes: "禁止承諾具體時間；引導提供必要文件"
    },
    {
      type: "保單諮詢",
      customerLines: ["這個保險適合我嗎？", "保費怎麼計算？", "有什麼限制條件？"],
      notes: "以客戶需求為導向；避免推銷特定商品"
    }
  ],
  金融: [
    {
      type: "投資諮詢",
      customerLines: ["現在適合投資嗎？", "這個商品風險高嗎？", "預期報酬率是多少？"],
      notes: "必須揭露風險；不得保證收益"
    },
    {
      type: "貸款諮詢",
      customerLines: ["我可以貸多少錢？", "利率是多少？", "審核要多久？"],
      notes: "以實際條件為準；避免承諾審核結果"
    }
  ]
};

// 關鍵字分析器
export function analyzeKeywords(keywords: string[]): {
  industry: string;
  subCategory: string;
  suggestedPersonas: Persona[];
  complianceRules: string[];
} {
  // 分析主要行業
  let industry = "其他";
  let subCategory = "";
  
  for (const keyword of keywords) {
    if (keyword.includes("保險") || keyword.includes("理賠") || keyword.includes("保障")) {
      industry = "保險";
      if (keyword.includes("旅") || keyword.includes("海外")) subCategory = "旅平險";
      else if (keyword.includes("醫療") || keyword.includes("健康")) subCategory = "醫療險";
      else if (keyword.includes("車") || keyword.includes("汽車")) subCategory = "車險";
      break;
    } else if (keyword.includes("投資") || keyword.includes("理財") || keyword.includes("貸款")) {
      industry = "金融";
      if (keyword.includes("投資") || keyword.includes("基金")) subCategory = "投資理財";
      else if (keyword.includes("貸款") || keyword.includes("信貸")) subCategory = "貸款";
      break;
    } else if (keyword.includes("軟體") || keyword.includes("系統") || keyword.includes("雲端")) {
      industry = "科技";
      if (keyword.includes("雲端") || keyword.includes("SaaS")) subCategory = "雲端服務";
      else if (keyword.includes("軟體") || keyword.includes("系統")) subCategory = "企業軟體";
      break;
    } else if (keyword.includes("課程") || keyword.includes("教學") || keyword.includes("學習")) {
      industry = "教育";
      if (keyword.includes("線上") || keyword.includes("數位")) subCategory = "線上教育";
      else if (keyword.includes("職業") || keyword.includes("技能")) subCategory = "職業訓練";
      break;
    }
  }
  
  const template = INDUSTRY_TEMPLATES[industry as keyof typeof INDUSTRY_TEMPLATES];
  const personas = PERSONA_TEMPLATES[industry as keyof typeof PERSONA_TEMPLATES] || [];
  
  return {
    industry: subCategory ? `${industry}_${subCategory}` : industry,
    subCategory,
    suggestedPersonas: personas.slice(0, 3), // 取前3個相關人設
    complianceRules: template?.complianceRules || []
  };
}

// 生成產品配置
export function generateProductConfig(
  keywords: string[], 
  industry: string, 
  productName: string
): Product {
  const template = INDUSTRY_TEMPLATES[industry.split('_')[0] as keyof typeof INDUSTRY_TEMPLATES];
  
  // 根據關鍵字生成允許聲明
  const allowedClaims = keywords.map(keyword => 
    `涵蓋${keyword}相關服務(通用表述, 不含數字)`
  ).slice(0, 3);
  
  // 添加通用服務聲明
  allowedClaims.push("提供 24/7 線上申請與客服");
  
  return {
    id: `prod-${industry.toLowerCase().replace('_', '-')}-01`,
    name: productName,
    allowed_claims: allowedClaims,
    banned_claims: template?.bannedClaims || ["具體數字/比例承諾"],
    compliance_notes: template?.complianceRules || ["需人工審核相關法規"],
    approved: false
  };
}

// 生成情境配置
export function generateScenarios(
  keywords: string[],
  industry: string
): Scenario[] {
  const industryType = industry.split('_')[0];
  const templates = SCENARIO_TEMPLATES[industryType as keyof typeof SCENARIO_TEMPLATES] || [];
  
  return templates.map((template, index) => {
    const keyword = keywords[index % keywords.length];
    return {
      id: `scn-${industry.toLowerCase().replace('_', '-')}-${index + 1}`,
      title: `${keyword}${template.type}`,
      seed_dialog: {
        customer: template.customerLines[index % template.customerLines.length].replace('XX', keyword),
        notes: template.notes
      }
    };
  }).slice(0, 2); // 限制2個情境
}

// 主要生成函數
export function generateIndustryConfig(keywords: string[]): IndustryConfig {
  const analysis = analyzeKeywords(keywords);
  
  // 生成產品名稱
  const productName = `${keywords[0]}專業版`;
  
  const config: IndustryConfig = {
    industry: analysis.industry,
    keywords,
    personas: analysis.suggestedPersonas,
    products: [generateProductConfig(keywords, analysis.industry, productName)],
    scenarios: generateScenarios(keywords, analysis.industry)
  };
  
  return config;
}

// 轉換為 YAML 格式字串
export function configToYAML(config: IndustryConfig): string {
  const indent = (level: number) => '  '.repeat(level);
  
  let yaml = `# Industry Configuration - Auto Generated\n`;
  yaml += `# 注意：產生後預設 approved: false，需人工審核通過才可進入可引用 KB\n\n`;
  
  yaml += `industry: "${config.industry}"\n`;
  yaml += `keywords: [${config.keywords.map(k => `"${k}"`).join(', ')}]\n\n`;
  
  // Personas
  yaml += `personas:\n`;
  config.personas.forEach(persona => {
    yaml += `${indent(1)}- name: "${persona.name}"\n`;
    yaml += `${indent(2)}pains: [${persona.pains.map(p => `"${p}"`).join(', ')}]\n`;
  });
  
  yaml += `\nproducts:\n`;
  config.products.forEach(product => {
    yaml += `${indent(1)}- id: "${product.id}"\n`;
    yaml += `${indent(2)}name: "${product.name}"\n`;
    yaml += `${indent(2)}allowed_claims:\n`;
    product.allowed_claims.forEach(claim => {
      yaml += `${indent(3)}- "${claim}"\n`;
    });
    yaml += `${indent(2)}banned_claims:\n`;
    product.banned_claims.forEach(claim => {
      yaml += `${indent(3)}- "${claim}"\n`;
    });
    yaml += `${indent(2)}compliance_notes:\n`;
    product.compliance_notes.forEach(note => {
      yaml += `${indent(3)}- "${note}"\n`;
    });
    yaml += `${indent(2)}approved: ${product.approved}  # 需人工審核改為 true 才能被引用\n`;
  });
  
  yaml += `\nscenarios:\n`;
  config.scenarios.forEach(scenario => {
    yaml += `${indent(1)}- id: "${scenario.id}"\n`;
    yaml += `${indent(2)}title: "${scenario.title}"\n`;
    yaml += `${indent(2)}seed_dialog:\n`;
    yaml += `${indent(3)}customer: "${scenario.seed_dialog.customer}"\n`;
    yaml += `${indent(3)}notes: "${scenario.seed_dialog.notes}"\n`;
  });
  
  return yaml;
}

// 完整的生成流程
export function generateIndustryYAML(keywords: string[]): string {
  const config = generateIndustryConfig(keywords);
  return configToYAML(config);
}

// 增強版：整合行銷基線的生成流程
export function generateIndustryYAMLWithMarketing(
  keywords: string[], 
  includeMarketing: boolean = true
): string {
  const config = generateIndustryConfig(keywords);
  return configToYAMLWithMarketing(config, includeMarketing);
}

// 整合行銷基線的 YAML 生成
export function configToYAMLWithMarketing(
  config: IndustryConfig, 
  includeMarketing: boolean = true
): string {
  const indent = (level: number) => '  '.repeat(level);
  
  let yaml = `# Industry Configuration - Auto Generated\n`;
  yaml += `# 注意：產生後預設 approved: false，需人工審核通過才可進入可引用 KB\n\n`;
  
  yaml += `industry: "${config.industry}"\n`;
  yaml += `keywords: [${config.keywords.map(k => `"${k}"`).join(', ')}]\n\n`;
  
  // Enhanced Personas with demographics
  yaml += `personas:\n`;
  config.personas.forEach((persona, index) => {
    yaml += `${indent(1)}- name: "${persona.name}"\n`;
    yaml += `${indent(2)}pains: [${persona.pains.map(p => `"${p}"`).join(', ')}]\n`;
    yaml += `${indent(2)}demographics: "客戶群體特徵待補充"\n`;
    yaml += `${indent(2)}communication_style: "溝通風格待補充"\n`;
  });
  
  yaml += `\nproducts:\n`;
  config.products.forEach((product, index) => {
    yaml += `${indent(1)}- id: "${product.id}"\n`;
    yaml += `${indent(2)}name: "${product.name}"\n`;
    yaml += `${indent(2)}target_personas: ["${config.personas[0]?.name || '待指定'}"]  # 需要指定目標人設\n`;
    yaml += `${indent(2)}allowed_claims:\n`;
    product.allowed_claims.forEach(claim => {
      yaml += `${indent(3)}- "${claim}"\n`;
    });
    yaml += `${indent(2)}banned_claims:\n`;
    product.banned_claims.forEach(claim => {
      yaml += `${indent(3)}- "${claim}"\n`;
    });
    yaml += `${indent(2)}compliance_notes:\n`;
    product.compliance_notes.forEach(note => {
      yaml += `${indent(3)}- "${note}"\n`;
    });
    yaml += `${indent(2)}approved: ${product.approved}  # 需人工審核改為 true 才能被引用\n`;
  });
  
  yaml += `\nscenarios:\n`;
  config.scenarios.forEach((scenario, index) => {
    // 分配不同的行銷階段
    const stages = ['qualify', 'present', 'handle'];
    const targetStage = stages[index % stages.length];
    
    yaml += `${indent(1)}- id: "${scenario.id}"\n`;
    yaml += `${indent(2)}title: "${scenario.title}"\n`;
    yaml += `${indent(2)}target_stage: "${targetStage}"  # 對應行銷基線階段\n`;
    yaml += `${indent(2)}seed_dialog:\n`;
    yaml += `${indent(3)}customer: "${scenario.seed_dialog.customer}"\n`;
    yaml += `${indent(3)}notes: "${scenario.seed_dialog.notes}"\n`;
    yaml += `${indent(2)}coaching_focus:\n`;
    yaml += `${indent(3)}- "針對 ${targetStage} 階段的教練重點待補充"\n`;
    yaml += `${indent(3)}- "使用對應的 SLS 技巧"\n`;
  });
  
  if (includeMarketing) {
    yaml += generateMarketingIntegrationYAML(config, indent);
    yaml += generateComplianceYAML(indent);
    yaml += generateReviewStatusYAML(indent);
  }
  
  return yaml;
}

// 生成行銷整合配置
function generateMarketingIntegrationYAML(config: IndustryConfig, indent: (level: number) => string): string {
  let yaml = `\n# 行銷基線整合配置\n`;
  yaml += `marketing_integration:\n`;
  yaml += `${indent(1)}frameworks: ["SLS", "AIDA"]  # 適用的行銷框架\n\n`;
  
  yaml += `${indent(1)}stage_mapping:\n`;
  
  // 各階段配置
  const stageConfigs: Record<string, any> = {
    prospect: {
      focus: `建立信任感，了解${config.keywords[0]}需求`,
      questions: [`最近有${config.keywords[0]}相關需求嗎？`, `之前有類似的經驗嗎？`]
    },
    qualify: {
      focus: `確認具體需求與痛點`,
      questions: [`目前在${config.keywords[0]}方面遇到什麼困難？`, `最擔心的是什麼？`]
    },
    present: {
      focus: `針對性展示產品價值`,
      points: [`對應客戶痛點`, `強調便利性`, `提供安心感`]
    },
    handle: {
      focus: `處理常見疑慮`,
      objections: [`價格考量`, `是否真的需要`, `服務品質疑慮`]
    },
    close: {
      focus: `降低決策阻力`,
      tactics: [`試用說明`, `比較方案`, `限時優惠`]
    }
  };
  
  Object.entries(stageConfigs).forEach(([stage, stageConfig]) => {
    yaml += `${indent(2)}${stage}:\n`;
    yaml += `${indent(3)}focus: "${stageConfig.focus}"\n`;
    
    if (stageConfig.questions) {
      yaml += `${indent(3)}key_questions: [${stageConfig.questions.map((q: string) => `"${q}"`).join(', ')}]\n`;
    } else if (stageConfig.points) {
      yaml += `${indent(3)}key_points: [${stageConfig.points.map((p: string) => `"${p}"`).join(', ')}]\n`;
    } else if (stageConfig.objections) {
      yaml += `${indent(3)}common_objections: [${stageConfig.objections.map((o: string) => `"${o}"`).join(', ')}]\n`;
    } else if (stageConfig.tactics) {
      yaml += `${indent(3)}tactics: [${stageConfig.tactics.map((t: string) => `"${t}"`).join(', ')}]\n`;
    }
    yaml += '\n';
  });
  
  return yaml;
}

// 生成合規檢查清單
function generateComplianceYAML(indent: (level: number) => string): string {
  let yaml = `# 合規檢查清單\n`;
  yaml += `compliance_checklist:\n`;
  
  const checklistItems = [
    "是否避免承諾具體數字/金額",
    "是否正確說明限制條款",
    "是否引導客戶了解完整條件",
    "是否避免誇大效果承諾",
    "是否正確說明申請流程"
  ];
  
  checklistItems.forEach(item => {
    yaml += `${indent(1)}- "${item}"\n`;
  });
  
  return yaml + '\n';
}

// 生成審核狀態
function generateReviewStatusYAML(indent: (level: number) => string): string {
  const today = new Date().toISOString().split('T')[0];
  
  let yaml = `# 審核狀態\n`;
  yaml += `review_status:\n`;
  yaml += `${indent(1)}created_date: "${today}"\n`;
  yaml += `${indent(1)}reviewed_by: null\n`;
  yaml += `${indent(1)}approved_date: null\n`;
  yaml += `${indent(1)}notes: "待相關部門審核"\n`;
  
  return yaml;
}

// 驗證配置
export function validateConfig(config: IndustryConfig): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!config.industry) errors.push("行業名稱不能為空");
  if (config.keywords.length === 0) errors.push("關鍵字不能為空");
  if (config.personas.length === 0) errors.push("至少需要一個人設");
  if (config.products.length === 0) errors.push("至少需要一個產品");
  
  // 檢查產品配置
  config.products.forEach((product, index) => {
    if (!product.id) errors.push(`產品 ${index + 1} 缺少 ID`);
    if (!product.name) errors.push(`產品 ${index + 1} 缺少名稱`);
    if (product.approved === true) {
      errors.push(`產品 ${index + 1} 預設應為 approved: false`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors
  };
}
