// 對話引擎核心 - 角色扮演對話控制
import { OpenAI } from 'openai';
import { 
  DialogueRequest, 
  DialogueResponse, 
  CustomerProfile, 
  DialogueContext,
  ConversationTurn,
  AIAnalysis
} from '@/types/dialogue';
import { SalesTechnique, TechniqueNode, TechniqueAnalysis } from '@/types/sales-technique';
import { RAGResult } from '@/types/rag';
import { SalesSimulationConfig, CustomerRolePresets } from '@/config/sales-sim';
import { CustomerRoleService } from './customer-role';
import { TechniqueAnalyzer } from './technique-analyzer';
import { RAGCoreService } from '../rag/rag-core';

export class DialogueEngine {
  private openai: OpenAI;
  private customerRoleService: CustomerRoleService;
  private techniqueAnalyzer: TechniqueAnalyzer;
  private ragService: RAGCoreService;
  private sessions: Map<string, DialogueContext> = new Map();

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.customerRoleService = new CustomerRoleService();
    this.techniqueAnalyzer = new TechniqueAnalyzer();
    this.ragService = new RAGCoreService();
  }

  /**
   * 處理對話輪次
   */
  async processDialogue(request: DialogueRequest): Promise<DialogueResponse> {
    const startTime = Date.now();
    
    try {
      // 1. 獲取或創建對話上下文
      const context = this.getOrCreateContext(request.sessionId, request.customerProfile);
      
      // 2. 記錄銷售人員的發言
      this.addConversationTurn(context, {
        id: this.generateId('turn'),
        speaker: 'salesperson',
        message: request.message,
        timestamp: Date.now(),
        techniqueUsed: request.selectedTechnique,
      });

      // 3. 分析銷售話術
      const techniqueAnalysis = await this.techniqueAnalyzer.analyzeTechnique(
        request.message,
        request.selectedTechnique,
        context
      );

      // 4. RAG 檢索相關產品資訊
      const ragResults = await this.performRAGSearch(request.message, context);

      // 5. 生成客戶回應
      const customerResponse = await this.generateCustomerResponse(
        request,
        context,
        ragResults,
        techniqueAnalysis
      );

      // 6. 記錄客戶回應
      this.addConversationTurn(context, {
        id: this.generateId('turn'),
        speaker: 'customer',
        message: customerResponse.message,
        timestamp: Date.now(),
        ragSources: ragResults.map(r => r.source.filename),
      });

      // 7. 更新對話狀態
      this.updateDialogueState(context, techniqueAnalysis, customerResponse);

      // 8. 生成下一步建議
      const nextSuggestions = await this.generateNextSuggestions(
        context,
        techniqueAnalysis,
        request.selectedTechnique
      );

      // 9. 構建回應
      const response: DialogueResponse = {
        customerReply: customerResponse.message,
        aiAnalysis: customerResponse.analysis,
        ragResults,
        techniqueNode: {
          id: this.generateId('technique'),
          technique: request.selectedTechnique,
          stage: context.salesStage,
          description: techniqueAnalysis.reasoning,
          keyPoints: techniqueAnalysis.usage.keyPhrases,
          expectedOutcome: this.getExpectedOutcome(request.selectedTechnique, context.salesStage),
          nextSteps: nextSuggestions,
          effectiveness: techniqueAnalysis.effectiveness,
          confidence: techniqueAnalysis.confidence,
        },
        nextSuggestions,
        sessionId: request.sessionId,
        timestamp: Date.now(),
      };

      return response;
    } catch (error) {
      throw new Error(`Dialogue processing failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * 獲取或創建對話上下文
   */
  private getOrCreateContext(sessionId: string, customerProfile: CustomerProfile): DialogueContext {
    let context = this.sessions.get(sessionId);
    
    if (!context) {
      context = {
        conversationHistory: [],
        customerMood: 'neutral',
        productContext: {
          productId: 'default',
          name: '示範產品',
          category: '軟體解決方案',
          keyFeatures: ['功能強大', '易於使用', '高度客製化'],
          benefits: ['提升效率', '降低成本', '改善流程'],
          pricingTier: 'enterprise',
        },
        salesStage: 'prospecting',
      };
      this.sessions.set(sessionId, context);
    }
    
    return context;
  }

  /**
   * 添加對話輪次
   */
  private addConversationTurn(context: DialogueContext, turn: ConversationTurn): void {
    context.conversationHistory.push(turn);
    
    // 限制歷史記錄長度
    if (context.conversationHistory.length > SalesSimulationConfig.dialogue.maxTurns * 2) {
      context.conversationHistory = context.conversationHistory.slice(-SalesSimulationConfig.dialogue.maxTurns);
    }
  }

  /**
   * 執行 RAG 搜索
   */
  private async performRAGSearch(message: string, context: DialogueContext): Promise<RAGResult[]> {
    try {
      const ragResponse = await this.ragService.search({
        query: message,
        sessionId: 'dialogue_context',
        topK: SalesSimulationConfig.rag.topK,
        minScore: SalesSimulationConfig.rag.minScore,
      });
      
      return ragResponse.results;
    } catch (error) {
      console.warn('RAG search failed, continuing without product context:', error);
      return [];
    }
  }

  /**
   * 生成客戶回應
   */
  private async generateCustomerResponse(
    request: DialogueRequest,
    context: DialogueContext,
    ragResults: RAGResult[],
    techniqueAnalysis: TechniqueAnalysis
  ): Promise<{ message: string; analysis: AIAnalysis }> {
    
    // 構建客戶角色提示
    const customerPrompt = this.buildCustomerPrompt(
      request.customerProfile,
      context,
      ragResults,
      techniqueAnalysis
    );

    // 生成回應
    const completion = await this.openai.chat.completions.create({
      model: SalesSimulationConfig.openai.model,
      messages: [
        {
          role: 'system',
          content: customerPrompt.systemPrompt
        },
        {
          role: 'user',
          content: customerPrompt.userPrompt
        }
      ],
      max_tokens: SalesSimulationConfig.openai.maxTokens,
      temperature: SalesSimulationConfig.openai.temperature,
    });

    const response = completion.choices[0]?.message?.content || '';
    
    // 分析客戶回應
    const analysis = await this.analyzeCustomerResponse(
      response,
      request.customerProfile,
      techniqueAnalysis
    );

    return {
      message: response,
      analysis,
    };
  }

  /**
   * 構建客戶提示
   */
  private buildCustomerPrompt(
    customerProfile: CustomerProfile,
    context: DialogueContext,
    ragResults: RAGResult[],
    techniqueAnalysis: TechniqueAnalysis
  ) {
    const conversationHistory = context.conversationHistory
      .slice(-6) // 最近 6 輪對話
      .map(turn => `${turn.speaker === 'salesperson' ? '銷售員' : '客戶'}: ${turn.message}`)
      .join('\n');

    const productInfo = ragResults.length > 0 
      ? `\n相關產品資訊:\n${ragResults.map(r => r.content).join('\n')}`
      : '';

    const systemPrompt = `你正在扮演一位${customerProfile.industry}行業的${customerProfile.role}。

你的背景特徵:
- 行業: ${customerProfile.industry}
- 職位: ${customerProfile.role}
- 痛點: ${customerProfile.painPoints.join(', ')}
- 預算等級: ${customerProfile.budget}
- 決策風格: ${customerProfile.decisionMakingStyle}
- 溝通風格: ${customerProfile.communicationStyle}
- 常見異議: ${customerProfile.objections.join(', ')}

當前情緒狀態: ${context.customerMood}
銷售階段: ${context.salesStage}

行為準則:
1. 保持角色一致性，不要忘記你的背景和特徵
2. 根據你的決策風格和溝通風格回應
3. 可以提出質疑、拒絕或要求澄清
4. 可以根據情況改變話題或提出新問題
5. 展現真實的商業決策考量
6. 使用符合你職位和行業的專業術語

話術分析結果:
- 使用技巧: ${techniqueAnalysis.technique}
- 效果評估: ${techniqueAnalysis.effectiveness}/1.0
- 關鍵詞: ${techniqueAnalysis.usage.keyPhrases.join(', ')}

請根據銷售員的話術和你的角色特徵，生成自然、真實的回應。`;

    const userPrompt = `對話歷史:
${conversationHistory}

${productInfo}

請以${customerProfile.role}的身份回應最後一句話。記住要保持角色一致性，可以表達懷疑、興趣、或提出問題。回應應該在50-150字之間。`;

    return { systemPrompt, userPrompt };
  }

  /**
   * 分析客戶回應
   */
  private async analyzeCustomerResponse(
    response: string,
    customerProfile: CustomerProfile,
    techniqueAnalysis: TechniqueAnalysis
  ): Promise<AIAnalysis> {
    // 簡化的分析，實際可以使用更複雜的 NLP
    const sentiment = this.analyzeSentiment(response);
    const engagement = this.analyzeEngagement(response);
    const objections = this.detectObjections(response, customerProfile.objections);

    return {
      confidenceScore: techniqueAnalysis.confidence,
      modelReply: response,
      reasoningProcess: `客戶回應分析: 情感傾向 ${sentiment > 0 ? '正面' : sentiment < 0 ? '負面' : '中性'}, 參與度 ${engagement}, ${objections.length > 0 ? `檢測到異議: ${objections.join(', ')}` : '無明顯異議'}`,
      hallucinationFlags: [], // 客戶回應不需要幻覺檢測
      techniqueEffectiveness: techniqueAnalysis.effectiveness,
    };
  }

  /**
   * 更新對話狀態
   */
  private updateDialogueState(
    context: DialogueContext,
    techniqueAnalysis: TechniqueAnalysis,
    customerResponse: { message: string; analysis: AIAnalysis }
  ): void {
    // 更新客戶情緒
    const sentiment = this.analyzeSentiment(customerResponse.message);
    if (sentiment > 0.3) {
      context.customerMood = 'engaged';
    } else if (sentiment < -0.3) {
      context.customerMood = 'skeptical';
    } else if (sentiment < -0.6) {
      context.customerMood = 'hostile';
    } else {
      context.customerMood = 'neutral';
    }

    // 根據話術效果更新銷售階段
    if (techniqueAnalysis.effectiveness > 0.7) {
      context.salesStage = this.getNextSalesStage(context.salesStage);
    }
  }

  /**
   * 生成下一步建議
   */
  private async generateNextSuggestions(
    context: DialogueContext,
    techniqueAnalysis: TechniqueAnalysis,
    currentTechnique: SalesTechnique
  ): Promise<string[]> {
    const suggestions: string[] = [];

    // 基於話術效果給建議
    if (techniqueAnalysis.effectiveness < 0.5) {
      suggestions.push('考慮調整話術角度，當前方法效果不佳');
      suggestions.push('嘗試了解客戶的具體顧慮');
    } else {
      suggestions.push('話術效果良好，可以繼續深入');
    }

    // 基於客戶情緒給建議
    switch (context.customerMood) {
      case 'engaged':
        suggestions.push('客戶表現出興趣，可以進入產品展示');
        break;
      case 'skeptical':
        suggestions.push('客戶有疑慮，需要提供更多證據');
        break;
      case 'hostile':
        suggestions.push('客戶抗拒，建議先建立信任關係');
        break;
      default:
        suggestions.push('繼續探索客戶需求');
    }

    // 基於銷售階段給建議
    const stageAdvice = this.getStageAdvice(context.salesStage, currentTechnique);
    suggestions.push(...stageAdvice);

    return suggestions.slice(0, 4); // 限制建議數量
  }

  // 輔助方法
  private analyzeSentiment(text: string): number {
    const positiveWords = ['好', '不錯', '有趣', '滿意', '同意', '贊成', '喜歡'];
    const negativeWords = ['不', '沒有', '困難', '問題', '擔心', '拒絕', '反對'];
    
    let score = 0;
    positiveWords.forEach(word => {
      if (text.includes(word)) score += 0.1;
    });
    negativeWords.forEach(word => {
      if (text.includes(word)) score -= 0.1;
    });
    
    return Math.max(-1, Math.min(1, score));
  }

  private analyzeEngagement(text: string): string {
    if (text.includes('?') || text.includes('？')) return '高';
    if (text.length > 50) return '中';
    return '低';
  }

  private detectObjections(text: string, knownObjections: string[]): string[] {
    return knownObjections.filter(objection => 
      text.toLowerCase().includes(objection.toLowerCase())
    );
  }

  private getNextSalesStage(currentStage: string): any {
    const stageOrder = ['prospecting', 'qualifying', 'presenting', 'handling-objections', 'closing', 'follow-up'];
    const currentIndex = stageOrder.indexOf(currentStage);
    if (currentIndex >= 0 && currentIndex < stageOrder.length - 1) {
      return stageOrder[currentIndex + 1];
    }
    return currentStage;
  }

  private getExpectedOutcome(technique: SalesTechnique, stage: string): string {
    const outcomes = {
      'SLS': '建立信任並找出客戶需求',
      'AIDA': '引起注意並激發興趣',
      'SPIN': '深入了解客戶情況和問題',
      'Challenger': '提供新的市場洞察',
      'FAB': '清楚傳達產品價值',
      'GPCT': '了解客戶目標和計畫',
    };
    return outcomes[technique] || '推進銷售進程';
  }

  private getStageAdvice(stage: string, technique: SalesTechnique): string[] {
    const stageAdvice: Record<string, string[]> = {
      'prospecting': ['探索客戶背景', '建立初步聯繫'],
      'qualifying': ['確認決策權', '了解預算範圍'],
      'presenting': ['展示產品價值', '針對痛點說明'],
      'handling-objections': ['處理客戶疑慮', '提供解決方案'],
      'closing': ['推動決策', '確認下一步'],
      'follow-up': ['維持關係', '確保滿意度'],
    };
    return stageAdvice[stage] || ['繼續對話'];
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 清理過期會話
   */
  cleanupExpiredSessions(): void {
    const now = Date.now();
    const timeout = SalesSimulationConfig.dialogue.sessionTimeout;
    
    for (const [sessionId, context] of this.sessions.entries()) {
      const lastActivity = context.conversationHistory.length > 0 
        ? context.conversationHistory[context.conversationHistory.length - 1].timestamp
        : 0;
      
      if (now - lastActivity > timeout) {
        this.sessions.delete(sessionId);
      }
    }
  }

  /**
   * 獲取會話統計
   */
  getSessionStats(): { activeSessions: number; totalTurns: number } {
    let totalTurns = 0;
    for (const context of this.sessions.values()) {
      totalTurns += context.conversationHistory.length;
    }
    
    return {
      activeSessions: this.sessions.size,
      totalTurns,
    };
  }
}
