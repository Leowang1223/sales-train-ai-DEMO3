/**
 * SLS-AI 提示詞引導服務
 * 將所有UI功能轉換為自然語言提示詞驅動的對話式體驗
 */

import { Industry, SLSFunction } from '../types';

// 功能引導步驟定義
interface GuideStep {
  id: string;
  title: string;
  description: string;
  prompt: string;
  nextSteps?: string[];
  examples: string[];
  tips: string[];
}

// 功能引導流程定義
interface GuideFlow {
  functionType: SLSFunction;
  name: string;
  description: string;
  entryPrompts: string[];
  steps: GuideStep[];
  completionMessage: string;
}

// 系統引導配置
export const SYSTEM_GUIDE_FLOWS: Record<SLSFunction, GuideFlow> = {
  general: {
    functionType: 'general',
    name: '智能銷售助手',
    description: '通過自然對話獲取專業銷售建議和指導',
    entryPrompts: [
      '你好，我是SLS智能銷售教練',
      '請問今天想要什麼幫助',
      '我可以協助您進行話術教學、情境模擬或分析復盤'
    ],
    steps: [
      {
        id: 'welcome',
        title: '歡迎使用',
        description: '歡迎使用SLS智能銷售教練系統',
        prompt: '您好！我是您的專屬銷售教練。我可以幫助您：\n\n1️⃣ 話術教學 - 學習專業銷售話術\n2️⃣ 情境模擬 - 練習真實銷售場景\n3️⃣ 分析復盤 - 改進銷售表現\n4️⃣ 增強模擬 - 挑戰不同客戶類型\n\n請告訴我您想要什麼幫助，或者直接說出您的銷售問題！',
        examples: [
          '我想學習開場話術',
          '幫我模擬一個難纏的客戶',
          '分析我剛才的銷售對話',
          '我是銷售新手，從哪裡開始？'
        ],
        tips: [
          '您可以隨時說出您的需求，系統會自動識別並切換到合適的功能',
          '每個功能都有專業的指導流程，讓您循序漸進地提升'
        ]
      }
    ],
    completionMessage: '感謝使用SLS智能銷售教練！'
  },

  teaching: {
    functionType: 'teaching',
    name: '話術教學系統',
    description: '系統化學習專業銷售話術和技巧',
    entryPrompts: [
      '開始話術教學',
      '學習銷售話術',
      '教我如何銷售',
      '話術指導'
    ],
    steps: [
      {
        id: 'welcome',
        title: '話術教學歡迎',
        description: '歡迎進入話術教學模式',
        prompt: '🎯 歡迎進入話術教學模式！\n\n我將根據您的需求提供專業的銷售話術指導。\n\n首先，請告訴我您目前的銷售經驗水平？',
        nextSteps: ['assess_level', 'choose_topic', 'start_learning'],
        examples: [
          '我是新手，完全沒有經驗',
          '我有一些經驗，想要提升',
          '我經驗豐富，需要高階技巧'
        ],
        tips: [
          '請根據實際情況描述您的水平',
          '這將幫助我提供最適合的指導'
        ]
      },
      {
        id: 'assess_level',
        title: '評估水平',
        description: '評估用戶銷售經驗水平',
        prompt: '很好！了解了您的水平。\n\n現在請告訴我，您最想學習哪個階段的話術？',
        examples: [
          '開場話術 - 如何開始對話',
          '需求探詢 - 了解客戶需求',
          '異議處理 - 應對客戶拒絕',
          '成交收單 - 促成交易'
        ],
        tips: [
          '選擇您最需要改進的環節',
          '我們可以專注在一個主題上深入學習'
        ]
      },
      {
        id: 'choose_topic',
        title: '選擇主題',
        description: '選擇學習的話術主題',
        prompt: '好的！針對這個主題，您遇到什麼具體的挑戰或困難嗎？',
        examples: [
          '客戶不願意聽我介紹',
          '找不到合適的話題開場',
          '不知道怎麼提問',
          '害怕被客戶拒絕'
        ],
        tips: [
          '描述具體場景會得到更精準的指導',
          '沒有挑戰也可以說「沒有特別困難」'
        ]
      },
      {
        id: 'start_learning',
        title: '開始學習',
        description: '開始具體的話術學習',
        prompt: '📖 開始學習！我會為您提供：\n\n✅ 專業話術模板\n✅ 實用技巧解析\n✅ 情境應用示例\n✅ 常見錯誤提醒\n\n請告訴我具體想學習什麼，我會給您最實用的指導！',
        examples: [
          '給我一套完整的開場話術',
          '教我如何回應客戶說沒興趣',
          '怎樣的產品介紹最有說服力'
        ],
        tips: [
          '學習後可以要求模擬練習',
          '隨時可以詢問具體的應用場景'
        ]
      }
    ],
    completionMessage: '🎉 話術學習完成！記得在實際銷售中多加練習，熟能生巧！'
  },

  simulation: {
    functionType: 'simulation',
    name: '情境模擬系統',
    description: '真實銷售場景模擬練習',
    entryPrompts: [
      '開始情境模擬',
      '練習銷售',
      '模擬客戶對話',
      '實戰演練'
    ],
    steps: [
      {
        id: 'welcome',
        title: '模擬歡迎',
        description: '歡迎進入情境模擬',
        prompt: '🎭 歡迎進入銷售情境模擬！\n\n我會扮演真實客戶，與您進行模擬對話。\n\n首先，您想練習應對什麼類型的客戶？',
        nextSteps: ['setup_customer', 'setup_scenario', 'start_simulation'],
        examples: [
          '忙碌型 - 時間緊迫的客戶',
          '謹慎型 - 決策慢的客戶',
          '抗拒型 - 有防備心的客戶',
          '隨機給我一個挑戰'
        ],
        tips: [
          '建議從您最難應付的類型開始練習',
          '每種客戶類型都需要不同的應對策略'
        ]
      },
      {
        id: 'setup_customer',
        title: '設定客戶',
        description: '選擇客戶類型',
        prompt: '很好！接下來請選擇銷售場景：',
        examples: [
          '電話銷售 - 冷打電話',
          '面對面拜訪 - 上門或約見',
          '網路諮詢 - 線上客服',
          '展會銷售 - 活動現場'
        ],
        tips: [
          '選擇您實際工作中最常遇到的場景',
          '不同場景需要不同的開場方式'
        ]
      },
      {
        id: 'setup_scenario',
        title: '設定場景',
        description: '選擇銷售場景',
        prompt: '最後，您希望什麼難度等級？',
        examples: [
          '初級 - 基礎練習',
          '中級 - 適中挑戰',
          '高級 - 困難客戶',
          '讓我選擇合適的難度'
        ],
        tips: [
          '建議從初級開始，逐步提升難度',
          '高級難度會模擬非常挑戰性的客戶'
        ]
      },
      {
        id: 'start_simulation',
        title: '開始模擬',
        description: '正式開始模擬對話',
        prompt: '🎬 準備就緒！模擬即將開始...\n\n⚠️ 重要提醒：\n• 我會完全進入客戶角色，表現真實反應\n• 不會刻意配合，會有拒絕、異議、不耐煩等\n• 請用您最好的銷售技巧來應對\n• 隨時可以說"暫停"獲得指導\n\n🎯 您的目標：建立信任、了解需求、創造價值\n\n準備好了嗎？請開始您的銷售！',
        examples: [
          '準備好了，開始吧',
          '我想先了解一下客戶背景',
          '開始模擬'
        ],
        tips: [
          '把我當作真實客戶，認真對待',
          '發揮您的真實銷售水平',
          '遇到困難時可以請求指導'
        ]
      }
    ],
    completionMessage: '🏆 模擬完成！您的表現很棒，繼續保持！'
  },

  analysis: {
    functionType: 'analysis',
    name: '分析復盤系統',
    description: '深度分析銷售對話和表現',
    entryPrompts: [
      '分析我的銷售',
      '復盤對話',
      '評估表現',
      '改進建議'
    ],
    steps: [
      {
        id: 'welcome',
        title: '分析歡迎',
        description: '歡迎進入分析復盤',
        prompt: '📊 歡迎使用智能分析復盤系統！\n\n我可以幫您深度分析銷售表現並提供改進建議。\n\n請先告訴我，您想分析什麼內容？',
        nextSteps: ['provide_content', 'specify_focus', 'get_analysis'],
        examples: [
          '分析我昨天的客戶拜訪',
          '分析一段銷售對話',
          '分析我的整體銷售表現',
          '分析為什麼沒有成交'
        ],
        tips: [
          '可以分析具體對話或整體表現',
          '提供越詳細的信息，分析越精準'
        ]
      },
      {
        id: 'provide_content',
        title: '提供內容',
        description: '提供要分析的銷售內容',
        prompt: '很好！請提供要分析的具體內容：',
        examples: [
          '貼上完整對話記錄',
          '描述銷售過程',
          '告訴我客戶的反應',
          '說明最終結果'
        ],
        tips: [
          '可以是對話記錄、過程描述或關鍵片段',
          '包括您的話術和客戶的回應'
        ]
      },
      {
        id: 'specify_focus',
        title: '指定重點',
        description: '指定分析重點',
        prompt: '了解了！您希望我重點分析哪個方面？',
        examples: [
          '整體表現評估',
          '話術技巧分析',
          '異議處理能力',
          '成交技巧運用',
          '全面分析'
        ],
        tips: [
          '可以選擇特定重點或要求全面分析',
          '建議先看整體，再深入細節'
        ]
      },
      {
        id: 'get_analysis',
        title: '獲取分析',
        description: '獲取詳細分析報告',
        prompt: '📈 分析完成！我會為您提供：\n\n✅ 專業分析報告\n✅ 技巧使用評估\n✅ 改進建議\n✅ 學習方向\n\n📊 分析報告包含：\n• 各項能力評分\n• 使用技巧識別\n• 優勢與不足\n• 具體改進建議\n• 推薦學習內容\n\n請查看詳細分析結果！',
        examples: [
          '看起來不錯，給我具體建議',
          '我想知道下次怎麼改進',
          '推薦我應該學習什麼'
        ],
        tips: [
          '分析結果會標註理論來源',
          '可以針對建議進一步詢問',
          '建議保存分析結果供後續參考'
        ]
      }
    ],
    completionMessage: '📊 分析完成！請根據建議持續改進，祝您銷售成功！'
  }
};

// 智能提示詞匹配服務
export class PromptGuideService {
  
  // 檢測用戶輸入意圖並返回對應的引導流程
  static detectIntentAndGuide(userInput: string, currentFunction?: SLSFunction): {
    detectedFunction: SLSFunction;
    guideStep: GuideStep;
    shouldSwitch: boolean;
    confidence: number;
  } {
    const input = userInput.toLowerCase();
    
    // 功能檢測模式
    const patterns = {
      teaching: {
        keywords: ['教', '學', '話術', '怎麼說', '如何', '技巧', '方法', '指導'],
        phrases: ['教我', '學習', '話術教學', '怎麼回應', '如何處理'],
        weight: 1
      },
      simulation: {
        keywords: ['模擬', '練習', '扮演', '客戶', '情境', '角色', '演練', '實戰'],
        phrases: ['模擬', '練習', '扮演客戶', '情境模擬', '角色扮演'],
        weight: 1
      },
      analysis: {
        keywords: ['分析', '復盤', '評估', '檢討', '改進', '建議', '表現'],
        phrases: ['分析', '復盤', '評估表現', '改進建議', '檢討'],
        weight: 1
      }
    };

    let bestMatch: {
      function: SLSFunction;
      score: number;
      reason: string;
    } = {
      function: 'general',
      score: 0,
      reason: '一般對話'
    };

    // 計算匹配分數
    for (const [funcName, pattern] of Object.entries(patterns)) {
      let score = 0;
      
      // 關鍵詞匹配
      for (const keyword of pattern.keywords) {
        if (input.includes(keyword)) {
          score += 1;
        }
      }
      
      // 短語匹配（權重更高）
      for (const phrase of pattern.phrases) {
        if (input.includes(phrase)) {
          score += 2;
        }
      }
      
      if (score > bestMatch.score) {
        bestMatch = {
          function: funcName as SLSFunction,
          score,
          reason: `檢測到 ${funcName} 相關內容`
        };
      }
    }

    // 決定是否切換功能
    const shouldSwitch = bestMatch.score > 0 && bestMatch.function !== currentFunction;
    const detectedFunction = bestMatch.score > 0 ? bestMatch.function : (currentFunction || 'general');
    
    // 獲取對應的引導步驟
    const guideFlow = SYSTEM_GUIDE_FLOWS[detectedFunction];
    const guideStep = guideFlow.steps[0]; // 默認返回第一步

    return {
      detectedFunction,
      guideStep,
      shouldSwitch,
      confidence: Math.min(bestMatch.score / 3, 1)
    };
  }

  // 生成功能切換的引導提示
  static generateSwitchPrompt(fromFunction: SLSFunction, toFunction: SLSFunction): string {
    const functionNames = {
      general: '一般對話',
      teaching: '話術教學',
      simulation: '情境模擬', 
      analysis: '分析復盤'
    };

    const targetFlow = SYSTEM_GUIDE_FLOWS[toFunction];
    
    return `🔄 系統檢測到您想要使用「${functionNames[toFunction]}」功能\n\n${targetFlow.description}\n\n${targetFlow.steps[0].prompt}`;
  }

  // 生成步驟提示
  static generateStepPrompt(functionType: SLSFunction, stepId: string): string {
    const flow = SYSTEM_GUIDE_FLOWS[functionType];
    const step = flow.steps.find(s => s.id === stepId);
    
    if (!step) {
      return flow.steps[0].prompt;
    }
    
    return step.prompt;
  }

  // 獲取功能的所有可用示例
  static getExamples(functionType: SLSFunction): string[] {
    const flow = SYSTEM_GUIDE_FLOWS[functionType];
    return flow.steps.reduce((examples, step) => {
      return examples.concat(step.examples);
    }, [] as string[]);
  }

  // 獲取功能的所有提示技巧
  static getTips(functionType: SLSFunction): string[] {
    const flow = SYSTEM_GUIDE_FLOWS[functionType];
    return flow.steps.reduce((tips, step) => {
      return tips.concat(step.tips);
    }, [] as string[]);
  }
}

// 導出所有功能的入口提示詞
export const ENTRY_PROMPTS = {
  系統介紹: '你好，我是SLS智能銷售教練，可以協助您進行話術教學、情境模擬和分析復盤',
  話術教學: '開始話術教學模式，我會系統性地指導您學習專業銷售話術',
  情境模擬: '開始情境模擬，我會扮演真實客戶與您進行銷售對話練習',
  分析復盤: '開始分析復盤，我會深度分析您的銷售表現並提供改進建議',
  功能切換: '您可以隨時說出需求，系統會自動識別並切換到對應功能'
};
