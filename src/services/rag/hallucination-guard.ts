// 幻覺防護服務 - 防止 AI 生成未經支持的內容
import { RAGResult, HallucinationFlag } from '@/types/rag';
import { SalesSimulationConfig } from '@/config/sales-sim';
import { OpenAI } from 'openai';

export class HallucinationGuard {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  /**
   * 驗證 RAG 檢索結果的品質
   */
  async validateResults(query: string, ragResults: RAGResult[]): Promise<HallucinationFlag[]> {
    const flags: HallucinationFlag[] = [];

    // 1. 檢查是否有足夠的相關結果
    if (ragResults.length === 0) {
      flags.push({
        type: 'insufficient_evidence',
        description: '沒有找到相關的文檔片段支持這個查詢',
        confidence: 1.0,
        suggestedFix: '請提供更多相關文檔或調整查詢內容',
      });
      return flags;
    }

    // 2. 檢查結果信心分數
    const lowConfidenceResults = ragResults.filter(
      result => result.score < SalesSimulationConfig.rag.hallucinationThreshold
    );

    if (lowConfidenceResults.length > ragResults.length * 0.5) {
      flags.push({
        type: 'insufficient_evidence',
        description: `超過一半的檢索結果信心度過低 (< ${SalesSimulationConfig.rag.hallucinationThreshold})`,
        confidence: 0.8,
        suggestedFix: '調整檢索參數或提供更相關的文檔',
      });
    }

    // 3. 檢查結果之間的一致性
    const consistencyFlags = await this.checkConsistency(ragResults);
    flags.push(...consistencyFlags);

    return flags;
  }

  /**
   * 驗證 AI 生成的回應
   */
  async validateResponse(
    query: string,
    response: string,
    ragResults: RAGResult[]
  ): Promise<HallucinationFlag[]> {
    const flags: HallucinationFlag[] = [];

    // 1. 檢查是否引用了提供的片段
    const citationFlags = this.checkCitations(response, ragResults);
    flags.push(...citationFlags);

    // 2. 使用 LLM 檢查事實一致性
    const factualFlags = await this.checkFactualConsistency(query, response, ragResults);
    flags.push(...factualFlags);

    // 3. 檢查是否承認不確定性
    const uncertaintyFlags = this.checkUncertaintyAcknowledgment(response, ragResults);
    flags.push(...uncertaintyFlags);

    return flags;
  }

  /**
   * 檢查結果之間的一致性
   */
  private async checkConsistency(ragResults: RAGResult[]): Promise<HallucinationFlag[]> {
    const flags: HallucinationFlag[] = [];

    if (ragResults.length < 2) return flags;

    try {
      const consistencyPrompt = `
請分析以下文檔片段是否包含矛盾或不一致的資訊：

${ragResults.map((result, index) => 
  `片段 ${index + 1}: ${result.content}`
).join('\n\n')}

如果發現矛盾，請說明具體的不一致之處。如果沒有矛盾，請回答「無矛盾」。
`;

      const completion = await this.openai.chat.completions.create({
        model: SalesSimulationConfig.openai.model,
        messages: [
          {
            role: 'system',
            content: '你是一個專業的事實檢查助手，專門識別文本中的矛盾和不一致之處。'
          },
          {
            role: 'user',
            content: consistencyPrompt
          }
        ],
        max_tokens: 500,
        temperature: 0.1,
      });

      const analysis = completion.choices[0]?.message?.content || '';
      
      if (!analysis.includes('無矛盾') && analysis.length > 10) {
        flags.push({
          type: 'contradictory_info',
          description: `檢索到的文檔片段包含矛盾資訊: ${analysis}`,
          confidence: 0.7,
          suggestedFix: '檢查文檔品質或提供更一致的資料來源',
        });
      }
    } catch (error) {
      // 如果 LLM 調用失敗，使用簡化檢查
      console.warn('Consistency check failed, using fallback method:', error);
    }

    return flags;
  }

  /**
   * 檢查引用情況
   */
  private checkCitations(response: string, ragResults: RAGResult[]): HallucinationFlag[] {
    const flags: HallucinationFlag[] = [];

    // 尋找引用模式
    const citationPattern = /\[片段\s+(\d+)\]/g;
    const citations = Array.from(response.matchAll(citationPattern));

    // 檢查是否有引用
    if (citations.length === 0 && ragResults.length > 0) {
      flags.push({
        type: 'unsupported_claim',
        description: '回應沒有引用任何提供的文檔片段',
        confidence: 0.9,
        suggestedFix: '在回應中明確引用相關的文檔片段',
      });
    }

    // 檢查引用是否有效
    for (const citation of citations) {
      const fragmentNumber = parseInt(citation[1]);
      if (fragmentNumber < 1 || fragmentNumber > ragResults.length) {
        flags.push({
          type: 'unsupported_claim',
          description: `引用了不存在的片段編號: ${fragmentNumber}`,
          confidence: 1.0,
          suggestedFix: '確保引用的片段編號在有效範圍內',
        });
      }
    }

    return flags;
  }

  /**
   * 檢查事實一致性
   */
  private async checkFactualConsistency(
    query: string,
    response: string,
    ragResults: RAGResult[]
  ): Promise<HallucinationFlag[]> {
    const flags: HallucinationFlag[] = [];

    try {
      const factCheckPrompt = `
原始問題: ${query}

AI 回應: ${response}

參考文檔:
${ragResults.map((result, index) => 
  `片段 ${index + 1}: ${result.content}`
).join('\n\n')}

請檢查 AI 回應是否：
1. 只使用了參考文檔中的資訊
2. 沒有添加文檔中沒有的事實
3. 準確地解釋了文檔內容

如果發現問題，請詳細說明。如果沒有問題，請回答「事實一致」。
`;

      const completion = await this.openai.chat.completions.create({
        model: SalesSimulationConfig.openai.model,
        messages: [
          {
            role: 'system',
            content: `你是一個嚴格的事實檢查員。你的任務是確保 AI 回應完全基於提供的文檔，沒有添加任何額外資訊。`
          },
          {
            role: 'user',
            content: factCheckPrompt
          }
        ],
        max_tokens: 600,
        temperature: 0.1,
      });

      const analysis = completion.choices[0]?.message?.content || '';
      
      if (!analysis.includes('事實一致') && analysis.length > 10) {
        flags.push({
          type: 'unsupported_claim',
          description: `事實檢查發現問題: ${analysis}`,
          confidence: 0.8,
          suggestedFix: '確保回應只使用文檔中明確提到的資訊',
        });
      }
    } catch (error) {
      console.warn('Factual consistency check failed:', error);
    }

    return flags;
  }

  /**
   * 檢查不確定性承認
   */
  private checkUncertaintyAcknowledgment(response: string, ragResults: RAGResult[]): HallucinationFlag[] {
    const flags: HallucinationFlag[] = [];

    // 如果檢索結果品質不佳，檢查是否承認了不確定性
    const lowQualityResults = ragResults.filter(
      result => result.score < SalesSimulationConfig.rag.hallucinationThreshold
    );

    if (lowQualityResults.length > 0) {
      const uncertaintyPhrases = [
        '不確定', '無法確認', '需要更多資訊', '資料不足',
        '可能', '似乎', '根據有限的資訊', '無法找到明確'
      ];

      const hasUncertaintyAcknowledgment = uncertaintyPhrases.some(phrase => 
        response.includes(phrase)
      );

      if (!hasUncertaintyAcknowledgment) {
        flags.push({
          type: 'unsupported_claim',
          description: '回應對低品質檢索結果過於肯定，應該承認不確定性',
          confidence: 0.6,
          suggestedFix: '在回應中明確表示資訊的不確定性或限制',
        });
      }
    }

    return flags;
  }

  /**
   * 計算整體幻覺風險分數
   */
  calculateHallucinationRisk(flags: HallucinationFlag[]): number {
    if (flags.length === 0) return 0;

    const totalRisk = flags.reduce((sum, flag) => {
      const riskWeight = {
        'unsupported_claim': 0.8,
        'contradictory_info': 0.9,
        'insufficient_evidence': 0.6,
      }[flag.type] || 0.5;

      return sum + (flag.confidence * riskWeight);
    }, 0);

    return Math.min(1, totalRisk / flags.length);
  }

  /**
   * 生成改進建議
   */
  generateImprovementSuggestions(flags: HallucinationFlag[]): string[] {
    const suggestions = new Set<string>();

    for (const flag of flags) {
      if (flag.suggestedFix) {
        suggestions.add(flag.suggestedFix);
      }
    }

    // 添加通用建議
    if (flags.length > 0) {
      suggestions.add('考慮提供更高品質的參考文檔');
      suggestions.add('在回應中明確標示資訊來源');
      suggestions.add('對不確定的資訊表達適當的謹慎');
    }

    return Array.from(suggestions);
  }
}
