// 銷售模擬 React Hook - 管理對話狀態和互動
import { useState, useCallback, useRef, useEffect } from 'react';
import { 
  DialogueRequest, 
  DialogueResponse, 
  CustomerProfile,
  DialogueContext 
} from '@/types/dialogue';
import { SalesTechnique } from '@/types/sales-technique';
import { RAGResult } from '@/types/rag';

export interface UseSalesSimulationOptions {
  autoCleanup?: boolean;
  maxHistoryLength?: number;
}

export interface SalesSimulationState {
  sessionId: string;
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
  conversationHistory: Array<{
    id: string;
    type: 'user' | 'customer';
    message: string;
    timestamp: number;
    techniqueUsed?: SalesTechnique;
    ragSources?: string[];
  }>;
  currentCustomer: CustomerProfile | null;
  lastResponse: DialogueResponse | null;
  stats: {
    totalTurns: number;
    averageEffectiveness: number;
    techniquesUsed: SalesTechnique[];
  };
}

export function useSalesSimulation(options: UseSalesSimulationOptions = {}) {
  const { autoCleanup = true, maxHistoryLength = 20 } = options;
  
  const [state, setState] = useState<SalesSimulationState>({
    sessionId: generateSessionId(),
    isActive: false,
    isLoading: false,
    error: null,
    conversationHistory: [],
    currentCustomer: null,
    lastResponse: null,
    stats: {
      totalTurns: 0,
      averageEffectiveness: 0,
      techniquesUsed: [],
    },
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  // 開始新的模擬會話
  const startSimulation = useCallback(
    async (customerProfile: CustomerProfile): Promise<void> => {
      setState(prev => ({
        ...prev,
        isActive: true,
        currentCustomer: customerProfile,
        conversationHistory: [],
        error: null,
        sessionId: generateSessionId(),
        stats: {
          totalTurns: 0,
          averageEffectiveness: 0,
          techniquesUsed: [],
        },
      }));
    },
    []
  );

  // 發送消息並獲取客戶回應
  const sendMessage = useCallback(
    async (
      message: string,
      technique: SalesTechnique
    ): Promise<DialogueResponse | null> => {
      if (!state.currentCustomer || !state.isActive) {
        setState(prev => ({ ...prev, error: '模擬會話未啟動' }));
        return null;
      }

      setState(prev => ({ ...prev, isLoading: true, error: null }));

      // 取消之前的請求
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();

      try {
        const request: DialogueRequest = {
          message,
          sessionId: state.sessionId,
          selectedTechnique: technique,
          customerProfile: state.currentCustomer,
        };

        const response = await fetch('/api/dialogue', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || '請求失敗');
        }

        const dialogueResponse: DialogueResponse = await response.json();

        // 更新狀態
        setState(prev => {
          const newHistory = [
            ...prev.conversationHistory,
            {
              id: generateId('user'),
              type: 'user' as const,
              message,
              timestamp: Date.now(),
              techniqueUsed: technique,
            },
            {
              id: generateId('customer'),
              type: 'customer' as const,
              message: dialogueResponse.customerReply,
              timestamp: dialogueResponse.timestamp,
              ragSources: dialogueResponse.ragResults.map(r => r.source.filename),
            },
          ];

          // 限制歷史記錄長度
          const trimmedHistory = newHistory.length > maxHistoryLength
            ? newHistory.slice(-maxHistoryLength)
            : newHistory;

          // 更新統計信息
          const newTechniquesUsed = [...new Set([...prev.stats.techniquesUsed, technique])];
          const totalEffectiveness = prev.stats.averageEffectiveness * prev.stats.totalTurns + 
                                   dialogueResponse.techniqueNode.effectiveness;
          const newTotalTurns = prev.stats.totalTurns + 1;
          const newAverageEffectiveness = totalEffectiveness / newTotalTurns;

          return {
            ...prev,
            conversationHistory: trimmedHistory,
            lastResponse: dialogueResponse,
            isLoading: false,
            stats: {
              totalTurns: newTotalTurns,
              averageEffectiveness: newAverageEffectiveness,
              techniquesUsed: newTechniquesUsed,
            },
          };
        });

        return dialogueResponse;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return null; // 請求被取消，不視為錯誤
        }

        const errorMessage = error instanceof Error ? error.message : '未知錯誤';
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: errorMessage,
        }));

        return null;
      } finally {
        abortControllerRef.current = null;
      }
    },
    [state.currentCustomer, state.isActive, state.sessionId, maxHistoryLength]
  );

  // 結束模擬會話
  const endSimulation = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setState(prev => ({
      ...prev,
      isActive: false,
      isLoading: false,
    }));
  }, []);

  // 重置模擬狀態
  const resetSimulation = useCallback(() => {
    endSimulation();
    setState(prev => ({
      ...prev,
      sessionId: generateSessionId(),
      conversationHistory: [],
      currentCustomer: null,
      lastResponse: null,
      error: null,
      stats: {
        totalTurns: 0,
        averageEffectiveness: 0,
        techniquesUsed: [],
      },
    }));
  }, [endSimulation]);

  // 獲取最後的 RAG 結果
  const getLastRAGResults = useCallback((): RAGResult[] => {
    return state.lastResponse?.ragResults || [];
  }, [state.lastResponse]);

  // 獲取話術分析結果
  const getTechniqueAnalysis = useCallback(() => {
    return state.lastResponse?.techniqueNode || null;
  }, [state.lastResponse]);

  // 獲取下一步建議
  const getNextSuggestions = useCallback((): string[] => {
    return state.lastResponse?.nextSuggestions || [];
  }, [state.lastResponse]);

  // 清理效果
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // 自動清理
  useEffect(() => {
    if (autoCleanup && !state.isActive) {
      const cleanup = async () => {
        try {
          await fetch('/api/dialogue', { method: 'DELETE' });
        } catch (error) {
          console.warn('清理會話失敗:', error);
        }
      };

      const timer = setTimeout(cleanup, 60000); // 1分鐘後清理
      return () => clearTimeout(timer);
    }
  }, [state.isActive, autoCleanup]);

  return {
    // 狀態
    ...state,
    
    // 方法
    startSimulation,
    sendMessage,
    endSimulation,
    resetSimulation,
    
    // 輔助方法
    getLastRAGResults,
    getTechniqueAnalysis,
    getNextSuggestions,
    
    // 計算屬性
    canSendMessage: state.isActive && !state.isLoading && state.currentCustomer !== null,
    hasConversation: state.conversationHistory.length > 0,
    currentTurn: Math.floor(state.conversationHistory.length / 2) + 1,
  };
}

// 輔助函數
function generateSessionId(): string {
  return `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 自定義 Hook：管理客戶檔案
export function useCustomerProfiles() {
  const [profiles, setProfiles] = useState<CustomerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const createProfile = useCallback(async (profileData: Partial<CustomerProfile>): Promise<CustomerProfile> => {
    const newProfile: CustomerProfile = {
      id: generateId('customer'),
      name: profileData.name || '未命名客戶',
      industry: profileData.industry || 'Technology',
      role: profileData.role || 'Manager',
      painPoints: profileData.painPoints || [],
      budget: profileData.budget || 'medium',
      decisionMakingStyle: profileData.decisionMakingStyle || 'analytical',
      communicationStyle: profileData.communicationStyle || 'direct',
      objections: profileData.objections || [],
      ...profileData,
    };

    setProfiles(prev => [...prev, newProfile]);
    return newProfile;
  }, []);

  const updateProfile = useCallback((id: string, updates: Partial<CustomerProfile>) => {
    setProfiles(prev => 
      prev.map(profile => 
        profile.id === id ? { ...profile, ...updates } : profile
      )
    );
  }, []);

  const deleteProfile = useCallback((id: string) => {
    setProfiles(prev => prev.filter(profile => profile.id !== id));
  }, []);

  const getProfile = useCallback((id: string): CustomerProfile | undefined => {
    return profiles.find(profile => profile.id === id);
  }, [profiles]);

  return {
    profiles,
    isLoading,
    createProfile,
    updateProfile,
    deleteProfile,
    getProfile,
  };
}
