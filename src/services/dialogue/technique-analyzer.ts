// 話術分析服務 - 分析和評估銷售技巧的使用效果
import { SalesTechnique, TechniqueAnalysis, TechniqueUsage } from '@/types/sales-technique';
import { DialogueContext } from '@/types/dialogue';
import { TechniqueConfigs } from '@/config/sales-sim';
import { OpenAI } from 'openai';

export class TechniqueAnalyzer {
  private openai: OpenAI;
  private techniquePatterns: Map<SalesTechnique, RegExp[]> = new Map();

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.initializeTechniquePatterns();
  }

  /**
   * 分析銷售話術的使用和效果
   */
  async analyzeTechnique(
    message: string,
    expectedTechnique: SalesTechnique,
    context: DialogueContext
  ): Promise<TechniqueAnalysis> {
    try {
      // 1. 檢測實際使用的技巧
      const detectedTechniques = await this.detectTechniques(message);
      
      // 2. 分析技巧使用情況
      const usage = this.analyzeTechniqueUsage(message, expectedTechnique);
      
      // 3. 評估效果
      const effectiveness = this.calculateEffectiveness(
        message,
        expectedTechnique,
        usage,
        context
      );
      
      // 4. 生成建議
      const suggestions = await this.generateSuggestions(
        message,
        expectedTechnique,
        usage,
        effectiveness,
        context
      );

      // 5. 推薦下一個技巧
      const nextOptimalTechnique = this.recommendNextTechnique(
        expectedTechnique,
        context,
        effectiveness
      );

      return {
        technique: expectedTechnique,
        usage,
        effectiveness,
        confidence: this.calculateConfidence(usage, detectedTechniques),
        suggestions,
        nextOptimalTechnique,
        reasoning: this.generateReasoning(usage, effectiveness, detectedTechniques),
      };
    } catch (error) {
      // 返回默認分析
      return {
        technique: expectedTechnique,
        usage: {
          detected: false,
          accuracy: 0.5,
          keyPhrases: [],
          stageAlignment: 0.5,
          contextRelevance: 0.5,
        },
        effectiveness: 0.5,
        confidence: 0.3,
        suggestions: ['建議重新組織話術內容'],
        reasoning: '分析過程中發生錯誤，使用默認評估',
      };
    }
  }

  /**
   * 檢測消息中使用的銷售技巧
   */
  private async detectTechniques(message: string): Promise<SalesTechnique[]> {
    const detectedTechniques: SalesTechnique[] = [];

    // 使用預定義模式檢測
    for (const [technique, patterns] of this.techniquePatterns.entries()) {
      for (const pattern of patterns) {
        if (pattern.test(message)) {
          detectedTechniques.push(technique);
          break;
        }
      }
    }

    // 如果模式檢測失效，使用 LLM 輔助檢測
    if (detectedTechniques.length === 0) {
      const llmDetection = await this.detectTechniquesWithLLM(message);
      detectedTechniques.push(...llmDetection);
    }

    return [...new Set(detectedTechniques)]; // 去重
  }

  /**
   * 使用 LLM 檢測技巧
   */
  private async detectTechniquesWithLLM(message: string): Promise<SalesTechnique[]> {
    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `你是銷售話術分析專家。請分析以下消息中使用了哪些銷售技巧。

可能的技巧包括：
- SLS (Straight Line Sales): 直線銷售，建立信任、找出需求、展示價值
- AIDA: 引起注意、激發興趣、建立欲望、促成行動
- SPIN: 情況、問題、暗示、需求確認問題
- Challenger: 挑戰型銷售，教育、客製化、控制
- FAB: 功能、優勢、利益說明
- GPCT: 目標、計畫、挑戰、時間線探詢

請回答檢測到的技巧名稱，用逗號分隔。如果沒有檢測到明確技巧，回答"無"。`
          },
          {
            role: 'user',
            content: `請分析這段銷售話術: "${message}"`
          }
        ],
        max_tokens: 100,
        temperature: 0.1,
      });

      const result = completion.choices[0]?.message?.content || '';
      
      if (result.includes('無')) {
        return [];
      }

      const techniques = result.split(',').map(t => t.trim()) as SalesTechnique[];
      return techniques.filter(t => ['SLS', 'AIDA', 'SPIN', 'Challenger', 'FAB', 'GPCT'].includes(t));
    } catch (error) {
      console.warn('LLM technique detection failed:', error);
      return [];
    }
  }

  /**
   * 分析技巧使用情況
   */
  private analyzeTechniqueUsage(
    message: string,
    expectedTechnique: SalesTechnique
  ): TechniqueUsage {
    const patterns = this.techniquePatterns.get(expectedTechnique) || [];
    const keyPhrases = this.extractKeyPhrases(message, expectedTechnique);
    
    // 檢測是否使用了預期技巧
    const detected = patterns.some(pattern => pattern.test(message)) || 
                     keyPhrases.length > 0;

    // 計算準確度
    const accuracy = this.calculateAccuracy(message, expectedTechnique, keyPhrases);

    // 評估階段對齊度
    const stageAlignment = this.calculateStageAlignment(message, expectedTechnique);

    // 評估語境相關性
    const contextRelevance = this.calculateContextRelevance(message, expectedTechnique);

    return {
      detected,
      accuracy,
      keyPhrases,
      stageAlignment,
      contextRelevance,
    };
  }

  /**
   * 計算話術效果
   */
  private calculateEffectiveness(
    message: string,
    technique: SalesTechnique,
    usage: TechniqueUsage,
    context: DialogueContext
  ): number {
    let effectiveness = 0;

    // 基礎分數：技巧使用正確性
    effectiveness += usage.accuracy * 0.3;

    // 階段對齊度
    effectiveness += usage.stageAlignment * 0.2;

    // 語境相關性
    effectiveness += usage.contextRelevance * 0.2;

    // 對話流暢度
    const conversationFlow = this.assessConversationFlow(message, context);
    effectiveness += conversationFlow * 0.15;

    // 客戶參與度預測
    const engagementPotential = this.predictEngagement(message, technique);
    effectiveness += engagementPotential * 0.15;

    return Math.max(0, Math.min(1, effectiveness));
  }

  /**
   * 計算信心度
   */
  private calculateConfidence(
    usage: TechniqueUsage,
    detectedTechniques: SalesTechnique[]
  ): number {
    let confidence = 0.5; // 基礎信心度

    // 如果檢測到預期技巧
    if (usage.detected) {
      confidence += 0.3;
    }

    // 根據檢測到的技巧數量調整
    if (detectedTechniques.length === 1) {
      confidence += 0.2; // 單一技巧，信心度高
    } else if (detectedTechniques.length > 1) {
      confidence -= 0.1; // 多重技巧，可能混亂
    }

    // 根據關鍵短語數量調整
    if (usage.keyPhrases.length > 2) {
      confidence += 0.1;
    }

    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * 生成改進建議
   */
  private async generateSuggestions(
    message: string,
    technique: SalesTechnique,
    usage: TechniqueUsage,
    effectiveness: number,
    context: DialogueContext
  ): Promise<string[]> {
    const suggestions: string[] = [];

    // 基於效果提供建議
    if (effectiveness < 0.5) {
      suggestions.push('建議重新調整話術結構');
      
      if (!usage.detected) {
        suggestions.push(`明確使用 ${technique} 技巧的關鍵要素`);
      }
      
      if (usage.stageAlignment < 0.5) {
        suggestions.push('話術與當前銷售階段不匹配，需要調整');
      }
    }

    // 基於技巧特性提供建議
    const techniqueAdvice = this.getTechniqueSpecificAdvice(technique, usage);
    suggestions.push(...techniqueAdvice);

    // 基於對話歷史提供建議
    const contextualAdvice = this.getContextualAdvice(context, technique);
    suggestions.push(...contextualAdvice);

    return suggestions.slice(0, 4); // 限制建議數量
  }

  /**
   * 推薦下一個最適合的技巧
   */
  private recommendNextTechnique(
    currentTechnique: SalesTechnique,
    context: DialogueContext,
    effectiveness: number
  ): SalesTechnique | undefined {
    // 如果當前技巧效果很好，可以繼續使用
    if (effectiveness > 0.7) {
      return undefined;
    }

    // 根據銷售階段推薦
    const stageRecommendations: { [key: string]: SalesTechnique[] } = {
      'prospecting': ['AIDA', 'Challenger'],
      'qualifying': ['SPIN', 'GPCT'],
      'presenting': ['FAB', 'SLS'],
      'handling-objections': ['Challenger', 'SLS'],
      'closing': ['SLS', 'AIDA'],
      'follow-up': ['GPCT', 'FAB'],
    };

    const recommendations = stageRecommendations[context.salesStage] || [];
    
    // 避免推薦當前正在使用的技巧
    const alternatives = recommendations.filter(tech => tech !== currentTechnique);
    
    return alternatives.length > 0 ? alternatives[0] : undefined;
  }

  /**
   * 生成推理說明
   */
  private generateReasoning(
    usage: TechniqueUsage,
    effectiveness: number,
    detectedTechniques: SalesTechnique[]
  ): string {
    let reasoning = '';

    if (usage.detected) {
      reasoning += '檢測到預期的銷售技巧使用。';
    } else {
      reasoning += '未明確檢測到預期的銷售技巧。';
    }

    if (detectedTechniques.length > 0) {
      reasoning += ` 識別到的技巧: ${detectedTechniques.join(', ')}。`;
    }

    if (effectiveness > 0.7) {
      reasoning += ' 話術效果良好。';
    } else if (effectiveness < 0.5) {
      reasoning += ' 話術效果有待改善。';
    } else {
      reasoning += ' 話術效果中等。';
    }

    if (usage.keyPhrases.length > 0) {
      reasoning += ` 關鍵要素: ${usage.keyPhrases.slice(0, 3).join(', ')}。`;
    }

    return reasoning;
  }

  // 輔助方法
  private initializeTechniquePatterns(): void {
    this.techniquePatterns.set('SLS', [
      /信任|可靠|專業/,
      /需求|痛點|問題/,
      /價值|效益|好處/,
      /成交|決定|購買/,
    ]);

    this.techniquePatterns.set('AIDA', [
      /注意|關注|聽說/,
      /有趣|感興趣|好奇/,
      /想要|渴望|需要/,
      /行動|開始|立即/,
    ]);

    this.techniquePatterns.set('SPIN', [
      /目前|現在|當前.*情況/,
      /問題|困難|挑戰/,
      /影響|後果|結果/,
      /如果.*會.*嗎/,
    ]);

    this.techniquePatterns.set('Challenger', [
      /您可能不知道|大多數人認為|實際上/,
      /讓我分享|根據我們的經驗/,
      /這個洞察|這個觀點/,
    ]);

    this.techniquePatterns.set('FAB', [
      /功能|特色|特點/,
      /優勢|優點|好處/,
      /對您意味著|為您帶來/,
    ]);

    this.techniquePatterns.set('GPCT', [
      /目標|目的|想要達到/,
      /計畫|打算|準備/,
      /挑戰|阻礙|困難/,
      /時間|期限|何時/,
    ]);
  }

  private extractKeyPhrases(message: string, technique: SalesTechnique): string[] {
    const patterns = this.techniquePatterns.get(technique) || [];
    const keyPhrases: string[] = [];

    for (const pattern of patterns) {
      const matches = message.match(pattern);
      if (matches) {
        keyPhrases.push(matches[0]);
      }
    }

    return keyPhrases;
  }

  private calculateAccuracy(
    message: string,
    technique: SalesTechnique,
    keyPhrases: string[]
  ): number {
    const config = TechniqueConfigs[technique];
    if (!config) return 0.5;

    let accuracy = 0;
    
    // 檢查關鍵短語數量
    const expectedPhrases = config.keyMetrics?.length || 3;
    accuracy += Math.min(keyPhrases.length / expectedPhrases, 1) * 0.5;

    // 檢查消息長度合理性
    const messageLength = message.length;
    if (messageLength > 20 && messageLength < 200) {
      accuracy += 0.3;
    }

    // 檢查問句使用（某些技巧需要問句）
    if (['SPIN', 'GPCT'].includes(technique)) {
      if (message.includes('?') || message.includes('？')) {
        accuracy += 0.2;
      }
    }

    return Math.max(0, Math.min(1, accuracy));
  }

  private calculateStageAlignment(message: string, technique: SalesTechnique): number {
    // 簡化的階段對齊計算
    const stageKeywords = {
      prospecting: ['介紹', '認識', '了解', '背景'],
      qualifying: ['預算', '決策', '權限', '需求'],
      presenting: ['功能', '產品', '解決方案', '演示'],
      'handling-objections': ['但是', '擔心', '疑慮', '問題'],
      closing: ['決定', '簽約', '開始', '下一步'],
    };

    let alignment = 0.5; // 基礎對齊度
    
    // 這裡可以根據更複雜的邏輯來計算
    // 暫時返回基礎值
    return alignment;
  }

  private calculateContextRelevance(message: string, technique: SalesTechnique): number {
    // 簡化的語境相關性計算
    let relevance = 0.5;
    
    // 檢查消息是否包含業務相關詞彙
    const businessTerms = ['解決方案', '效率', '成本', '投資', '回報', '價值'];
    const foundTerms = businessTerms.filter(term => message.includes(term));
    relevance += foundTerms.length * 0.1;

    return Math.max(0, Math.min(1, relevance));
  }

  private assessConversationFlow(message: string, context: DialogueContext): number {
    // 評估對話流暢度
    if (context.conversationHistory.length === 0) return 0.8;

    const lastTurn = context.conversationHistory[context.conversationHistory.length - 1];
    if (lastTurn.speaker === 'customer') {
      // 檢查是否合理回應了客戶的問題或關切
      // 簡化實現
      return 0.7;
    }

    return 0.6;
  }

  private predictEngagement(message: string, technique: SalesTechnique): number {
    // 預測客戶參與度
    let engagement = 0.5;

    // 問句通常能提高參與度
    if (message.includes('?') || message.includes('？')) {
      engagement += 0.2;
    }

    // 個人化內容
    if (message.includes('您') || message.includes('你')) {
      engagement += 0.1;
    }

    // 具體數字或事實
    if (/\d+/.test(message)) {
      engagement += 0.1;
    }

    return Math.max(0, Math.min(1, engagement));
  }

  private getTechniqueSpecificAdvice(technique: SalesTechnique, usage: TechniqueUsage): string[] {
    const advice: { [key in SalesTechnique]: string[] } = {
      SLS: ['建立更強的信任關係', '明確客戶需求', '強調產品價值'],
      AIDA: ['使用更吸引人的開場', '增加互動元素', '清晰的行動呼籲'],
      SPIN: ['多使用開放式問題', '深入探討影響', '引導至解決方案'],
      Challenger: ['提供行業洞察', '挑戰客戶假設', '展示專業性'],
      FAB: ['清楚說明功能', '強調獨特優勢', '連結具體利益'],
      GPCT: ['了解具體目標', '探討實施計畫', '識別潛在挑戰'],
    };

    return advice[technique] || [];
  }

  private getContextualAdvice(context: DialogueContext, technique: SalesTechnique): string[] {
    const advice: string[] = [];

    // 根據客戶情緒提供建議
    switch (context.customerMood) {
      case 'skeptical':
        advice.push('提供更多證據和案例');
        break;
      case 'engaged':
        advice.push('加快銷售進程');
        break;
      case 'hostile':
        advice.push('先緩解客戶的顧慮');
        break;
    }

    return advice;
  }
}
