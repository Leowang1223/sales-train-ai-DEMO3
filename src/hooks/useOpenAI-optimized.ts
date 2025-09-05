/**
 * 優化的 useOpenAI Hook
 * 整合錯誤處理、調試和性能監控
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { 
  callOpenAI, 
  startScriptTeaching,
  startScenarioSimulation,
  startPerformanceAnalysis,
  searchKnowledgeBase,
  addKnowledgeItem,
  getRAGStats
} from '@/services/ai-service';
import { 
  Industry, 
  ContextBlock, 
  SalesCoachResponse, 
  Language, 
  DifficultyLevel, 
  CustomerType, 
  SLSFunction 
} from '@/types';
import { handleError, safeAsync, withRetry, createError, ERROR_CODES } from '@/utils/error-handler';
import { logger, PerformanceMonitor, ApiMonitor, DataValidator } from '@/utils/debug';
import type { KnowledgeItem } from '@/services/rag-service';

// Hook 狀態接口
interface UseOpenAIState {
  isLoading: boolean;
  error: string | null;
  response: SLSResponse | null;
  currentFunction: SLSFunction;
  conversationHistory: OpenAIMessage[];
  ragStats?: any;
  currentLanguage: Language;
  requestCount: number;
  lastRequestTime?: Date;
}

// OpenAI 訊息接口
interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: Date;
  functionType?: SLSFunction;
}

// SLS 回應接口
interface SLSResponse {
  content: string;
  functionType: SLSFunction;
  timestamp: Date;
  rawResponse?: SalesCoachResponse;
  language?: Language;
  conversationId?: string;
  processingTime?: number;
}

// 生成內容請求參數
interface GenerateContentRequest {
  prompt: string;
  industry?: Industry;
  contextBlock?: ContextBlock;
  functionType?: SLSFunction;
  conversationId?: string;
  useRAG?: boolean;
  language?: Language;
}

/**
 * 優化的 useOpenAI Hook
 */
export default function useOpenAI(defaultIndustry: Industry = 'insurance') {
  const [state, setState] = useState<UseOpenAIState>({
    isLoading: false,
    error: null,
    response: null,
    currentFunction: 'general',
    conversationHistory: [],
    currentLanguage: 'zh-TW',
    requestCount: 0
  });

  // 使用 ref 來避免在依賴數組中包含整個 state
  const stateRef = useRef(state);
  stateRef.current = state;

  // 生成唯一的請求 ID
  const generateRequestId = useCallback(() => {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // 處理錯誤的統一方法
  const handleErrorState = useCallback((error: unknown, context: string) => {
    const errorResult = handleError(error, {
      component: 'useOpenAI',
      action: context,
      data: { industry: defaultIndustry, requestCount: stateRef.current.requestCount }
    });

    setState(prev => ({
      ...prev,
      isLoading: false,
      error: errorResult.message
    }));

    return errorResult;
  }, [defaultIndustry]);

  // 處理 AI 回應的統一方法
  const processAIResponse = useCallback((
    response: unknown, 
    functionType: SLSFunction,
    startTime: number,
    conversationId?: string
  ): SLSResponse => {
    const processingTime = performance.now() - startTime;
    
    let content: string;
    let rawResponse: SalesCoachResponse | undefined;

    if (typeof response === 'object' && response !== null && 'next_utterance' in response) {
      rawResponse = response as SalesCoachResponse;
      content = rawResponse.next_utterance || JSON.stringify(rawResponse);
    } else if (typeof response === 'string') {
      content = response;
    } else {
      content = JSON.stringify(response);
    }

    const slsResponse: SLSResponse = {
      content,
      functionType,
      timestamp: new Date(),
      rawResponse,
      language: stateRef.current.currentLanguage,
      conversationId,
      processingTime
    };

    logger.debug('✅ AI 回應處理完成', {
      functionType,
      contentLength: content.length,
      processingTime: `${processingTime.toFixed(2)}ms`,
      hasRawResponse: !!rawResponse
    });

    return slsResponse;
  }, []);

  // 更新對話歷史
  const updateConversationHistory = useCallback((
    userMessage: string, 
    aiResponse: string, 
    functionType: SLSFunction
  ) => {
    const timestamp = new Date();
    
    setState(prev => ({
      ...prev,
      conversationHistory: [
        ...prev.conversationHistory.slice(-48), // 保持最近 50 條記錄
        {
          role: 'user',
          content: userMessage,
          timestamp,
          functionType
        },
        {
          role: 'assistant',
          content: aiResponse,
          timestamp,
          functionType
        }
      ]
    }));
  }, []);

  // 生成內容
  const generateContent = useCallback(async (request: GenerateContentRequest): Promise<SLSResponse> => {
    const requestId = generateRequestId();
    const startTime = performance.now();

    logger.info('🤖 開始生成內容', {
      requestId,
      prompt: request.prompt.substring(0, 100) + '...',
      industry: request.industry || defaultIndustry,
      functionType: request.functionType || 'general'
    });

    // 驗證輸入
    const promptValidation = DataValidator.validatePrompt(request.prompt);
    if (promptValidation) {
      throw createError(promptValidation, 'VALIDATION_ERROR', {
        component: 'useOpenAI',
        action: 'generateContent',
        data: { requestId, prompt: request.prompt.substring(0, 100) }
      });
    }

    if (request.industry && !DataValidator.validateIndustry(request.industry)) {
      throw createError('無效的產業類型', 'INVALID_INDUSTRY', {
        component: 'useOpenAI',
        action: 'generateContent',
        data: { requestId, industry: request.industry }
      });
    }

    try {
      setState(prev => ({ 
        ...prev, 
        isLoading: true, 
        error: null,
        requestCount: prev.requestCount + 1,
        lastRequestTime: new Date()
      }));

      ApiMonitor.startRequest(requestId, '/api/openai', 'POST');

      const result = await PerformanceMonitor.measure(`generateContent-${requestId}`, async () => {
        return await withRetry(
          async () => {
            const response = await callOpenAI({
              message: request.prompt,
              industry: request.industry || defaultIndustry,
              contextBlock: request.contextBlock,
              slsFunction: request.functionType,
              conversationId: request.conversationId,
              useRAG: request.useRAG !== false
            });
            return response;
          },
          3, // 最多重試 3 次
          1000, // 初始延遲 1 秒
          {
            component: 'useOpenAI',
            action: 'generateContent',
            data: { requestId }
          }
        );
      });

      ApiMonitor.endRequest(requestId, 200, JSON.stringify(result).length);

      const slsResponse = processAIResponse(
        result, 
        request.functionType || 'general', 
        startTime,
        request.conversationId
      );

      setState(prev => ({
        ...prev,
        isLoading: false,
        response: slsResponse,
        currentFunction: request.functionType || prev.currentFunction
      }));

      // 更新對話歷史
      updateConversationHistory(
        request.prompt, 
        slsResponse.content, 
        request.functionType || 'general'
      );

      logger.info('✅ 內容生成成功', {
        requestId,
        contentLength: slsResponse.content.length,
        processingTime: slsResponse.processingTime
      });

      return slsResponse;

    } catch (error) {
      ApiMonitor.endRequest(requestId, 500);
      handleErrorState(error, 'generateContent');
      throw error;
    }
  }, [defaultIndustry, generateRequestId, processAIResponse, updateConversationHistory, handleErrorState]);

  // 話術教學
  const startTeaching = useCallback(async (
    topic?: string, 
    conversationId?: string,
    language?: Language
  ): Promise<SLSResponse> => {
    const requestId = generateRequestId();
    const startTime = performance.now();

    logger.info('📚 開始話術教學', { requestId, topic, conversationId, language });

    try {
      setState(prev => ({ 
        ...prev, 
        isLoading: true, 
        error: null,
        requestCount: prev.requestCount + 1,
        lastRequestTime: new Date()
      }));

      ApiMonitor.startRequest(requestId, '/api/teaching', 'POST');

      const result = await PerformanceMonitor.measure(`startTeaching-${requestId}`, async () => {
        return await startScriptTeaching({
          industry: defaultIndustry,
          topic,
          conversationId
        });
      });

      ApiMonitor.endRequest(requestId, 200, JSON.stringify(result).length);

      const slsResponse = processAIResponse(result, 'teaching', startTime, conversationId);

      setState(prev => ({
        ...prev,
        isLoading: false,
        response: slsResponse,
        currentFunction: 'teaching'
      }));

      updateConversationHistory(
        topic || '開始話術教學',
        slsResponse.content,
        'teaching'
      );

      logger.info('✅ 話術教學啟動成功', { requestId, topic });
      return slsResponse;

    } catch (error) {
      ApiMonitor.endRequest(requestId, 500);
      handleErrorState(error, 'startTeaching');
      throw error;
    }
  }, [defaultIndustry, generateRequestId, processAIResponse, updateConversationHistory, handleErrorState]);

  // 情境模擬
  const startSimulation = useCallback(async (
    scenario?: string,
    difficulty?: DifficultyLevel,
    conversationId?: string,
    customerType?: CustomerType,
    language?: Language
  ): Promise<SLSResponse> => {
    const requestId = generateRequestId();
    const startTime = performance.now();

    logger.info('🎭 開始情境模擬', { 
      requestId, scenario, difficulty, customerType, conversationId, language 
    });

    // 驗證參數
    if (difficulty && !DataValidator.validateDifficulty(difficulty)) {
      throw createError('無效的難度等級', 'VALIDATION_ERROR', {
        component: 'useOpenAI',
        action: 'startSimulation',
        data: { requestId, difficulty }
      });
    }

    if (customerType && !DataValidator.validateCustomerType(customerType)) {
      throw createError('無效的客戶類型', 'VALIDATION_ERROR', {
        component: 'useOpenAI',
        action: 'startSimulation',
        data: { requestId, customerType }
      });
    }

    try {
      setState(prev => ({ 
        ...prev, 
        isLoading: true, 
        error: null,
        requestCount: prev.requestCount + 1,
        lastRequestTime: new Date()
      }));

      ApiMonitor.startRequest(requestId, '/api/simulation', 'POST');

      const result = await PerformanceMonitor.measure(`startSimulation-${requestId}`, async () => {
        return await startScenarioSimulation({
          industry: defaultIndustry,
          scenario,
          difficulty,
          conversationId,
          customerType
        });
      });

      ApiMonitor.endRequest(requestId, 200, JSON.stringify(result).length);

      const slsResponse = processAIResponse(result, 'simulation', startTime, conversationId);

      setState(prev => ({
        ...prev,
        isLoading: false,
        response: slsResponse,
        currentFunction: 'simulation'
      }));

      updateConversationHistory(
        scenario || '開始情境模擬',
        slsResponse.content,
        'simulation'
      );

      logger.info('✅ 情境模擬啟動成功', { requestId, scenario, difficulty, customerType });
      return slsResponse;

    } catch (error) {
      ApiMonitor.endRequest(requestId, 500);
      handleErrorState(error, 'startSimulation');
      throw error;
    }
  }, [defaultIndustry, generateRequestId, processAIResponse, updateConversationHistory, handleErrorState]);

  // 表現分析
  const startAnalysis = useCallback(async (
    conversationText?: string,
    analysisType?: 'dialogue' | 'technique' | 'overall',
    conversationId?: string,
    language?: Language
  ): Promise<SLSResponse> => {
    const requestId = generateRequestId();
    const startTime = performance.now();

    logger.info('📊 開始表現分析', { 
      requestId, analysisType, conversationId, language,
      textLength: conversationText?.length || 0
    });

    try {
      setState(prev => ({ 
        ...prev, 
        isLoading: true, 
        error: null,
        requestCount: prev.requestCount + 1,
        lastRequestTime: new Date()
      }));

      ApiMonitor.startRequest(requestId, '/api/analysis', 'POST');

      const result = await PerformanceMonitor.measure(`startAnalysis-${requestId}`, async () => {
        return await startPerformanceAnalysis({
          industry: defaultIndustry,
          conversationText,
          analysisType,
          conversationId
        });
      });

      ApiMonitor.endRequest(requestId, 200, JSON.stringify(result).length);

      const slsResponse = processAIResponse(result, 'analysis', startTime, conversationId);

      setState(prev => ({
        ...prev,
        isLoading: false,
        response: slsResponse,
        currentFunction: 'analysis'
      }));

      updateConversationHistory(
        conversationText || '開始表現分析',
        slsResponse.content,
        'analysis'
      );

      logger.info('✅ 表現分析完成', { requestId, analysisType });
      return slsResponse;

    } catch (error) {
      ApiMonitor.endRequest(requestId, 500);
      handleErrorState(error, 'startAnalysis');
      throw error;
    }
  }, [defaultIndustry, generateRequestId, processAIResponse, updateConversationHistory, handleErrorState]);

  // 清除錯誤
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
    logger.debug('🧹 錯誤已清除');
  }, []);

  // 清除對話歷史
  const clearHistory = useCallback(() => {
    setState(prev => ({ 
      ...prev, 
      conversationHistory: [],
      response: null 
    }));
    logger.debug('🧹 對話歷史已清除');
  }, []);

  // 切換語言
  const switchLanguage = useCallback((language: Language) => {
    if (!DataValidator.validateLanguage(language)) {
      logger.warn('⚠️ 無效的語言設定', { language });
      return;
    }

    setState(prev => ({ ...prev, currentLanguage: language }));
    logger.info('🌐 語言已切換', { language });
  }, []);

  // 獲取 RAG 統計資訊
  const refreshRAGStats = useCallback(async () => {
    try {
      const stats = await getRAGStats();
      setState(prev => ({ ...prev, ragStats: stats }));
      logger.debug('📊 RAG 統計資訊已更新', stats);
    } catch (error) {
      logger.error('❌ 獲取 RAG 統計資訊失敗', error);
    }
  }, []);

  // 組件卸載時的清理
  useEffect(() => {
    return () => {
      logger.debug('🧹 useOpenAI hook 清理完成');
    };
  }, []);

  return {
    // 狀態
    ...state,
    
    // 方法
    generateContent,
    startTeaching,
    startSimulation,
    startAnalysis,
    clearError,
    clearHistory,
    switchLanguage,
    refreshRAGStats,
    
    // 調試資訊（僅在開發模式下提供）
    ...(process.env.NODE_ENV === 'development' && {
      debug: {
        requestCount: state.requestCount,
        lastRequestTime: state.lastRequestTime,
        conversationLength: state.conversationHistory.length
      }
    })
  };
}
