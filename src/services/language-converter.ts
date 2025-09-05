/**
 * 語言轉換服務 - 支援中英文互轉
 * 處理行業、分類、標籤等的中英文對應
 */

export interface LanguageMapping {
  zh: string;
  en: string;
}

export class LanguageConverterService {
  // 行業映射
  private static readonly INDUSTRY_MAPPING: Record<string, LanguageMapping> = {
    insurance: { zh: '保險', en: 'insurance' },
    technology: { zh: '科技', en: 'technology' },
    manufacturing: { zh: '製造', en: 'manufacturing' },
    real_estate: { zh: '房地產', en: 'real_estate' },
    finance: { zh: '金融', en: 'finance' },
    healthcare: { zh: '醫療', en: 'healthcare' },
    education: { zh: '教育', en: 'education' },
    retail: { zh: '零售', en: 'retail' }
  };

  // 分類映射
  private static readonly CATEGORY_MAPPING: Record<string, LanguageMapping> = {
    script: { zh: '話術', en: 'script' },
    objection: { zh: '客戶異議處理', en: 'objection' },
    scenario: { zh: '情境模擬', en: 'scenario' },
    success_case: { zh: '成功案例', en: 'success_case' },
    product_intro: { zh: '產品介紹', en: 'product_intro' },
    sales_skill: { zh: '銷售技巧', en: 'sales_skill' },
    customer_relation: { zh: '客戶關係', en: 'customer_relation' },
    negotiation: { zh: '談判技巧', en: 'negotiation' }
  };

  // 標籤映射
  private static readonly TAG_MAPPING: Record<string, LanguageMapping> = {
    '保險': { zh: '保險', en: 'insurance' },
    '異議': { zh: '異議', en: 'objection' },
    '銷售技巧': { zh: '銷售技巧', en: 'sales_skill' },
    '價格': { zh: '價格', en: 'price' },
    '價值主張': { zh: '價值主張', en: 'value_proposition' },
    '客戶': { zh: '客戶', en: 'customer' },
    '產品': { zh: '產品', en: 'product' },
    '服務': { zh: '服務', en: 'service' },
    '建立信任': { zh: '建立信任', en: 'trust_building' },
    '開場白': { zh: '開場白', en: 'opening' },
    '收尾': { zh: '收尾', en: 'closing' },
    'ROI': { zh: 'ROI', en: 'roi' },
    'SaaS': { zh: 'SaaS', en: 'saas' }
  };

  // 檢測文本語言
  static detectLanguage(text: string): 'zh' | 'en' | 'mixed' {
    const chineseRegex = /[\u4e00-\u9fff]/;
    const englishRegex = /[a-zA-Z]/;
    
    const hasChinese = chineseRegex.test(text);
    const hasEnglish = englishRegex.test(text);
    
    if (hasChinese && hasEnglish) return 'mixed';
    if (hasChinese) return 'zh';
    if (hasEnglish) return 'en';
    return 'zh'; // 默認中文
  }

  // 轉換行業名稱
  static convertIndustry(value: string, targetLang: 'zh' | 'en'): string {
    // 先查找精確匹配
    for (const [key, mapping] of Object.entries(this.INDUSTRY_MAPPING)) {
      if (mapping.zh === value || mapping.en === value || key === value) {
        return mapping[targetLang];
      }
    }
    
    // 模糊匹配
    const lowerValue = value.toLowerCase();
    for (const [key, mapping] of Object.entries(this.INDUSTRY_MAPPING)) {
      if (mapping.zh.includes(value) || mapping.en.toLowerCase().includes(lowerValue)) {
        return mapping[targetLang];
      }
    }
    
    return value; // 如果找不到映射，返回原值
  }

  // 轉換分類名稱
  static convertCategory(value: string, targetLang: 'zh' | 'en'): string {
    for (const [key, mapping] of Object.entries(this.CATEGORY_MAPPING)) {
      if (mapping.zh === value || mapping.en === value || key === value) {
        return mapping[targetLang];
      }
    }
    
    // 模糊匹配
    const lowerValue = value.toLowerCase();
    for (const [key, mapping] of Object.entries(this.CATEGORY_MAPPING)) {
      if (mapping.zh.includes(value) || mapping.en.toLowerCase().includes(lowerValue)) {
        return mapping[targetLang];
      }
    }
    
    return value;
  }

  // 轉換標籤數組
  static convertTags(tags: string[], targetLang: 'zh' | 'en'): string[] {
    return tags.map(tag => {
      for (const [key, mapping] of Object.entries(this.TAG_MAPPING)) {
        if (mapping.zh === tag || mapping.en === tag || key === tag) {
          return mapping[targetLang];
        }
      }
      return tag; // 如果找不到映射，保持原值
    });
  }

  // 智能轉換：根據輸入自動判斷目標語言
  static smartConvert(value: string, type: 'industry' | 'category'): { zh: string; en: string } {
    const mapping = type === 'industry' ? this.INDUSTRY_MAPPING : this.CATEGORY_MAPPING;
    
    for (const [key, langMapping] of Object.entries(mapping)) {
      if (langMapping.zh === value || langMapping.en === value || key === value) {
        return langMapping;
      }
    }
    
    // 如果找不到，返回原值
    return { zh: value, en: value };
  }

  // 獲取所有支持的行業
  static getAllIndustries(): { zh: string; en: string }[] {
    return Object.values(this.INDUSTRY_MAPPING);
  }

  // 獲取所有支持的分類
  static getAllCategories(): { zh: string; en: string }[] {
    return Object.values(this.CATEGORY_MAPPING);
  }

  // 獲取所有支持的標籤
  static getAllTags(): { zh: string; en: string }[] {
    return Object.values(this.TAG_MAPPING);
  }

  // 標準化搜索關鍵詞（支持中英文）
  static normalizeSearchKeywords(query: string): string[] {
    const lang = this.detectLanguage(query);
    const keywords: string[] = [];
    
    // 基本分詞
    const basicKeywords = query.trim().split(/\s+|[，,、]/);
    keywords.push(...basicKeywords);
    
    // 如果包含中文，嘗試轉換為英文
    if (lang === 'zh' || lang === 'mixed') {
      basicKeywords.forEach(keyword => {
        // 檢查是否為已知的中文標籤
        for (const [key, mapping] of Object.entries(this.TAG_MAPPING)) {
          if (mapping.zh.includes(keyword) && mapping.en !== mapping.zh) {
            keywords.push(mapping.en);
          }
        }
      });
    }
    
    // 如果包含英文，嘗試轉換為中文
    if (lang === 'en' || lang === 'mixed') {
      basicKeywords.forEach(keyword => {
        for (const [key, mapping] of Object.entries(this.TAG_MAPPING)) {
          if (mapping.en.toLowerCase().includes(keyword.toLowerCase()) && mapping.zh !== mapping.en) {
            keywords.push(mapping.zh);
          }
        }
      });
    }
    
    return [...new Set(keywords)]; // 去重
  }

  // 生成雙語向量關鍵詞
  static generateBilingualVector(text: string): string[] {
    const lang = this.detectLanguage(text);
    const allKeywords: string[] = [];
    
    // 基本分詞
    const words = text.split(/[\s\n\r，,。.！!？?、；;：:]+/).filter(w => w.trim());
    allKeywords.push(...words);
    
    // 添加雙向標籤映射 - 更精確的匹配
    words.forEach(word => {
      const lowerWord = word.toLowerCase();
      
      for (const [key, mapping] of Object.entries(this.TAG_MAPPING)) {
        // 精確匹配或包含匹配
        if (
          mapping.zh === word || 
          mapping.en.toLowerCase() === lowerWord ||
          mapping.zh.includes(word) || 
          mapping.en.toLowerCase().includes(lowerWord) ||
          word.includes(mapping.zh) ||
          lowerWord.includes(mapping.en.toLowerCase())
        ) {
          allKeywords.push(mapping.zh);
          allKeywords.push(mapping.en);
        }
      }
    });
    
    // 特別處理常見的複合詞
    const compoundTerms = {
      'price objection': ['價格', '異議', '價格異議'],
      'customer service': ['客戶', '服務', '客戶服務'],
      'sales skill': ['銷售', '技巧', '銷售技巧'],
      'value proposition': ['價值', '主張', '價值主張'],
      '價格異議': ['price', 'objection', 'price objection'],
      '客戶服務': ['customer', 'service', 'customer service'],
      '銷售技巧': ['sales', 'skill', 'sales skill'],
      '價值主張': ['value', 'proposition', 'value proposition']
    };
    
    // 檢查複合詞匹配
    const textLower = text.toLowerCase();
    for (const [compound, translations] of Object.entries(compoundTerms)) {
      if (textLower.includes(compound.toLowerCase()) || text.includes(compound)) {
        allKeywords.push(...translations);
      }
    }
    
    // 返回去重後的關鍵詞
    return [...new Set(allKeywords.filter(w => w.trim()))];
  }
}
