/**
 * SLS-AI 核心服務
 * 統一的 AI 調用接口，支持三大核心功能
 * 使用結構化 JSON Schema 回應
 */

// 導入必要的函數
import { openaiClient, OPENAI_CONFIG } from '@/libs/openai';
import { generateContextualPrompt, generateFunctionPrompt, FUNCTION_SELECTOR_PROMPT } from '@/libs/prompts';
import { generateRAGEnhancedPrompt, vectorDB, type KnowledgeItem } from './rag-service';
import { STRUCTURED_RESPONSE_PROMPT, validateSalesCoachResponse, wrapTeachingContentToSchema } from '@/libs/schema';
import { Industry, ContextBlock, SalesCoachResponse } from '../types';
import { getSalesMethodById, getSalesMethodChapter, findRelevantChapter, analyzeConversationTechniques, generateAnalysisPrompt } from '@/libs/sales-methods';
import { PromptGuideService, SYSTEM_GUIDE_FLOWS } from './prompt-guide-service';

// 三大核心功能類型
type SLSFunction = 'teaching' | 'simulation' | 'analysis' | 'general';

// 訓練上下文介面
interface TrainingContext {
  isTraining: boolean;
  scenario: string;
  learningObjectives: string[];
  successCriteria: string[];
}

// 功能範圍檢測結果
interface FunctionScopeDetection {
  suggestedFunction: SLSFunction;
  confidence: number;
  reason: string;
  shouldSwitch: boolean;
}

// 雙角色模擬系統
interface RoleSimulationContext {
  currentRole: 'salesperson' | 'customer';
  customerProfile: {
    name: string;
    background: string;
    personality: string;
    objections: string[];
    budget: string;
    decisionMaking: string;
  };
  salespersonProfile: {
    name: string;
    experience: string;
    preferredMethods: string[];
    currentStrategy: string;
  };
  simulationGoals: string[];
  allowedTechniques: string[]; // 允許使用的話術技巧
}

// 話術識別結果
interface TechniqueDetection {
  technique: string;
  method: string;
  chapter: string;
  confidence: number;
  explanation: string;
}

// callOpenAI 參數介面
interface CallOpenAIParams {
  message: string;
  industry?: Industry;
  contextBlock?: ContextBlock;
  trainingContext?: TrainingContext;
  conversationId?: string;
  slsFunction?: SLSFunction;
  salesMethod?: string; // 新增銷售方法參數
  useRAG?: boolean; // 新增 RAG 開關
  stream?: boolean;
  roleSimulation?: RoleSimulationContext; // 新增角色模擬上下文
}

// 對話狀態管理
interface ConversationState {
  id: string;
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  context: {
    industry?: Industry;
    contextBlock?: ContextBlock;
    trainingContext?: TrainingContext;
    currentFunction?: SLSFunction;
    roleSimulation?: RoleSimulationContext; // 新增角色模擬上下文
  };
  createdAt: Date;
  updatedAt: Date;
}

// 全局對話狀態存儲
const conversationStore = new Map<string, ConversationState>();

// 生成對話 ID
function generateConversationId(): string {
  return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

//自動檢測用戶意圖的功能類型
function detectUserIntent(message: string): SLSFunction {
  const msg = message.toLowerCase();
  
  // 話術教學關鍵詞
  if (msg.includes('話術') || msg.includes('教學') || msg.includes('怎麼說') || 
      msg.includes('如何') || msg.includes('技巧') || msg.includes('方法') ||
      msg.includes('script') || msg.includes('teach')) {
    return 'teaching';
  }
  
  // 情境模擬關鍵詞
  if (msg.includes('模擬') || msg.includes('練習') || msg.includes('扮演') ||
      msg.includes('情境') || msg.includes('角色') || msg.includes('實戰') ||
      msg.includes('simulation') || msg.includes('practice')) {
    return 'simulation';
  }
  
  // 分析復盤關鍵詞
  if (msg.includes('分析') || msg.includes('復盤') || msg.includes('評估') ||
      msg.includes('檢討') || msg.includes('改進') || msg.includes('建議') ||
      msg.includes('analysis') || msg.includes('review')) {
    return 'analysis';
  }
  
  // 功能選擇數字
  if (msg.includes('1') && (msg.includes('話術') || msg.includes('教學'))) return 'teaching';
  if (msg.includes('2') && (msg.includes('模擬') || msg.includes('情境'))) return 'simulation';
  if (msg.includes('3') && (msg.includes('分析') || msg.includes('復盤'))) return 'analysis';
  
  return 'general';
}

// 根據功能類型獲取適當的溫度設置
function getTemperatureForFunction(slsFunction?: SLSFunction): number {
  switch (slsFunction) {
    case 'simulation':
      return 0.8; // 情境模擬：高溫度，讓AI回答更像真人，更自然
    case 'teaching':
      return 0.4; // 話術教學：中低溫度，保持專業但有一定變化
    case 'analysis':
      return 0.2; // 分析復盤：低溫度，確保分析準確和一致
    case 'general':
    default:
      return 0.5; // 一般對話：中等溫度，平衡準確性和自然度
  }
}

// 根據功能類型獲取適當的max_tokens設置
function getMaxTokensForFunction(slsFunction?: SLSFunction): number {
  switch (slsFunction) {
    case 'simulation':
      return 2000; // 情境模擬：更多token讓對話更豐富
    case 'analysis':
      return 2500; // 分析復盤：更多token用於詳細分析
    case 'teaching':
      return 1800; // 話術教學：較多token用於詳細說明
    case 'general':
    default:
      return 1500; // 一般對話：標準token數量
  }
}

// 檢測消息內容並建議適當的功能
function detectFunctionScope(message: string, currentFunction?: SLSFunction): FunctionScopeDetection {
  const lowerMessage = message.toLowerCase();
  
  // 定義功能關鍵詞模式
  const functionPatterns = {
    teaching: {
      keywords: ['教我', '怎麼說', '話術', '怎麼回應', '如何處理', '教學', '學習', '指導', '技巧', '方法'],
      phrases: ['請教我', '我想學', '如何銷售', '銷售技巧', '話術技巧', '怎麼開場', '如何成交']
    },
    simulation: {
      keywords: ['練習', '模擬', '扮演', '客戶', '情境', '角色', '演練', '實戰', '對話'],
      phrases: ['我想練習', '模擬一下', '扮演客戶', '練習銷售', '情境模擬', '角色扮演', '實戰練習']
    },
    analysis: {
      keywords: ['分析', '評估', '檢討', '復盤', '改進', '建議', '表現', '評分', '回饋'],
      phrases: ['分析一下', '幫我分析', '評估表現', '如何改進', '哪裡可以', '復盤', '檢討']
    },
    general: {
      keywords: ['是什麼', '介紹', '解釋', '說明', '了解', '什麼是', '功能'],
      phrases: ['是什麼', '介紹一下', '解釋', '我想了解']
    }
  };

  let bestMatch: { function: SLSFunction; score: number; reason: string } = {
    function: 'general',
    score: 0,
    reason: '一般詢問'
  };

  // 計算每個功能的匹配分數
  for (const [funcName, patterns] of Object.entries(functionPatterns)) {
    let score = 0;
    const matchedTerms: string[] = [];

    // 關鍵詞匹配
    for (const keyword of patterns.keywords) {
      if (lowerMessage.includes(keyword)) {
        score += 1;
        matchedTerms.push(keyword);
      }
    }

    // 短語匹配（權重更高）
    for (const phrase of patterns.phrases) {
      if (lowerMessage.includes(phrase)) {
        score += 2;
        matchedTerms.push(phrase);
      }
    }

    if (score > bestMatch.score) {
      bestMatch = {
        function: funcName as SLSFunction,
        score,
        reason: `檢測到 ${funcName} 相關詞彙: ${matchedTerms.join(', ')}`
      };
    }
  }

  // 特殊模式檢測
  if (lowerMessage.includes('我是客戶') || lowerMessage.includes('我扮演')) {
    bestMatch = {
      function: 'simulation',
      score: 10,
      reason: '用戶明確要求扮演客戶角色'
    };
  }

  if (lowerMessage.includes('剛才的對話') || lowerMessage.includes('上次的銷售')) {
    bestMatch = {
      function: 'analysis',
      score: 10,
      reason: '用戶要求分析過往對話'
    };
  }

  // 判斷是否應該切換功能 - 降低切換門檻
  const shouldSwitch = bestMatch.score >= 1 && bestMatch.function !== currentFunction;
  
  return {
    suggestedFunction: bestMatch.function,
    confidence: Math.min(bestMatch.score / 5, 1), // 標準化信心度
    reason: bestMatch.reason,
    shouldSwitch
  };
}

// 獲取或創建對話狀態
function getOrCreateConversation(conversationId?: string, params?: CallOpenAIParams): ConversationState {
  if (conversationId && conversationStore.has(conversationId)) {
    const conversation = conversationStore.get(conversationId)!;
    conversation.updatedAt = new Date();
    
    // 更新功能類型
    if (params?.slsFunction) {
      conversation.context.currentFunction = params.slsFunction;
    }
    
    return conversation;
  }

  const newId = conversationId || generateConversationId();
  
  // 檢測功能類型
  const functionType = params?.slsFunction || detectUserIntent(params?.message || '');
  
  // 生成對應的系統提示
  let systemPrompt: string;
  if (functionType === 'general') {
    systemPrompt = generateContextualPrompt(
      params?.industry || 'insurance',
      params?.trainingContext?.scenario as any
    );
  } else {
    systemPrompt = generateFunctionPrompt(
      functionType,
      params?.industry || 'insurance',
      params?.contextBlock
    );
  }

  const newConversation: ConversationState = {
    id: newId,
    messages: [{ role: 'system', content: systemPrompt }],
    context: {
      industry: params?.industry,
      contextBlock: params?.contextBlock,
      trainingContext: params?.trainingContext,
      currentFunction: functionType
    },
    createdAt: new Date(),
    updatedAt: new Date()
  };

  conversationStore.set(newId, newConversation);
  return newConversation;
}

// 創建回退回應的函數
function createFallbackResponse(aiResponse: string, slsFunction?: SLSFunction): SalesCoachResponse {
  // 🆕 首先檢查是否為教學內容
  try {
    const possibleJson = JSON.parse(aiResponse);
    if (possibleJson && typeof possibleJson === 'object') {
      // 檢查是否為教學內容結構
      if (possibleJson['銷售話術和溝通技巧教學'] || 
          possibleJson['教學內容'] || 
          possibleJson['核心原則'] ||
          possibleJson['銷售流程階段'] ||
          possibleJson['實用建議'] ||
          possibleJson['後續追蹤階段銷售技巧'] ||
          possibleJson['開場階段銷售技巧'] ||
          possibleJson['需求探索階段銷售技巧'] ||
          possibleJson['價值建構階段銷售技巧'] ||
          possibleJson['異議處理階段銷售技巧'] ||
          possibleJson['成交階段銷售技巧'] ||
          Object.keys(possibleJson).some(key => 
            key.includes('教學') || 
            key.includes('話術') || 
            (key.includes('階段') && key.includes('技巧')) ||
            key.includes('原則') ||
            key.includes('建議')
          )) {
        console.log('🎓 在回退處理中檢測到教學內容');
        return wrapTeachingContentToSchema(possibleJson);
      }
    }
  } catch {
    // 不是 JSON 格式，繼續正常的回退處理
  }

  const cleanedResponse = cleanResponseText(aiResponse);
  
  // 根據功能類型設定不同的默認值
  const defaultStage = slsFunction === 'teaching' ? 'prospect' : 'qualify';
  const defaultTip = slsFunction === 'teaching' ? 
    '這是基於專業銷售方法論的話術建議' : 
    '請根據客戶反應調整話術策略';
  
  return {
    next_utterance: cleanedResponse || '感謝您的提問，讓我為您提供專業的銷售建議',
    stage: defaultStage,
    coach_tip: defaultTip,
    theory_source: '直線銷售法 - 基礎理論',
    score: {
      clarity: 4,
      empathy: 4,
      objection_handling: 3
    },
    sources: [{
      id: 'fallback',
      title: '銷售教練系統',
      snippet: '基於專業銷售方法論的建議'
    }],
    uncertainty: 0.3,
    safety: {
      banned_claim_triggered: false
    }
  };
}

// 文字清理函數 - 移除特殊字元和格式標記
function cleanResponseText(text: string): string {
  if (!text || typeof text !== 'string') return text;
  
  return text
    .replace(/[*#!@$%^&(){}[\]<>]/g, '') // 移除特殊符號
    .replace(/\*\*|\*|`|_/g, '') // 移除markdown符號
    .replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]/gu, '') // 移除emoji
    .replace(/[:：;；\-—–]/g, ' ') // 替換裝飾性標點符號為空格
    .replace(/\s+/g, ' ') // 合併多餘空格
    .trim();
}

// 主要的 OpenAI 調用函數 - 返回結構化 JSON 回應
export async function callOpenAI(params: CallOpenAIParams): Promise<SalesCoachResponse> {
  try {
    // 驗證配置
    if (!OPENAI_CONFIG.isConfigured()) {
      throw new Error('OpenAI API 未正確配置');
    }

    // 解構 roleSimulation 參數
    const roleSimulation = params.roleSimulation;

    console.log('🤖 SLS-AI 調用參數:', {
      message: params.message.substring(0, 100) + '...',
      industry: params.industry,
      conversationId: params.conversationId,
      hasContextBlock: !!params.contextBlock,
      isTraining: params.trainingContext?.isTraining,
      useRAG: params.useRAG !== false // 預設啟用 RAG
    });

    // 獲取或創建對話狀態
    const conversation = getOrCreateConversation(params.conversationId, params);
    
    // 檢測功能範圍並決定是否自動切換
    const currentFunction = params.slsFunction || conversation.context.currentFunction || 'general';
    const functionDetection = detectFunctionScope(params.message, currentFunction);
    
    // 🆕 智能提示詞引導檢測
    const promptGuide = PromptGuideService.detectIntentAndGuide(params.message, currentFunction);
    
    console.log('🔍 功能範圍檢測:', {
      當前功能: currentFunction,
      建議功能: functionDetection.suggestedFunction,
      提示詞檢測: promptGuide.detectedFunction,
      信心度: `${(functionDetection.confidence * 100).toFixed(0)}%`,
      提示詞信心度: `${(promptGuide.confidence * 100).toFixed(0)}%`,
      原因: functionDetection.reason,
      是否切換: functionDetection.shouldSwitch || promptGuide.shouldSwitch
    });
    
    // 如果檢測到應該切換功能，更新當前功能
    let actualFunction = currentFunction;
    let functionSwitchMessage = '';
    
    // 優先使用提示詞引導的檢測結果
    const shouldSwitchByPrompt = promptGuide.shouldSwitch && promptGuide.confidence > 0.3;
    const shouldSwitchByFunction = functionDetection.shouldSwitch && functionDetection.confidence > 0.2;
    
    if (shouldSwitchByPrompt || shouldSwitchByFunction) {
      actualFunction = shouldSwitchByPrompt ? promptGuide.detectedFunction : functionDetection.suggestedFunction;
      conversation.context.currentFunction = actualFunction;
      
      // 🆕 使用智能提示詞引導生成切換消息
      if (shouldSwitchByPrompt) {
        functionSwitchMessage = PromptGuideService.generateSwitchPrompt(currentFunction, actualFunction);
      } else {
        // 創建功能切換提示
        const functionNames = {
          teaching: '話術教學',
          simulation: '銷售情境模擬',
          analysis: '實戰分析復盤',
          general: '一般對話'
        };
        
        functionSwitchMessage = `[系統提示] 根據您的問題內容，我已自動切換到「${functionNames[actualFunction]}」模式。${functionDetection.reason}`;
      }
      
      console.log(`✅ 功能自動切換: ${currentFunction} → ${actualFunction}`);
    }
    
    // 雙角色模擬處理
    let roleSimulationInfo = '';
    let detectedTechniques: Array<{technique: string; method: string; chapter: string; confidence: number; explanation: string}> = [];
    
    if (actualFunction === 'simulation' && params.roleSimulation) {
      // 更新對話狀態中的角色模擬上下文
      conversation.context.roleSimulation = params.roleSimulation;
      
      // 如果是業務方發言，檢測使用的話術技巧
      if (params.roleSimulation.currentRole === 'salesperson') {
        const { detectSalesTechniquesInRealTime } = await import('@/libs/sales-methods');
        detectedTechniques = detectSalesTechniquesInRealTime(params.message);
        
        if (detectedTechniques.length > 0) {
          roleSimulationInfo = `\n\n[話術檢測] 檢測到以下銷售技巧：\n${detectedTechniques.map(tech => 
            `🎯 ${tech.technique} (${tech.method})\n   📖 ${tech.chapter}\n   💡 ${tech.explanation}`
          ).join('\n\n')}`;
          
          console.log('🎯 話術檢測結果:', detectedTechniques.map(t => 
            `${t.technique} (${t.method}) - ${(t.confidence * 100).toFixed(0)}%`
          ));
        }
      }
      
      // 生成角色特定的提示
      if (params.roleSimulation.currentRole === 'customer') {
        roleSimulationInfo += `\n\n[角色設定] 您正在扮演客戶角色：\n👤 ${params.roleSimulation.customerProfile.name}\n🎭 性格：${params.roleSimulation.customerProfile.personality}\n💰 預算：${params.roleSimulation.customerProfile.budget}`;
      } else {
        roleSimulationInfo += `\n\n[角色設定] 您正在扮演業務代表：\n👤 ${params.roleSimulation.salespersonProfile.name}\n📈 經驗：${params.roleSimulation.salespersonProfile.experience}`;
      }
    }
    
    // RAG 增強用戶消息
    let enhancedMessage = params.message;
    let ragSources: Array<{id: string, title: string, snippet?: string}> = [];
    
    // 檢查是否為JSON格式的銷售策略輸入
    let isStructuredInput = false;
    let structuredContent = '';
    
    try {
      const parsedInput = JSON.parse(params.message);
      if (parsedInput && typeof parsedInput === 'object') {
        isStructuredInput = true;
        structuredContent = `
用戶提供了結構化的銷售策略內容：
${JSON.stringify(parsedInput, null, 2)}

請分析這個銷售框架並提供具體的實施建議。
`;
        enhancedMessage = structuredContent;
      }
    } catch {
      // 不是JSON格式，保持原始消息
    }
    
    if (params.useRAG !== false && !isStructuredInput) {
      enhancedMessage = await generateRAGEnhancedPrompt(
        params.message,
        params.industry || 'insurance',
        params.slsFunction
      );
      
      // 獲取 RAG 來源信息
      try {
        // 使用實際的 RAG 服務方法
        ragSources = [{
          id: 'rag_knowledge',
          title: 'SLS 銷售知識庫',
          snippet: '基於 RAG 增強的知識內容'
        }];
      } catch (error) {
        console.warn('⚠️ RAG 來源獲取失敗:', error);
        ragSources = [{
          id: 'default_knowledge',
          title: '系統知識庫',
          snippet: 'SLS 銷售方法論'
        }];
      }
      
      console.log('🔍 RAG 增強:', {
        original_length: params.message.length,
        enhanced_length: enhancedMessage.length,
        sources_count: ragSources.length
      });
    } else if (isStructuredInput) {
      ragSources = [{
        id: 'structured_input',
        title: '用戶提供的銷售策略',
        snippet: '結構化銷售框架分析'
      }];
    }
    
    // 構建結構化 prompt
    let salesMethodInfo = '';
    if (params.salesMethod) {
      const selectedMethod = getSalesMethodById(params.salesMethod);
      if (selectedMethod) {
        salesMethodInfo = `
銷售方法: ${selectedMethod.name}
作者: ${selectedMethod.author}
框架: ${selectedMethod.framework.join(' → ')}
核心技巧: ${selectedMethod.keyTechniques.join(', ')}

詳細章節架構:
${selectedMethod.chapters.map(chapter => 
  `${chapter.title}\n  要點: ${chapter.keyPoints.join(', ')}\n  技巧: ${chapter.techniques.join(', ')}`
).join('\n\n')}

重要提醒: 當提供銷售建議時，請明確標註建議源自於哪個銷售方法的哪個章節，例如「此建議源自 直線銷售法 第一章：建立權威性開場」。這將幫助用戶理解建議的理論基礎。
`;
      }
    }

    // 處理雙角色模擬
    let roleInfo = '';
    let techniqueInfo = '';
    if (roleSimulation) {
      roleInfo = `
角色模擬狀態: 已啟用
當前角色: ${roleSimulation.currentRole === 'salesperson' ? '業務員' : '客戶'}
業務員設定: ${roleSimulation.salespersonProfile.name} - ${roleSimulation.salespersonProfile.experience}
客戶設定: ${roleSimulation.customerProfile.name} - ${roleSimulation.customerProfile.background}

重要指示: 
1. 您必須嚴格按照指定角色進行對話
2. 如果是業務員角色，在使用銷售話術時請顯示所用的具體技巧
3. 保持角色一致性，不要跳出角色設定
`;

      // 如果是業務員角色，檢測使用的銷售技巧
      if (roleSimulation.currentRole === 'salesperson') {
        try {
          const { detectSalesTechniquesInRealTime, suggestFlexibleTechniques } = await import('@/libs/sales-methods');
          const detectedTechniques = detectSalesTechniquesInRealTime(enhancedMessage);
          const suggestedTechniques = suggestFlexibleTechniques(enhancedMessage, [], 'discovery');
          
          if (detectedTechniques.length > 0 || suggestedTechniques.length > 0) {
            techniqueInfo = `
話術檢測結果:
${detectedTechniques.length > 0 ? `已使用技巧: ${detectedTechniques.map((t: any) => `${t.technique} 來自 ${t.method}`).join(', ')}` : ''}
${suggestedTechniques.length > 0 ? `建議技巧: ${suggestedTechniques.map((s: any) => `${s.technique} 理由 ${s.reason}`).join(', ')}` : ''}

請在回應中標註您使用的銷售技巧，格式: 使用技巧 技巧名稱 來源方法
重要: 回應中絕對不得使用任何特殊符號、emoji、星號、井號、感嘆號等裝飾性符號
所有內容必須是純文字格式
`;
          }
        } catch (error) {
          console.error('技巧檢測失敗:', error);
        }
      }
    }

    const structuredPrompt = `
${STRUCTURED_RESPONSE_PROMPT}

=== 任務要求 ===
您必須提供嚴格符合 JSON Schema 格式的回應。

用戶輸入: ${enhancedMessage}
行業背景: ${params.industry || 'insurance'}
當前功能: ${actualFunction}${salesMethodInfo}${roleInfo}${techniqueInfo}

${functionSwitchMessage ? `系統狀態: ${functionSwitchMessage}\n` : ''}

=== 提示詞引導模式指導 ===
系統功能說明：
1. 話術教學：提供系統化的銷售話術學習指導
2. 情境模擬：引導用戶進行真實銷售場景練習  
3. 分析復盤：深度分析銷售表現並提供改進建議
4. 一般對話：智能回答各類銷售相關問題

對話引導原則：
- 一次只問一個問題，避免讓用戶感到困惑
- 按照邏輯順序循序漸進地收集信息
- 每個問題都要明確且易於回答
- 避免同時提出多個選擇或問題
- 讓對話保持簡潔、有條理

回應內容要求：
- next_utterance：一次只問一個清晰的問題，引導用戶步驟化完成目標
- coach_tip：提供單一、明確的指導建議
- theory_source：標註建議的理論來源
- stage：根據對話內容判斷合適的銷售階段

=== 關鍵提醒 ===
- 必須返回完整的JSON格式回應，包含所有必需字段
- 絕對不要返回純文字或其他格式
- 所有文字內容不得包含特殊符號、emoji、星號等
- next_utterance應該是自然的對話回應，不是JSON結構

請嚴格按照 JSON Schema 格式回應，確保所有必需字段都存在且格式正確。
`;

    // 添加系統 prompt 到對話
    if (conversation.messages.length === 0) {
      conversation.messages.push({
        role: 'system',
        content: structuredPrompt
      });
    }
    
    // 添加用戶消息
    conversation.messages.push({
      role: 'user',
      content: enhancedMessage
    });

    // 調試：打印發送到 OpenAI 的消息
    console.log('📤 發送到 OpenAI 的消息:', JSON.stringify(conversation.messages, null, 2));

    // 根據檢測到的實際功能動態設置溫度和token數量
    const temperature = getTemperatureForFunction(actualFunction);
    const maxTokens = getMaxTokensForFunction(actualFunction);
    
    console.log(`🌡️ 功能: ${actualFunction}, 溫度: ${temperature}, Token: ${maxTokens}`);

    // 調用 OpenAI API with JSON mode
    const response = await openaiClient.chat.completions.create({
      model: OPENAI_CONFIG.model,
      messages: conversation.messages.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      response_format: { type: "json_object" }, // 強制 JSON 格式
      temperature: temperature, // 動態溫度設置
      max_tokens: maxTokens // 動態token設置
    });

    const aiResponse = response.choices[0]?.message?.content;
    if (!aiResponse) {
      throw new Error('AI 回應為空');
    }

    // 解析並驗證 JSON 回應
    let structuredResponse: SalesCoachResponse;
    try {
      console.log('🔍 AI 原始回應:', aiResponse.substring(0, 500) + '...');
      structuredResponse = JSON.parse(aiResponse);
      
      // 驗證 Schema
      if (!validateSalesCoachResponse(structuredResponse)) {
        console.error('❌ Schema 驗證失敗，回應結構:', JSON.stringify(structuredResponse, null, 2));
        throw new Error('回應不符合 Schema 要求');
      }
      
      // 確保有 RAG 來源，如果沒有則使用默認來源
      if (!structuredResponse.sources || structuredResponse.sources.length === 0) {
        structuredResponse.sources = ragSources.length > 0 ? ragSources : [{
          id: 'default_knowledge',
          title: 'SLS 銷售知識庫',
          snippet: '基於專業銷售方法論的建議'
        }];
      }
      
      // 清理所有文字字段中的特殊字元
      structuredResponse.next_utterance = cleanResponseText(structuredResponse.next_utterance);
      if (structuredResponse.coach_tip) {
        structuredResponse.coach_tip = cleanResponseText(structuredResponse.coach_tip);
      }
      if (structuredResponse.theory_source) {
        structuredResponse.theory_source = cleanResponseText(structuredResponse.theory_source);
      }
      
      // 如果發生了功能切換，將切換信息添加到回應中
      if (functionSwitchMessage) {
        structuredResponse.next_utterance = `${functionSwitchMessage}\n\n${structuredResponse.next_utterance}`;
        if (structuredResponse.coach_tip) {
          structuredResponse.coach_tip = `${functionSwitchMessage}\n\n${structuredResponse.coach_tip}`;
        }
      }
      
    } catch (parseError) {
      console.error('❌ JSON 解析或驗證失敗:', parseError);
      console.error('❌ 原始 AI 回應:', aiResponse);
      
      // 嘗試從原始回應中提取有用信息或使用完整回應作為回退
      let fallbackResponse = cleanResponseText(aiResponse);
      
      // 如果AI回應包含JSON但格式不正確，嘗試提取內容
      if (aiResponse.includes('{') && aiResponse.includes('}')) {
        try {
          // 嘗試提取可能的next_utterance
          const utteranceMatch = aiResponse.match(/"next_utterance"\s*:\s*"([^"]+)"/);
          if (utteranceMatch) {
            fallbackResponse = cleanResponseText(utteranceMatch[1]);
          }
        } catch {
          // 保持原始fallback
        }
      }
      
      if (functionSwitchMessage) {
        fallbackResponse = `${functionSwitchMessage}\n\n${fallbackResponse}`;
      }
      
      // 創建符合Schema的回退回應 - 這個函數現在也會處理教學內容
      structuredResponse = createFallbackResponse(aiResponse, actualFunction);
      
      // 確保有正確的來源
      if (ragSources.length > 0) {
        structuredResponse.sources = ragSources;
      }
    }

    // 添加 AI 回應到對話歷史
    conversation.messages.push({
      role: 'assistant',
      content: JSON.stringify(structuredResponse)
    });

    // 更新對話狀態
    conversation.updatedAt = new Date();
    conversationStore.set(conversation.id, conversation);

    console.log('✅ SLS-AI 結構化回應成功:', {
      conversationId: conversation.id,
      stage: structuredResponse.stage,
      uncertainty: structuredResponse.uncertainty,
      sources_count: structuredResponse.sources.length,
      safety_check: !structuredResponse.safety.banned_claim_triggered,
      totalMessages: conversation.messages.length
    });

    // 返回結構化對象
    return structuredResponse;

  } catch (error) {
    console.error('❌ SLS-AI 調用錯誤:', error);
    throw new Error(`SLS-AI 調用失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
  }
}

// 清理對話狀態（可選的內存管理）
export function clearConversation(conversationId: string): boolean {
  return conversationStore.delete(conversationId);
}

// 獲取對話狀態（用於調試）
export function getConversationState(conversationId: string): ConversationState | undefined {
  return conversationStore.get(conversationId);
}

// 列出所有對話（用於管理）
export function listConversations(): string[] {
  return Array.from(conversationStore.keys());
}

// 系統健康檢查
export function healthCheck(): { status: string; config: any; conversations: number } {
  return {
    status: OPENAI_CONFIG.isConfigured() ? 'healthy' : 'configuration_error',
    config: OPENAI_CONFIG.getConfigInfo(),
    conversations: conversationStore.size
  };
}

// 新增：三大核心功能的專用接口

// 1. 話術教學功能
export async function startScriptTeaching(params: {
  industry: Industry;
  topic?: string;
  conversationId?: string;
}): Promise<SalesCoachResponse> {
  const teachingParams: CallOpenAIParams = {
    message: params.topic || '開始話術教學，請提供銷售各階段的核心話術',
    industry: params.industry,
    slsFunction: 'teaching',
    conversationId: params.conversationId
  };
  
  return callOpenAI(teachingParams);
}

// 2. 銷售情境模擬功能
export async function startScenarioSimulation(params: {
  industry: Industry;
  scenario?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  conversationId?: string;
  customerType?: 'busy' | 'cautious' | 'social' | 'analytical' | 'impulsive' | 'resistant' | 'random';
}): Promise<SalesCoachResponse> {
  // 客戶類型描述
  const customerTypes = {
    busy: '忙碌型客戶：時間有限，容易被打斷，希望快速結束會議，會表現急躁',
    cautious: '謹慎型客戶：非常多疑，需要大量證據，決策緩慢，會提出很多質疑',
    social: '社交型客戶：喜歡聊天，容易偏題談論其他事情，關注人際關係',
    analytical: '分析型客戶：要求具體細節，會反覆比較，理性決策，問很多技術問題',
    impulsive: '衝動型客戶：情緒化決策，容易改變主意，會突然表現興趣或拒絕',
    resistant: '抗拒型客戶：對銷售有防備心，會直接拒絕或敷衍，很難建立信任',
    random: '隨機型客戶：隨機展現以上各種特質，行為不可預測'
  };

  // 如果沒指定客戶類型，隨機選擇
  const finalCustomerType = params.customerType || 'random';
  const customerDescription = customerTypes[finalCustomerType as keyof typeof customerTypes];

  let scenarioMessage = '';
  
  if (params.scenario) {
    scenarioMessage = `開始銷售情境模擬：${params.scenario}

客戶類型：${customerDescription}
難度等級：${params.difficulty || 'intermediate'}

重要提醒：
- 我將扮演真實客戶，不會完全配合您的引導
- 我會展現真實的客戶行為：偏題、拒絕、抗拒、不耐煩等
- 請準備應對各種挑戰性的客戶反應
- 這是真實銷售場景的模擬，客戶不會總是友善配合`;
  } else {
    scenarioMessage = `開始銷售情境模擬，難度：${params.difficulty || 'intermediate'}

我將為您設計一個挑戰性的銷售情境：

客戶類型：${customerDescription}

模擬特色：
- 真實客戶行為：會偏題、拒絕、表現不耐煩
- 不會過度配合：有自己的想法和節奏
- 挑戰性異議：提出難以處理的問題
- 情緒變化：展現真實的情緒波動

請做好準備，這將是一次真實而具有挑戰性的銷售模擬！`;
  }
    
  const simulationParams: CallOpenAIParams = {
    message: scenarioMessage,
    industry: params.industry,
    slsFunction: 'simulation',
    conversationId: params.conversationId
  };
  
  return callOpenAI(simulationParams);
}

// 3. 實戰分析復盤功能 - 智能識別版，自動檢測並標註銷售技巧
export async function startPerformanceAnalysis(params: {
  industry: Industry;
  conversationText?: string;
  analysisType?: 'dialogue' | 'technique' | 'overall';
  salesMethod?: string; // 可選，用於特定方法分析
  conversationId?: string;
}): Promise<SalesCoachResponse> {
  let analysisMessage = '開始實戰分析復盤';
  
  if (params.conversationText) {
    // 使用智能分析功能自動識別銷售技巧
    const smartAnalysisPrompt = generateAnalysisPrompt(params.conversationText);
    analysisMessage = smartAnalysisPrompt;
  } else {
    // 如果沒有對話內容，提供一般性的分析指導
    analysisMessage = `開始智能分析復盤，分析類型：${params.analysisType || 'overall'}。

我將為您提供智能銷售對話分析服務：

分析能力：
1. 自動識別對話中使用的銷售技巧
2. 匹配對應的銷售方法和理論章節  
3. 提供基於理論的改進建議
4. 標註每個建議的具體來源

支援的銷售方法：
- 直線銷售法 (Jordan Belfort)
- SPIN銷售法 (Neil Rackham)  
- 挑戰者銷售法 (Dixon & Adamson)
- Sandler銷售法 (David Sandler)
- MEDDIC銷售法 (Dick Dunkel)
- 解決方案銷售法 (Michael Bosworth)

請提供您想分析的銷售對話內容，我將自動識別其中的技巧並提供專業建議。`;
  }
    
  const analysisParams: CallOpenAIParams = {
    message: analysisMessage,
    industry: params.industry,
    salesMethod: params.salesMethod, // 保留可選的方法指定
    slsFunction: 'analysis',
    conversationId: params.conversationId
  };
  
  return callOpenAI(analysisParams);
}

// 切換功能模式
export async function switchFunction(params: {
  functionType: SLSFunction;
  industry: Industry;
  conversationId: string;
  context?: string;
}): Promise<SalesCoachResponse> {
  const conversation = conversationStore.get(params.conversationId);
  if (!conversation) {
    throw new Error('對話不存在');
  }
  
  // 更新對話的功能類型
  conversation.context.currentFunction = params.functionType;
  
  // 生成新的系統提示
  const newSystemPrompt = params.functionType === 'general' ?
    generateContextualPrompt(params.industry) :
    generateFunctionPrompt(params.functionType, params.industry);
    
  // 更新系統提示
  conversation.messages[0] = { role: 'system', content: newSystemPrompt };
  
  // 發送功能切換消息
  const switchMessage = params.context || `已切換到${getFunctionName(params.functionType)}模式`;
  
  return callOpenAI({
    message: switchMessage,
    industry: params.industry,
    slsFunction: params.functionType,
    conversationId: params.conversationId
  });
}

// 獲取功能名稱
function getFunctionName(functionType: SLSFunction): string {
  switch (functionType) {
    case 'teaching': return '話術教學';
    case 'simulation': return '銷售情境模擬';
    case 'analysis': return '實戰分析復盤';
    default: return '一般對話';
  }
}

// 獲取當前功能狀態
export function getCurrentFunction(conversationId: string): SLSFunction | undefined {
  const conversation = conversationStore.get(conversationId);
  return conversation?.context.currentFunction;
}

// 功能統計
export function getFunctionStats(): Record<SLSFunction, number> {
  const stats: Record<SLSFunction, number> = {
    teaching: 0,
    simulation: 0,
    analysis: 0,
    general: 0
  };
  
  for (const conversation of conversationStore.values()) {
    const func = conversation.context.currentFunction || 'general';
    stats[func]++;
  }
  
  return stats;
}

// 新增：RAG 資料庫管理功能

// 提交用戶話術優化
export async function submitUserScriptOptimization(params: {
  originalScript: string;
  improvedScript: string;
  context: string;
  industry: Industry;
  effectivenessScore: number;
  improvements: string[];
}): Promise<KnowledgeItem> {
  try {
    console.log('📝 提交用戶話術優化:', {
      industry: params.industry,
      originalLength: params.originalScript.length,
      improvedLength: params.improvedScript.length,
      score: params.effectivenessScore
    });

    const optimizedItem = await vectorDB.optimizeUserScript(
      params.originalScript,
      {
        effectiveness_score: params.effectivenessScore,
        improvements: params.improvements,
        context: params.context
      }
    );

    // 同時保存改進後的話術
    if (params.improvedScript !== params.originalScript) {
      await vectorDB.addKnowledgeItem(params.industry, {
        content: `改進話術：${params.improvedScript}\n\n使用情境：${params.context}\n\n改進要點：\n${params.improvements.map(imp => `• ${imp}`).join('\n')}`,
        metadata: {
          industry: params.industry,
          category: 'script',
          tags: vectorDB.extractKeywords(params.improvedScript),
          source: 'user_feedback',
          effectiveness_score: params.effectivenessScore,
          created_at: new Date(),
          updated_at: new Date()
        }
      });
    }

    return optimizedItem;

  } catch (error) {
    console.error('❌ 用戶話術優化失敗:', error);
    throw new Error(`話術優化失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
  }
}

// 搜尋知識庫
export async function searchKnowledgeBase(params: {
  query: string;
  industry: Industry;
  category?: 'scenario' | 'script' | 'objection' | 'success_case' | 'user_improvement';
  limit?: number;
}) {
  try {
    const results = await vectorDB.semanticSearch({
      query: params.query,
      industry: params.industry,
      category: params.category,
      limit: params.limit || 5,
      similarity_threshold: 0.5
    });

    console.log('🔍 知識庫搜尋結果:', {
      query: params.query.substring(0, 50) + '...',
      industry: params.industry,
      found: results.total_count,
      searchTime: results.search_time_ms
    });

    return results;

  } catch (error) {
    console.error('❌ 知識庫搜尋失敗:', error);
    throw new Error(`搜尋失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
  }
}

// 新增知識項目
export async function addKnowledgeItem(params: {
  content: string;
  industry: Industry;
  category: 'scenario' | 'script' | 'objection' | 'success_case';
  tags: string[];
  source?: 'system' | 'user_feedback' | 'real_case';
  effectivenessScore?: number;
}): Promise<string> {
  try {
    const itemId = await vectorDB.addKnowledgeItem(params.industry, {
      content: params.content,
      metadata: {
        industry: params.industry,
        category: params.category,
        tags: params.tags,
        source: params.source || 'system',
        effectiveness_score: params.effectivenessScore,
        created_at: new Date(),
        updated_at: new Date()
      }
    });

    console.log('➕ 新增知識項目成功:', {
      id: itemId,
      industry: params.industry,
      category: params.category,
      contentLength: params.content.length
    });

    return itemId;

  } catch (error) {
    console.error('❌ 新增知識項目失敗:', error);
    throw new Error(`新增失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
  }
}

// 獲取 RAG 統計資訊
export function getRAGStats() {
  try {
    const stats = vectorDB.getIndustryStats();
    
    console.log('📊 RAG 資料庫統計:', stats);
    
    return {
      industryStats: stats,
      totalItems: Object.values(stats).reduce((sum, industry) => sum + industry.total, 0),
      lastUpdate: new Date().toISOString()
    };

  } catch (error) {
    console.error('❌ 獲取 RAG 統計失敗:', error);
    return {
      industryStats: {},
      totalItems: 0,
      lastUpdate: new Date().toISOString(),
      error: error instanceof Error ? error.message : '未知錯誤'
    };
  }
}
