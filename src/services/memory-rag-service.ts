/**
 * 內存 RAG 服務 - 用於演示和測試
 * 不需要外部數據庫，直接使用內存存儲
 * 支援中英文通用轉換
 */

import { KnowledgeItem, RAGSearchParams, RAGSearchResult } from './rag-service';
import { LanguageConverterService } from './language-converter';

export class MemoryRAGService {
  private knowledge: Map<string, KnowledgeItem[]> = new Map();
  private vectorCache: Map<string, number[]> = new Map();
  private nextId: number = 1;

  constructor() {
    this.initializeBasicData();
  }

  // 初始化基礎數據
  private initializeBasicData() {
    const basicData: Array<Omit<KnowledgeItem, 'id'>> = [
      {
        content: '客戶說「我已經有保險了」時，要先認同客戶的保險意識，然後引導分析現有保障的完整性。話術：「很好，您很有保險意識！不過我想請教一下，您現在的保險主要保障哪些風險？醫療、意外、還是壽險？」',
        metadata: {
          industry: '保險',
          category: '客戶異議處理',
          tags: ['已有保險', '異議處理', '探索需求'],
          source: 'system',
          effectiveness_score: 0.85,
          created_at: new Date(),
          updated_at: new Date()
        }
      },
      {
        content: '保險銷售開場黃金30秒：建立專業形象 → 說明拜訪目的 → 創造價值期待。範例：「王先生您好，我是XX保險的資深顧問張專員。今天來是想為您做一個完整的風險評估，很多客戶都發現原來自己的保障有盲點，只需要15分鐘就能幫您檢查...」',
        metadata: {
          industry: '保險',
          category: '銷售技巧',
          tags: ['開場白', '建立信任', '價值陳述'],
          source: 'real_case',
          effectiveness_score: 0.92,
          created_at: new Date(),
          updated_at: new Date()
        }
      },
      {
        content: 'SaaS product demo DEMO method: Discover (identify needs) → Explain (solution) → Measure (quantify value) → Optimize (decision). Customers care most about ROI, calculate time savings first, then show features.',
        metadata: {
          industry: 'technology',
          category: 'product_intro',
          tags: ['產品演示', 'ROI計算', 'SaaS銷售'],
          source: 'system',
          effectiveness_score: 0.88,
          created_at: new Date(),
          updated_at: new Date()
        }
      }
    ];

    basicData.forEach(item => {
      this.addKnowledge(item);
    });

    console.log(`✅ 初始化完成，載入了 ${basicData.length} 個知識項目`);
  }

  // 添加知識項目
  addKnowledge(item: Omit<KnowledgeItem, 'id'>): string {
    const id = `${item.metadata.industry}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    
    const knowledgeItem: KnowledgeItem = {
      id,
      content: item.content,
      metadata: {
        ...item.metadata,
        created_at: item.metadata.created_at || new Date(),
        updated_at: new Date()
      }
    };

    // 標準化行業名稱
    const normalizedIndustry = LanguageConverterService.convertIndustry(item.metadata.industry, 'zh');
    knowledgeItem.metadata.industry = normalizedIndustry;

    // 按行業分類存儲
    const industry = normalizedIndustry;
    if (!this.knowledge.has(industry)) {
      this.knowledge.set(industry, []);
    }
    
    this.knowledge.get(industry)!.push(knowledgeItem);
    
    // 生成簡單的向量表示（基於關鍵詞）
    this.vectorCache.set(id, this.generateSimpleVector(item.content));
    
    return id;
  }

  // 搜索相似內容（支援中英文）
  async searchSimilar(params: RAGSearchParams): Promise<RAGSearchResult> {
    const startTime = Date.now();
    const { query, industry, category, limit = 10, similarity_threshold = 0.5 } = params;
    
    console.log(`🔍 搜索參數: query="${query}", industry="${industry}", category="${category}", threshold=${similarity_threshold}`);
    
    // 使用語言轉換器處理行業和分類
    const normalizedIndustry = LanguageConverterService.convertIndustry(industry, 'zh');
    const normalizedCategory = category ? LanguageConverterService.convertCategory(category, 'zh') : undefined;
    
    console.log(`🌐 語言轉換: ${industry} -> ${normalizedIndustry}, ${category} -> ${normalizedCategory}`);
    
    let items: KnowledgeItem[] = [];
    
    // 嘗試多種行業匹配策略
    const industryVariations = [
      industry,
      normalizedIndustry,
      LanguageConverterService.convertIndustry(industry, 'en')
    ].filter((v, i, arr) => arr.indexOf(v) === i); // 去重
    
    for (const industryVar of industryVariations) {
      if (this.knowledge.has(industryVar)) {
        items = [...this.knowledge.get(industryVar)!];
        console.log(`📚 找到 ${items.length} 個 ${industryVar} 行業的項目`);
        break;
      }
    }
    
    if (items.length === 0) {
      console.log(`⚠️ 沒有找到任何行業數據`);
      console.log(`📋 可用行業: ${Array.from(this.knowledge.keys()).join(', ')}`);
    }
    
    // 如果指定了類別，進行過濾
    if (normalizedCategory) {
      const beforeFilter = items.length;
      items = items.filter(item => 
        item.metadata.category === normalizedCategory || 
        item.metadata.category === category
      );
      console.log(`🏷️ 類別過濾: ${beforeFilter} -> ${items.length} 項目`);
    }
    
    // 使用雙語搜索關鍵詞
    const searchKeywords = LanguageConverterService.normalizeSearchKeywords(query);
    console.log(`🔍 搜索關鍵詞: [${searchKeywords.join(', ')}]`);
    
    // 生成查詢向量
    const queryVector = this.generateSimpleVector(query);
    console.log(`🔢 查詢向量長度: ${queryVector.length}, 前5個值: [${queryVector.slice(0, 5).map(v => v.toFixed(3)).join(', ')}]`);
    
    // 計算相似度並排序
    const scoredItems = items.map(item => {
      const itemVector = this.vectorCache.get(item.id) || [];
      const similarity = this.calculateSimilarity(queryVector, itemVector);
      console.log(`📊 項目 ${item.id} 相似度: ${similarity.toFixed(6)} (向量長度: ${itemVector.length})`);
      return {
        ...item,
        similarity
      };
    }).filter(item => {
      const passed = item.similarity >= similarity_threshold;
      console.log(`✅ 項目 ${item.id} ${passed ? '通過' : '未通過'} 閾值檢查 (${item.similarity.toFixed(6)} >= ${similarity_threshold})`);
      return passed;
    }).sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
    
    const searchTime = Date.now() - startTime;
    console.log(`⏱️ 搜索完成，耗時 ${searchTime}ms，返回 ${scoredItems.length} 個結果`);
    
    return {
      items: scoredItems.map(item => ({
        id: item.id,
        content: item.content,
        similarity_score: item.similarity,
        metadata: {
          ...item.metadata,
          effectiveness_score: item.metadata.effectiveness_score || item.similarity
        }
      })),
      total_count: scoredItems.length,
      search_time_ms: searchTime
    };
  }

  // 生成簡單的向量表示（支援中英文雙語）
  private generateSimpleVector(text: string): number[] {
    console.log(`🔤 開始生成向量: "${text.substring(0, 50)}..."`);
    
    // 使用語言轉換器進行雙語分詞
    const bilingualWords = LanguageConverterService.generateBilingualVector(text);
    console.log(`🌐 雙語分詞結果: [${bilingualWords.slice(0, 10).join(', ')}${bilingualWords.length > 10 ? '...' : ''}] (共${bilingualWords.length}個詞)`);
    
    const wordCount = new Map<string, number>();
    
    // 計算詞頻
    for (const word of bilingualWords) {
      wordCount.set(word, (wordCount.get(word) || 0) + 1);
    }
    
    console.log(`📊 詞頻統計: ${JSON.stringify(Object.fromEntries(Array.from(wordCount.entries()).slice(0, 5)))}`);
    
    // 創建雙語詞彙表（配對版本）
    const bilingualVocabulary = [
      // 配對的雙語詞彙 - 中英文相關詞彙放在一起
      '客戶', 'customer',
      '銷售', 'sales', 
      '產品', 'product',
      '服務', 'service',
      '價格', 'price',
      '質量', 'quality',
      '保險', 'insurance',
      '技術', 'technology',
      '房地產', 'real_estate',
      '製造', 'manufacturing',
      '開場', 'opening',
      '建立', 'build',
      '信任', 'trust',
      '需求', 'need',
      '價值', 'value',
      '異議', 'objection',
      '處理', 'handling',
      '成交', 'closing',
      '跟進', 'follow',
      '關係', 'relationship',
      '專業', 'professional',
      '經驗', 'experience',
      '成功', 'success',
      '案例', 'case',
      '效果', 'effect',
      '投資', 'investment',
      '回報', 'return',
      '風險', 'risk',
      '機會', 'opportunity',
      '決策', 'decision',
      // 複合詞彙
      '客戶異議處理', 'objection_handling',
      '產品介紹', 'product_intro',
      '銷售技巧', 'sales_skill',
      '客戶關係', 'customer_relation',
      '價值主張', 'value_proposition',
      // 通用詞彙
      'ROI', 'SaaS', 'B2B', 'CRM', 'AI', 'demo', 'method'
    ];
    
    const vector = bilingualVocabulary.map(word => {
      // 檢查精確匹配和部分匹配
      let count = wordCount.get(word) || 0;
      
      // 如果沒有精確匹配，檢查部分匹配
      if (count === 0) {
        for (const [textWord, freq] of wordCount.entries()) {
          if (textWord.includes(word) || word.includes(textWord)) {
            count += freq * 0.5; // 部分匹配權重降低
          }
        }
      }
      
      const tf = count / Math.max(bilingualWords.length, 1); // 避免除零
      return tf;
    });
    
    // 找出非零向量值進行調試
    const nonZeroIndices = vector.map((val, idx) => val > 0 ? `${bilingualVocabulary[idx]}:${val.toFixed(3)}` : null).filter(Boolean);
    console.log(`🎯 非零向量值: [${nonZeroIndices.join(', ')}]`);
    
    return vector;
  }

  // 計算餘弦相似度
  private calculateSimilarity(vec1: number[], vec2: number[]): number {
    if (vec1.length !== vec2.length) return 0;
    
    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;
    
    for (let i = 0; i < vec1.length; i++) {
      dotProduct += vec1[i] * vec2[i];
      norm1 += vec1[i] * vec1[i];
      norm2 += vec2[i] * vec2[i];
    }
    
    const denominator = Math.sqrt(norm1) * Math.sqrt(norm2);
    return denominator === 0 ? 0 : dotProduct / denominator;
  }

  // 獲取統計信息
  getStats(): any {
    const totalItems = Array.from(this.knowledge.values()).reduce((sum, items) => sum + items.length, 0);
    const industryStats = Object.fromEntries(
      Array.from(this.knowledge.entries()).map(([industry, items]) => [industry, items.length])
    );
    
    return {
      total_items: totalItems,
      industries: Object.keys(industryStats).length,
      industry_breakdown: industryStats,
      vector_cache_size: this.vectorCache.size,
      last_updated: new Date().toISOString()
    };
  }

  // 健康檢查
  async healthCheck(): Promise<{ status: string; details: any }> {
    const stats = this.getStats();
    return {
      status: 'healthy',
      details: {
        ...stats,
        language_support: {
          enabled: true,
          languages: ['zh', 'en'],
          vocabulary_size: 65 // bilingualVocabulary.length
        }
      }
    };
  }

  // 獲取所有知識（用於調試）
  getAllKnowledge(): KnowledgeItem[] {
    const allItems: KnowledgeItem[] = [];
    for (const items of this.knowledge.values()) {
      allItems.push(...items);
    }
    return allItems;
  }
}
