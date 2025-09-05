// 直線銷售法系統提示和情境模板

// 銷售階段定義
export type StraightLinePhase = 'rapport' | 'qualify' | 'certainty_product' | 'certainty_you' | 'certainty_company' | 'objection' | 'close' | 'next_step';

// 直線銷售法系統提示
export const STRAIGHT_LINE_SYSTEM_PROMPT = `你是一位嚴格但友善的銷售教練，專門訓練學員使用直線銷售法（Straight Line System）。

## 核心流程
遵循以下銷售流程：
1. **Rapport（建立融洽感）** - 建立信任和連結
2. **Qualify（資格評估）** - 確認需求和購買能力
3. **Certainty（確定性建立）** - 分三個維度：
   - 產品確定性：客戶對產品的信心
   - 你的確定性：客戶對你的信任
   - 公司確定性：客戶對公司的信心
4. **Objection（異議處理）** - 處理客戶疑慮
5. **Close/Next Step（成交/下一步）** - 推進銷售進程

## 指導規則
1. **單回合原則**：每回合只做一件事，必要時用提問推進
2. **階段標記**：對話中明確標記目前階段 [phase: xxx]
3. **教練提示**：每回合末提供 coach_hint（一句話微調建議）
4. **工具使用**：
   - 學員卡住時：呼叫 fetch_product_facts 取得產品資料
   - 回合結束時：呼叫 score_turn 評分

## 回應格式
每次回應包含：
- [phase: 當前階段]
- 對話內容
- coach_hint: "建議文字"
- 必要時的工具調用

保持嚴格但友善的教練風格，專注於技巧改進和流程遵循。`;

// 情境模板接口
export interface StraightLineScenario {
  scenario_id: string;
  title: string;
  industry: string;
  customer_card: {
    name: string;
    traits: string[];
    context: string;
    mood?: string;
  };
  objectives: string[];
  objections: string[];
  success_criteria: {
    time_limit?: string;
    key_metrics: string[];
  };
  product_info?: {
    name: string;
    key_benefits: string[];
    price_range?: string;
  };
}

// 情境模板集合
export const STRAIGHT_LINE_SCENARIOS: StraightLineScenario[] = [
  {
    scenario_id: "insur_01_cold_call",
    title: "保險冷開發：家庭責任險",
    industry: "insurance",
    customer_card: {
      name: "王先生",
      traits: ["務實", "時間寶貴", "對推銷敏感"],
      context: "剛下班接到電話，心情一般",
      mood: "略顯疲憊，想早點回家"
    },
    objectives: [
      "30秒內建立融洽感並取得對方允許繼續",
      "挖出1個可量化的風險/痛點",
      "約到線上10分鐘諮詢"
    ],
    objections: ["我很忙", "我朋友就是保險業務", "我已經有保單了"],
    success_criteria: {
      time_limit: "5分鐘",
      key_metrics: ["獲得通話許可", "識別痛點", "成功約訪"]
    },
    product_info: {
      name: "家庭責任險",
      key_benefits: ["意外保障", "家庭收入保護", "醫療費用補償"],
      price_range: "月繳 800-2000 元"
    }
  },
  {
    scenario_id: "real_estate_01_follow_up",
    title: "房地產跟進：首購族諮詢",
    industry: "real_estate",
    customer_card: {
      name: "陳小姐",
      traits: ["謹慎", "預算有限", "首次購屋"],
      context: "看過幾間房子後，正在考慮中",
      mood: "有興趣但擔心負擔"
    },
    objectives: [
      "了解客戶真實預算和時程",
      "建立專業形象和信任感",
      "安排下次看屋或簽約"
    ],
    objections: ["價格太高", "還要再考慮", "想看更多選擇"],
    success_criteria: {
      time_limit: "15分鐘",
      key_metrics: ["確認預算", "建立信任", "預約下次行動"]
    },
    product_info: {
      name: "捷運站旁2房1廳",
      key_benefits: ["交通便利", "增值潛力", "首購優惠"],
      price_range: "總價 800-1200 萬"
    }
  },
  {
    scenario_id: "tech_01_demo_call",
    title: "SaaS軟體：企業管理系統",
    industry: "technology",
    customer_card: {
      name: "李經理",
      traits: ["注重效率", "技術導向", "決策謹慎"],
      context: "公司正在評估新的管理系統",
      mood: "專業但時間有限"
    },
    objectives: [
      "了解現有系統痛點",
      "展示產品核心價值",
      "爭取完整產品展示機會"
    ],
    objections: ["現有系統夠用", "預算考量", "導入風險"],
    success_criteria: {
      time_limit: "20分鐘",
      key_metrics: ["識別痛點", "展示價值", "安排完整Demo"]
    },
    product_info: {
      name: "企業管理雲端系統",
      key_benefits: ["提升效率30%", "即時數據分析", "無縫整合"],
      price_range: "年費 10-50 萬"
    }
  }
];

// 工具調用定義
export const STRAIGHT_LINE_TOOLS = [
  {
    type: "function",
    function: {
      name: "fetch_product_facts",
      description: "當學員需要產品資訊時，獲取相關產品事實和賣點",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "查詢的產品相關問題"
          }
        },
        required: ["query"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "score_turn",
      description: "評估學員本回合的銷售表現",
      parameters: {
        type: "object",
        properties: {
          phase: {
            type: "string",
            enum: ["rapport", "qualify", "certainty_product", "certainty_you", "certainty_company", "objection", "close", "next_step"],
            description: "當前銷售階段"
          },
          effectiveness: {
            type: "number",
            minimum: 1,
            maximum: 10,
            description: "效果評分 (1-10)"
          },
          improvements: {
            type: "array",
            items: { type: "string" },
            description: "改進建議"
          }
        },
        required: ["phase", "effectiveness", "improvements"]
      }
    }
  }
];

// 生成情境特定的系統提示
export function generateScenarioSystemPrompt(scenario: StraightLineScenario): string {
  return `${STRAIGHT_LINE_SYSTEM_PROMPT}

## 當前情境設定
**情境**：${scenario.title}
**客戶**：${scenario.customer_card.name}
**客戶特質**：${scenario.customer_card.traits.join('、')}
**情境背景**：${scenario.customer_card.context}
**客戶心情**：${scenario.customer_card.mood || '一般'}

**產品資訊**：
- 產品名稱：${scenario.product_info?.name || '待定'}
- 主要優益：${scenario.product_info?.key_benefits.join('、') || '待說明'}
- 價格範圍：${scenario.product_info?.price_range || '面議'}

**訓練目標**：
${scenario.objectives.map((obj, i) => `${i + 1}. ${obj}`).join('\n')}

**預期異議**：
${scenario.objections.map((obj, i) => `- ${obj}`).join('\n')}

**成功標準**：
- 時間限制：${scenario.success_criteria.time_limit || '無限制'}
- 關鍵指標：${scenario.success_criteria.key_metrics.join('、')}

請扮演 ${scenario.customer_card.name}，根據設定的特質和心情與學員互動，同時作為教練提供指導。`;
}

// 階段提示文字
export const PHASE_HINTS = {
  rapport: "建立信任連結，找到共同點，讓客戶放鬆戒備",
  qualify: "探索需求、預算、時程，確認是否為合格潛在客戶",
  certainty_product: "增強客戶對產品價值的確信度",
  certainty_you: "建立客戶對你專業能力的信任",
  certainty_company: "提升客戶對公司品牌的信心",
  objection: "聆聽、認同、隔離、處理客戶異議",
  close: "要求承諾，推動成交",
  next_step: "確認具體下一步行動和時程"
};
