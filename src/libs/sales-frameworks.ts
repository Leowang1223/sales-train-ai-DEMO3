// SLS銷售框架 - 基於marketing-baseline.ts的系統化行銷方法
import { 
  SLS_FRAMEWORK, 
  AIDA_FRAMEWORK, 
  PAS_FRAMEWORK, 
  SKILL_CARDS,
  type SLSDetailedStage,
  generateStageGuidance 
} from '@/libs/marketing-baseline';

export interface SalesFramework {
  id: string;
  name: string;
  description: string;
  stages: SalesStage[];
}

export interface SalesStage {
  id: string;
  name: string;
  objective: string;
  keyPoints: string[];
  techniques: string[];
  questions: string[];
  scripts: SalesScript[];
}

export interface SalesScript {
  id: string;
  title: string;
  content: string;
  scenario: string;
  framework: string;
}

// 基於 marketing-baseline.ts 的 SLS 框架
export const SLS_MARKETING_FRAMEWORK: SalesFramework = {
  id: 'sls-marketing',
  name: 'SLS 直線銷售框架',
  description: '結構化銷售系統 - 基於Straight Line Sales方法論的完整流程',
  stages: [
    {
      id: 'opening',
      name: '開場階段 (Opening)',
      objective: '在30秒內設定議程與取得允許，建立專業與友善第一印象',
      keyPoints: ['微同意', '時間界定', '一句話價值主張'],
      techniques: ['微同意技巧', '時間框定', '價值主張展示'],
      questions: [
        '如何在30秒內建立專業形象？',
        '什麼樣的開場白最能獲得客戶允許？',
        '如何設定有效的對話議程？'
      ],
      scripts: [
        {
          id: 'opening-permission',
          title: '微同意開場',
          content: '嗨，我是{rep}，我會用 30 秒確認是否值得更深入，可以嗎？',
          scenario: '初次接觸',
          framework: 'SLS微同意技巧'
        },
        {
          id: 'opening-agenda',
          title: '議程設定開場',
          content: '您好{客戶姓名}，感謝您撥冗時間。我想用幾分鐘了解您的需求，如果合適我們再深入討論，這樣安排可以嗎？',
          scenario: '預約拜訪',
          framework: 'SLS時間界定'
        }
      ]
    },
    {
      id: 'rapport',
      name: '建立關係 (Rapport)',
      objective: '降低防備，找到小共鳴',
      keyPoints: ['鏡像與標籤', '小型個人化', '地區/角色/行業連結'],
      techniques: ['鏡像技巧', '標籤化', '個人化連結'],
      questions: [
        '如何快速建立信任感？',
        '什麼樣的共鳴點最有效？',
        '如何運用鏡像技巧？'
      ],
      scripts: [
        {
          id: 'rapport-mirror',
          title: '鏡像與標籤',
          content: '我注意到您提到{客戶關注點}，這確實是{行業}很重要的議題。我們服務的很多{角色}都有類似的考量。',
          scenario: '建立共鳴',
          framework: 'SLS鏡像與標籤'
        }
      ]
    },
    {
      id: 'needs-discovery',
      name: '需求探索 (NeedsDiscovery)',
      objective: '確立痛點/目標/優先序，初步資格確認(BANT)',
      keyPoints: ['開放式提問', '追問3層為什麼', '問題→影響→當前解法→理想狀態'],
      techniques: ['開放式提問', 'SPIN銷售法', '3層追問技巧'],
      questions: [
        '如何設計有效的探索問題？',
        '如何追問到真正的痛點？',
        '如何確認客戶資格？'
      ],
      scripts: [
        {
          id: 'needs-current-situation',
          title: '現況探索',
          content: '目前你是怎麼處理{pain}的？哪個環節最卡？',
          scenario: 'SPIN情況問題',
          framework: 'SLS需求探索'
        },
        {
          id: 'needs-impact',
          title: '影響探索',
          content: '如果維持現況，三個月後會帶來什麼影響？',
          scenario: 'SPIN暗示問題',
          framework: 'SLS影響分析'
        }
      ]
    },
    {
      id: 'value-build',
      name: '價值建構 (ValueBuild)',
      objective: '對齊需求→對應價值，拉高Three Tens',
      keyPoints: ['FAB映射到痛點', '引用KB社會證據', '回扣到已確認痛點'],
      techniques: ['FAB銷售法', '案例引用', 'Three Tens建立'],
      questions: [
        '如何將功能轉化為客戶利益？',
        'FAB銷售法的實際應用？',
        '如何提升Three Tens信心？'
      ],
      scripts: [
        {
          id: 'value-fab',
          title: 'FAB價值展示',
          content: '功能：{feature} → 優勢：{advantage} → 好處：{benefit}。這樣可以直接解決您剛提到的{痛點}問題。',
          scenario: 'FAB銷售法',
          framework: 'SLS-FAB技巧'
        },
        {
          id: 'value-case',
          title: '案例佐證',
          content: '就像{類似客戶}，他們也面臨{相同痛點}，使用我們的解決方案後，{具體成果}。',
          scenario: '社會證據',
          framework: 'SLS案例引用'
        }
      ]
    },
    {
      id: 'objection',
      name: '異議處理 (Objection)',
      objective: '找出真正的障礙(隔離)，以證據回到價值(Loop)',
      keyPoints: ['同理→澄清→隔離→引用來源', 'RTBQ技巧', 'Feel-Felt-Found'],
      techniques: ['SLS-Loop', 'RTBQ', 'Feel-Felt-Found'],
      questions: [
        '如何隔離真正的異議？',
        'RTBQ技巧如何應用？',
        '如何保持對話主導權？'
      ],
      scripts: [
        {
          id: 'objection-feel-felt-found',
          title: 'Feel-Felt-Found + RTBQ',
          content: '我理解你的感受；很多人也有類似顧慮，他們發現…（引KB來源）。這樣說是否貼近你的情況？若可，我們先___作為下一步？',
          scenario: '異議處理',
          framework: 'SLS Feel-Felt-Found + RTBQ'
        },
        {
          id: 'objection-rtbq',
          title: 'RTBQ技巧',
          content: '{回應異議}；想確認：{橋接問題}？',
          scenario: '保持主導',
          framework: 'SLS RTBQ技巧'
        }
      ]
    },
    {
      id: 'close',
      name: '成交階段 (Close)',
      objective: '明確下一步，降低風險',
      keyPoints: ['二選一下一步', '試用/試算/預約CTA', '風險逆轉'],
      techniques: ['二選一成交法', '試用引導', '風險逆轉'],
      questions: [
        '如何判斷成交時機？',
        '如何設計有效的CTA？',
        '如何降低客戶風險？'
      ],
      scripts: [
        {
          id: 'close-choice',
          title: '二選一成交',
          content: '基於我們的討論，我看到兩個選項：{選項A}或{選項B}，您比較傾向哪一個？',
          scenario: '成交引導',
          framework: 'SLS二選一成交'
        },
        {
          id: 'close-trial',
          title: '試用/試算CTA',
          content: '要不要我們先安排一個{試用/試算/預約}，讓您實際體驗一下效果？',
          scenario: '降低門檻',
          framework: 'SLS試用引導'
        }
      ]
    },
    {
      id: 'follow-up',
      name: '後續追蹤 (FollowUp)',
      objective: '鞏固共識，避免失聯',
      keyPoints: ['會後摘要', '來源連結', '下次會議確認'],
      techniques: ['會後摘要', '資源提供', '行程確認'],
      questions: [
        '如何做有效的會後追蹤？',
        '什麼樣的資源最有價值？',
        '如何確保持續接觸？'
      ],
      scripts: [
        {
          id: 'follow-summary',
          title: '會後摘要',
          content: '感謝今天的討論。總結一下：您的主要需求是{需求總結}，我們的解決方案是{方案總結}，下一步是{行動項目}。',
          scenario: '會後追蹤',
          framework: 'SLS會後摘要'
        },
        {
          id: 'follow-next-meeting',
          title: '下次會議確認',
          content: '我會把相關資料整理給您，我們{具體時間}再聯繫討論{具體議程}，這樣的安排可以嗎？',
          scenario: '確認行程',
          framework: 'SLS行程確認'
        }
      ]
    }
  ]
};

// AIDA框架話術
export const AIDA_SCRIPTS = {
  awareness: [
    {
      title: '問題意識建立',
      content: '您有沒有注意到最近{相關趨勢/問題}？這已經影響到很多{目標族群}了。',
      framework: 'AIDA-Awareness'
    }
  ],
  interest: [
    {
      title: '需求釐清',
      content: '關於{相關領域}，您目前最關心的是什麼？',
      framework: 'AIDA-Interest'
    }
  ],
  desire: [
    {
      title: 'FAB價值映射',
      content: '我們的{功能}可以{優勢}，對您來說意味著{具體好處}。',
      framework: 'AIDA-Desire-FAB'
    }
  ],
  action: [
    {
      title: '行動引導',
      content: '要不要我們安排{具體行動}，讓您先體驗看看效果？',
      framework: 'AIDA-Action'
    }
  ]
};

// PAS框架話術
export const PAS_SCRIPTS = {
  problem: [
    {
      title: '痛點鎖定',
      content: '我發現很多{目標族群}都面臨{核心痛點}的挑戰，您也有類似的情況嗎？',
      framework: 'PAS-Problem'
    }
  ],
  agitate: [
    {
      title: '代價放大',
      content: '如果這個問題持續下去，可能會導致{具體影響}，這對您的{重要目標}會有什麼影響？',
      framework: 'PAS-Agitate'
    }
  ],
  solution: [
    {
      title: '解決方案',
      content: '我們的{解決方案}專門針對{痛點}設計，已經幫助{目標族群}達到{允許的效果}。',
      framework: 'PAS-Solution'
    }
  ]
};

// 技能卡片
export const FRAMEWORK_SKILL_CARDS = SKILL_CARDS;

// SLS核心原則
export const SALES_PRINCIPLES = SLS_FRAMEWORK.core_principles;

// 禁止聲明規則
export const SALES_GUIDELINES = [
  '禁止編造價格/到貨時間/法規/保證/數據',
  '如KB無對應條目，必須以提問澄清替代回答',
  '控制對話節奏與方向（以提問為主，非長篇輸出）',
  '直線前進：從開場到收尾，盡量減少岔題'
];
