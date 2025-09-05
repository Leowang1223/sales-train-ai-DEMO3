/**
 * 銷售方法庫 - 包含多種經典銷售技巧和框架
 */

export interface SalesMethodChapter {
  id: string;
  title: string;
  keyPoints: string[];
  techniques: string[];
}

export interface SalesMethod {
  id: string;
  name: string;
  description: string;
  author: string;
  framework: string[];
  keyTechniques: string[];
  introduction: string;
  chapters: SalesMethodChapter[];
}

export const SALES_METHODS: Record<string, SalesMethod> = {
  sls: {
    id: 'sls',
    name: '直線銷售法 (Straight Line System)',
    description: '基於 Jordan Belfort 的直線銷售方法，專注於快速建立信任並引導客戶到購買決定',
    author: 'Jordan Belfort',
    framework: [
      '開場白 - 建立權威性',
      '建立融洽關係 - 情感連結',
      '需求發掘 - 確認痛點',
      '產品展示 - 價值呈現',
      '異議處理 - 循環締結',
      '成交 - 要求訂單',
      '跟進 - 後續服務'
    ],
    keyTechniques: [
      '三個十分法則 (產品、公司、銷售員)',
      '直線思維 - 專注目標',
      '情感智能運用',
      '反駁技巧',
      '緊迫性創造',
      '權威建立',
      '循環締結'
    ],
    introduction: '直線銷售法強調每次銷售對話都應該有一個明確的目標，從第一句話開始就要引導客戶走向購買決定。核心理念是客戶必須對產品、公司和銷售人員都達到十分滿意才會購買。',
    chapters: [
      {
        id: 'sls-authority',
        title: '第一章：建立權威性開場',
        keyPoints: ['專業身份展示', '經驗與成果分享', '行業地位確立', '信任度建立'],
        techniques: ['權威性陳述', '成功案例引用', '專業認證展示', '團隊實力說明']
      },
      {
        id: 'sls-rapport',
        title: '第二章：快速建立融洽關係',
        keyPoints: ['情感連結建立', '共同點發掘', '同理心展現', '溝通頻率匹配'],
        techniques: ['鏡像技巧', '情感同步', '共鳴點尋找', '語調匹配']
      },
      {
        id: 'sls-qualify',
        title: '第三章：客戶資格確認',
        keyPoints: ['購買需求確認', '決策權確認', '預算能力評估', '購買時程確定'],
        techniques: ['開放式提問', '確認性問題', '預算探詢', '決策流程了解']
      },
      {
        id: 'sls-present',
        title: '第四章：價值展示技巧',
        keyPoints: ['產品優勢突出', '客戶利益對接', '競爭優勢展現', '投資回報說明'],
        techniques: ['特徵利益轉換', 'FAB 技巧', '對比分析', 'ROI 計算']
      },
      {
        id: 'sls-objection',
        title: '第五章：異議處理與反駁',
        keyPoints: ['異議類型識別', '根本原因分析', '反駁技巧運用', '重新導向技術'],
        techniques: ['感受理解確認', '隔離技巧', '反問技術', '重新框架']
      },
      {
        id: 'sls-close',
        title: '第六章：循環締結技術',
        keyPoints: ['成交信號識別', '締結時機把握', '締結技巧選擇', '承諾獲取方法'],
        techniques: ['假設成交', '選擇成交', '緊急成交', '總結成交']
      }
    ]
  },

  spin: {
    id: 'spin',
    name: 'SPIN 銷售法',
    description: '基於 Neil Rackham 研究的大型銷售方法，透過四種問題類型發掘客戶需求',
    author: 'Neil Rackham',
    framework: [
      '前期調研 - 了解客戶背景',
      '狀況問題 (Situation) - 現況了解',
      '問題問題 (Problem) - 痛點發掘',
      '暗示問題 (Implication) - 後果放大',
      '需求效益問題 (Need-payoff) - 價值確認',
      '解決方案展示 - 對應需求',
      '獲得承諾 - 推進流程'
    ],
    keyTechniques: [
      'SPIN 四大問題技巧',
      '需求開發策略',
      '痛點放大技術',
      '價值量化方法',
      '顧問式銷售',
      '客戶參與度提升',
      '決策流程推進'
    ],
    introduction: 'SPIN 銷售法適用於複雜的 B2B 銷售，透過系統性的提問策略，幫助客戶認識到問題的嚴重性，並看到解決方案的價值。特別適合高價值、長週期的銷售場景。',
    chapters: [
      {
        id: 'spin-situation',
        title: '第一章：狀況問題技巧',
        keyPoints: ['現況了解', '背景資訊收集', '基礎資料確認', '環境分析'],
        techniques: ['開放式詢問', '事實確認', '數據收集', '現狀分析']
      },
      {
        id: 'spin-problem',
        title: '第二章：問題發掘技術',
        keyPoints: ['痛點識別', '問題根源探索', '困擾點確認', '挑戰分析'],
        techniques: ['探索性提問', '深度挖掘', '問題分類', '原因分析']
      },
      {
        id: 'spin-implication',
        title: '第三章：暗示問題放大',
        keyPoints: ['後果分析', '影響評估', '風險展示', '成本計算'],
        techniques: ['後果放大', '風險量化', '影響分析', '緊急性建立']
      },
      {
        id: 'spin-needpayoff',
        title: '第四章：需求效益確認',
        keyPoints: ['價值確認', '效益量化', '投資回報', '解決方案價值'],
        techniques: ['價值提問', '效益計算', 'ROI 分析', '價值確認']
      }
    ]
  },

  challenger: {
    id: 'challenger',
    name: '挑戰者銷售法 (Challenger Sale)',
    description: '改變客戶思維方式的銷售方法，透過洞察教育客戶並挑戰其現有觀念',
    author: 'Matthew Dixon & Brent Adamson',
    framework: [
      '建立可信度 - 專業形象',
      '教育洞察 - 提供新觀點',
      '情感衝擊 - 現狀危機感',
      '價值主張 - 獨特解決方案',
      '挑戰思維 - 顛覆認知',
      '控制討論 - 主導節奏',
      '要求承諾 - 推進決策'
    ],
    keyTechniques: [
      '洞察驅動教學',
      '建設性挑戰',
      '情感共鳴創造',
      '狀態現況挑戰',
      '獨特價值定位',
      '控制力維持',
      '適度施壓'
    ],
    introduction: '挑戰者銷售法認為最成功的銷售人員會教育客戶新的思維方式，挑戰客戶的現狀認知，並能控制銷售過程。不是迎合客戶，而是引導客戶看到他們未曾意識到的問題和機會。',
    chapters: [
      {
        id: 'challenger-teach',
        title: '第一章：教育式銷售',
        keyPoints: ['洞察分享', '新觀點提供', '行業趨勢教育', '最佳實務分享'],
        techniques: ['洞察驅動對話', '教育式簡報', '趨勢分析', '案例教學']
      },
      {
        id: 'challenger-tailor',
        title: '第二章：客製化洞察',
        keyPoints: ['個人化訊息', '特定需求對接', '角色相關洞察', '情境化價值'],
        techniques: ['訊息客製化', '角色對應', '情境分析', '個人化價值']
      },
      {
        id: 'challenger-control',
        title: '第三章：控制銷售對話',
        keyPoints: ['對話主導權', '議程設定', '節奏控制', '方向引導'],
        techniques: ['對話控制', '適度施壓', '節奏掌握', '方向引導']
      }
    ]
  },

  sandler: {
    id: 'sandler',
    name: 'Sandler 銷售法',
    description: '基於心理學的銷售方法，強調痛點發掘和互惠關係建立',
    author: 'David Sandler',
    framework: [
      '初步接觸 - 建立信任',
      '痛點發掘 - 深度探索',
      '預算確認 - 財務能力',
      '決策流程 - 權限確認',
      '履行協議 - 共同承諾',
      '提案展示 - 針對痛點',
      '成交 - 自然結果'
    ],
    keyTechniques: [
      '負向逆轉 (Negative Reverse)',
      '痛點放大技術',
      '預算討論策略',
      '決策者識別',
      '情感 vs 邏輯平衡',
      '轉介紹系統',
      '拒絕處理技巧'
    ],
    introduction: 'Sandler 方法強調銷售人員要像醫生一樣診斷客戶的痛點，而不是像傳統銷售員一樣推銷產品。通過建立平等的顧問關係，讓客戶主動表達需求和預算，使成交成為自然的結果。',
    chapters: [
      {
        id: 'sandler-bonding',
        title: '第一章：關係建立技術',
        keyPoints: ['信任建立', '平等關係', '舒適環境', '開放溝通'],
        techniques: ['關係等式', '信任建立', '舒適度創造', '開放式對話']
      },
      {
        id: 'sandler-upfront',
        title: '第二章：前置協議技巧',
        keyPoints: ['期望設定', '規則建立', '流程說明', '承諾確認'],
        techniques: ['前置協議', '期望管理', '流程確認', '雙向承諾']
      },
      {
        id: 'sandler-pain',
        title: '第三章：痛點發掘技術',
        keyPoints: ['痛點識別', '情感連結', '問題放大', '緊急性建立'],
        techniques: ['痛點發掘', '情感探索', '負向逆轉', '痛點放大']
      },
      {
        id: 'sandler-budget',
        title: '第四章：預算討論策略',
        keyPoints: ['預算探詢', '投資觀念', '價值對比', '財務規劃'],
        techniques: ['預算討論', '投資心態', '價值計算', '財務分析']
      }
    ]
  },

  meddic: {
    id: 'meddic',
    name: 'MEDDIC 銷售法',
    description: 'B2B 企業銷售方法，通過六個關鍵要素評估和推進銷售機會',
    author: 'Dick Dunkel',
    framework: [
      '指標確認 (Metrics) - 量化價值',
      '經濟決策者 (Economic Buyer) - 找到決策人',
      '決策標準 (Decision Criteria) - 了解評估標準',
      '決策流程 (Decision Process) - 掌握流程',
      '痛點識別 (Identify Pain) - 確認問題',
      '冠軍培養 (Champion) - 內部支持者'
    ],
    keyTechniques: [
      'ROI 計算和呈現',
      '決策者地圖繪製',
      '競爭分析和定位',
      '風險評估和緩解',
      '內部冠軍培養',
      '流程控制和推進',
      '價值量化技術'
    ],
    introduction: 'MEDDIC 是專為複雜 B2B 銷售設計的框架，幫助銷售人員系統性地評估銷售機會的可行性，確保在正確的時間投入正確的資源，提高大型交易的成功率。',
    chapters: [
      {
        id: 'meddic-metrics',
        title: '第一章：量化指標建立',
        keyPoints: ['價值量化', '投資回報計算', '成本效益分析', '績效指標設定'],
        techniques: ['ROI 計算', '價值模型', '成本分析', '績效量化']
      },
      {
        id: 'meddic-buyer',
        title: '第二章：經濟決策者識別',
        keyPoints: ['決策者識別', '影響力分析', '決策權確認', '預算控制者'],
        techniques: ['決策者地圖', '影響力分析', '權力結構', '預算流程']
      },
      {
        id: 'meddic-criteria',
        title: '第三章：決策標準分析',
        keyPoints: ['評估標準', '選擇條件', '比較基準', '優先順序'],
        techniques: ['標準分析', '條件確認', '比較框架', '優先排序']
      },
      {
        id: 'meddic-process',
        title: '第四章：決策流程掌控',
        keyPoints: ['流程了解', '時程規劃', '里程碑設定', '風險管控'],
        techniques: ['流程分析', '時程管理', '里程碑追蹤', '風險評估']
      }
    ]
  },

  solution: {
    id: 'solution',
    name: '解決方案銷售法 (Solution Selling)',
    description: '專注於了解客戶業務需求並提供定制化解決方案的銷售方法',
    author: 'Michael Bosworth',
    framework: [
      '機會開發 - 潛在需求識別',
      '業務開發 - 深度需求分析',
      '解決方案開發 - 定制化方案',
      '價值呈現 - 投資報酬率',
      '提案展示 - 專業呈現',
      '異議處理 - 風險緩解',
      '成交執行 - 實施規劃'
    ],
    keyTechniques: [
      '需求挖掘九宮格',
      '業務影響分析',
      '解決方案地圖',
      'ROI 建模技術',
      '風險評估框架',
      '實施規劃方法',
      '長期關係建立'
    ],
    introduction: '解決方案銷售法強調深度了解客戶的業務挑戰，然後協作開發定制化的解決方案。銷售人員扮演業務顧問的角色，幫助客戶量化問題的成本和解決方案的價值。',
    chapters: [
      {
        id: 'solution-opportunity',
        title: '第一章：機會識別與開發',
        keyPoints: ['潛在需求識別', '機會評估', '初步接觸', '需求確認'],
        techniques: ['機會識別', '需求探索', '初步評估', '機會評分']
      },
      {
        id: 'solution-development',
        title: '第二章：業務需求分析',
        keyPoints: ['深度需求分析', '業務影響評估', '關鍵問題識別', '解決方案規劃'],
        techniques: ['需求分析', '影響評估', '問題診斷', '方案設計']
      },
      {
        id: 'solution-design',
        title: '第三章：定制化解決方案',
        keyPoints: ['方案設計', '客製化調整', '整合規劃', '實施策略'],
        techniques: ['方案設計', '客製化', '整合規劃', '實施計劃']
      },
      {
        id: 'solution-value',
        title: '第四章：價值呈現技術',
        keyPoints: ['價值量化', 'ROI 計算', '投資報酬分析', '風險評估'],
        techniques: ['價值計算', 'ROI 建模', '報酬分析', '風險管理']
      }
    ]
  }
};

export function getSalesMethodById(id: string): SalesMethod | undefined {
  return SALES_METHODS[id];
}

export function getSalesMethodChapter(methodId: string, chapterId: string): SalesMethodChapter | undefined {
  const method = getSalesMethodById(methodId);
  if (!method) return undefined;
  
  return method.chapters.find(chapter => chapter.id === chapterId);
}

export function findRelevantChapter(methodId: string, technique: string): SalesMethodChapter | undefined {
  const method = getSalesMethodById(methodId);
  if (!method) return undefined;
  
  // 在章節的技術和要點中搜索相關內容
  return method.chapters.find(chapter => 
    chapter.techniques.some(t => t.includes(technique)) ||
    chapter.keyPoints.some(point => point.includes(technique)) ||
    chapter.title.includes(technique)
  );
}

// 新增：智能分析功能 - 從對話內容中識別銷售技巧並匹配方法
export function analyzeConversationTechniques(conversationText: string): Array<{
  technique: string;
  method: string;
  chapter: string;
  confidence: number;
}> {
  const results: Array<{
    technique: string;
    method: string;
    chapter: string;
    confidence: number;
  }> = [];

  const allMethods = getAllSalesMethods();

  // 關鍵詞匹配模式
  const techniquePatterns = {
    // 直線銷售法關鍵詞
    'sls': {
      '權威性建立': ['我是', '我們公司', '專業', '經驗', '成功案例', '業界領先', '服務了', '協助了'],
      '融洽關係': ['理解', '同感', '我也是', '共同點', '類似經驗'],
      '需求確認': ['您目前', '您的需求', '您希望', '您期望', '您想要'],
      '價值展示': ['好處是', '優勢在於', '可以幫您', '為您節省', '投資回報'],
      '異議處理': ['我理解您的', '讓我澄清', '換個角度', '其實'],
      '締結成交': ['那我們', '現在開始', '簽約', '下一步', '確認訂單']
    },
    // SPIN銷售法關鍵詞
    'spin': {
      '狀況問題': ['您目前的情況', '現在使用', '目前怎麼', '現況如何'],
      '問題發掘': ['遇到什麼問題', '困擾', '挑戰', '痛點', '難題'],
      '暗示放大': ['如果不解決', '這會導致', '後果', '影響', '風險'],
      '需求效益': ['這樣的好處', '價值在於', '會幫您', '效益']
    },
    // 挑戰者銷售法關鍵詞
    'challenger': {
      '教育洞察': ['根據我們的研究', '行業趨勢', '數據顯示', '最佳實務'],
      '挑戰現狀': ['您可能沒想到', '事實上', '不同的角度', '重新考慮'],
      '控制對話': ['讓我先', '首先', '接下來我們談', '重要的是']
    },
    // Sandler銷售法關鍵詞
    'sandler': {
      '關係建立': ['我們都', '坦白說', '開放討論', '平等交流'],
      '痛點發掘': ['真正困擾您的', '最大的問題', '什麼讓您', '痛點'],
      '預算討論': ['預算', '投資', '花費', '成本', '預算範圍']
    },
    // MEDDIC關鍵詞
    'meddic': {
      '量化指標': ['ROI', '投資回報', '節省', '數據', '指標', '量化'],
      '決策者': ['誰來決定', '決策人', '最終決定', '負責人'],
      '決策標準': ['評估標準', '選擇依據', '比較基準', '考慮因素']
    },
    // 解決方案銷售法關鍵詞
    'solution': {
      '需求分析': ['業務需求', '深入了解', '詳細分析', '需求評估'],
      '定制方案': ['客製化', '專門設計', '量身打造', '針對您的'],
      '價值呈現': ['為您帶來', '業務價值', '解決方案價值', '投資效益']
    }
  };

  // 分析對話文本
  for (const [methodId, patterns] of Object.entries(techniquePatterns)) {
    const method = getSalesMethodById(methodId);
    if (!method) continue;

    for (const [techniqueType, keywords] of Object.entries(patterns)) {
      let matchCount = 0;
      const totalKeywords = keywords.length;

      // 計算關鍵詞匹配度
      for (const keyword of keywords) {
        if (conversationText.includes(keyword)) {
          matchCount++;
        }
      }

      if (matchCount > 0) {
        const confidence = matchCount / totalKeywords;
        
        // 找到對應的章節
        const chapter = method.chapters.find(ch => 
          ch.title.includes(techniqueType) ||
          ch.keyPoints.some(point => point.includes(techniqueType)) ||
          ch.techniques.some(tech => tech.includes(techniqueType))
        );

        if (chapter) {
          results.push({
            technique: techniqueType,
            method: method.name,
            chapter: chapter.title,
            confidence: confidence
          });
        }
      }
    }
  }

  // 按信心度排序並去重
  return results
    .sort((a, b) => b.confidence - a.confidence)
    .filter((item, index, arr) => 
      arr.findIndex(x => x.technique === item.technique && x.method === item.method) === index
    )
    .slice(0, 5); // 最多返回5個最相關的技巧
}

// 新增：實時話術檢測（針對業務方對話）
export function detectSalesTechniquesInRealTime(message: string): Array<{
  technique: string;
  method: string;
  chapter: string;
  confidence: number;
  explanation: string;
}> {
  const detectedTechniques = analyzeConversationTechniques(message);
  
  return detectedTechniques.map(tech => ({
    ...tech,
    explanation: generateTechniqueExplanation(tech.technique, tech.method)
  }));
}

// 新增：生成話術技巧說明
function generateTechniqueExplanation(technique: string, method: string): string {
  const explanations: Record<string, Record<string, string>> = {
    '直線銷售法 (Straight Line System)': {
      '權威性建立': '建立專業形象和可信度，讓客戶相信您的專業能力',
      '融洽關係': '與客戶建立情感連結，創造親和力和信任感',
      '需求確認': '確認客戶的真實需求和購買動機',
      '價值展示': '展現產品或服務對客戶的具體價值和好處',
      '異議處理': '處理客戶疑慮並重新建立信心',
      '締結成交': '引導客戶做出購買決定'
    },
    'SPIN 銷售法': {
      '狀況問題': '了解客戶當前的情況和背景',
      '問題發掘': '發掘客戶面臨的問題和挑戰',
      '暗示放大': '放大問題不解決的後果和影響',
      '需求效益': '確認解決方案帶來的價值和效益'
    },
    '挑戰者銷售法 (Challenger Sale)': {
      '教育洞察': '提供客戶新的商業洞察和觀點',
      '挑戰現狀': '挑戰客戶現有的思維和做法',
      '控制對話': '主導對話方向和節奏'
    },
    'Sandler 銷售法': {
      '關係建立': '建立平等互信的顧問關係',
      '痛點發掘': '深度挖掘客戶的情感痛點',
      '預算討論': '開放討論客戶的預算和投資意願'
    },
    'MEDDIC 銷售法': {
      '量化指標': '建立可量化的價值指標和ROI',
      '決策者': '識別真正的決策者和影響者',
      '決策標準': '了解客戶的評估標準和流程'
    },
    '解決方案銷售法 (Solution Selling)': {
      '需求分析': '深度分析客戶的業務需求',
      '定制方案': '提供客製化的解決方案',
      '價值呈現': '量化並呈現解決方案的業務價值'
    }
  };

  return explanations[method]?.[technique] || '運用專業銷售技巧進行對話';
}

// 新增：靈活話術建議系統
export function suggestFlexibleTechniques(
  customerMessage: string, 
  conversationHistory: string[],
  currentStage: 'opening' | 'rapport' | 'discovery' | 'presentation' | 'objection' | 'closing'
): Array<{
  technique: string;
  method: string;
  chapter: string;
  suggestedResponse: string;
  reason: string;
}> {
  const suggestions: Array<{
    technique: string;
    method: string;
    chapter: string;
    suggestedResponse: string;
    reason: string;
  }> = [];

  // 根據對話階段和客戶訊息內容，建議適合的話術技巧
  const stageBasedSuggestions = {
    opening: [
      {
        technique: '權威性建立',
        method: '直線銷售法',
        chapter: '第一章：建立權威性開場',
        condition: () => true,
        reason: '建立專業形象，獲得客戶信任'
      },
      {
        technique: '教育洞察',
        method: '挑戰者銷售法',
        chapter: '第一章：教育式銷售',
        condition: () => customerMessage.includes('了解') || customerMessage.includes('什麼'),
        reason: '提供專業洞察，展現專業價值'
      }
    ],
    rapport: [
      {
        technique: '融洽關係',
        method: '直線銷售法',
        chapter: '第二章：快速建立融洽關係',
        condition: () => true,
        reason: '建立情感連結，增加親和力'
      },
      {
        technique: '關係建立',
        method: 'Sandler 銷售法',
        chapter: '第一章：關係建立技術',
        condition: () => customerMessage.includes('信任') || customerMessage.includes('擔心'),
        reason: '建立平等互信的顧問關係'
      }
    ],
    discovery: [
      {
        technique: '狀況問題',
        method: 'SPIN 銷售法',
        chapter: '第一章：狀況問題技巧',
        condition: () => true,
        reason: '了解客戶當前情況'
      },
      {
        technique: '問題發掘',
        method: 'SPIN 銷售法',
        chapter: '第二章：問題發掘技術',
        condition: () => customerMessage.includes('問題') || customerMessage.includes('困擾'),
        reason: '深入挖掘客戶痛點'
      },
      {
        technique: '痛點發掘',
        method: 'Sandler 銷售法',
        chapter: '第三章：痛點發掘技術',
        condition: () => customerMessage.includes('痛') || customerMessage.includes('難'),
        reason: '發掘客戶情感痛點'
      }
    ],
    presentation: [
      {
        technique: '價值展示',
        method: '直線銷售法',
        chapter: '第四章：價值展示技巧',
        condition: () => true,
        reason: '展現產品價值，突出客戶利益'
      },
      {
        technique: '定制方案',
        method: '解決方案銷售法',
        chapter: '第三章：定制化解決方案',
        condition: () => customerMessage.includes('需要') || customerMessage.includes('要求'),
        reason: '提供客製化解決方案'
      }
    ],
    objection: [
      {
        technique: '異議處理',
        method: '直線銷售法',
        chapter: '第五章：異議處理與反駁',
        condition: () => customerMessage.includes('但是') || customerMessage.includes('不過'),
        reason: '處理客戶疑慮，重建信心'
      },
      {
        technique: '挑戰現狀',
        method: '挑戰者銷售法',
        chapter: '第三章：控制銷售對話',
        condition: () => customerMessage.includes('考慮') || customerMessage.includes('比較'),
        reason: '挑戰客戶現有觀念'
      }
    ],
    closing: [
      {
        technique: '締結成交',
        method: '直線銷售法',
        chapter: '第六章：循環締結技術',
        condition: () => true,
        reason: '引導客戶做出購買決定'
      },
      {
        technique: '量化指標',
        method: 'MEDDIC 銷售法',
        chapter: '第一章：量化指標建立',
        condition: () => customerMessage.includes('價值') || customerMessage.includes('效益'),
        reason: '量化投資回報，促成決策'
      }
    ]
  };

  const currentStageSuggestions = stageBasedSuggestions[currentStage] || [];
  
  for (const suggestion of currentStageSuggestions) {
    if (suggestion.condition()) {
      suggestions.push({
        technique: suggestion.technique,
        method: suggestion.method,
        chapter: suggestion.chapter,
        suggestedResponse: generateSuggestedResponse(suggestion.technique, customerMessage),
        reason: suggestion.reason
      });
    }
  }

  return suggestions.slice(0, 3); // 返回最多3個建議
}

// 新增：生成建議回應
function generateSuggestedResponse(technique: string, customerMessage: string): string {
  const responseTemplates: Record<string, string[]> = {
    '權威性建立': [
      '我在這個領域有超過X年的經驗，幫助過許多類似的客戶',
      '我們公司是業界領先的',
      '根據我們服務過的數百家客戶經驗'
    ],
    '融洽關係': [
      '我完全理解您的想法',
      '很多客戶一開始也有類似的考慮',
      '我們有共同的關注點'
    ],
    '狀況問題': [
      '能否請您分享一下目前的情況',
      '您現在是如何處理這個問題的',
      '您目前使用的是什麼解決方案'
    ],
    '問題發掘': [
      '在這個過程中您遇到了什麼挑戰',
      '什麼是您最大的困擾',
      '這個問題對您的影響有多大'
    ],
    '價值展示': [
      '這個解決方案的好處是',
      '您可以從中獲得的價值包括',
      '這將為您節省'
    ],
    '異議處理': [
      '我理解您的顧慮，讓我澄清一下',
      '這是個很好的問題，其實',
      '換個角度來看'
    ]
  };

  const templates = responseTemplates[technique] || ['根據情況靈活回應'];
  return templates[Math.floor(Math.random() * templates.length)];
}

// 生成智能分析提示
export function generateAnalysisPrompt(conversationText: string): string {
  const detectedTechniques = analyzeConversationTechniques(conversationText);
  
  let prompt = `請分析以下銷售對話，並根據檢測到的銷售技巧提供建議：

對話內容：
${conversationText}

檢測到的銷售技巧：
${detectedTechniques.map(t => 
  `- ${t.technique} (${t.method} - ${t.chapter}) - 信心度: ${(t.confidence * 100).toFixed(0)}%`
).join('\n')}

請基於以上檢測結果，在您的回應中明確標註每個建議的理論來源。格式要求：
- coach_tip: 包含具體的改進建議
- theory_source: 明確標註「${detectedTechniques[0]?.method} - ${detectedTechniques[0]?.chapter}」格式

請針對檢測到的技巧進行深度分析並提供改進建議。`;

  return prompt;
}

export function getAllSalesMethods(): SalesMethod[] {
  return Object.values(SALES_METHODS);
}

export function getSalesMethodsByCategory(category: 'b2b' | 'b2c' | 'complex' | 'all' = 'all'): SalesMethod[] {
  const methods = getAllSalesMethods();
  
  switch (category) {
    case 'b2b':
      return methods.filter(m => ['spin', 'challenger', 'meddic', 'solution'].includes(m.id));
    case 'b2c':
      return methods.filter(m => ['sls', 'sandler'].includes(m.id));
    case 'complex':
      return methods.filter(m => ['meddic', 'solution', 'challenger'].includes(m.id));
    default:
      return methods;
  }
}
