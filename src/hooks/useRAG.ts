// RAG Hook - 管理文檔上傳、搜索和分析
import { useState, useCallback, useRef } from 'react';
import { RAGRequest, RAGResponse, RAGResult, DocumentProcessingResult } from '@/types/rag';

export interface UseRAGOptions {
  maxDocuments?: number;
  autoSearch?: boolean;
}

export interface RAGState {
  documents: DocumentProcessingResult[];
  isUploading: boolean;
  isSearching: boolean;
  searchResults: RAGResult[];
  lastQuery: string;
  error: string | null;
  searchHistory: Array<{
    query: string;
    timestamp: number;
    resultsCount: number;
  }>;
}

export function useRAG(options: UseRAGOptions = {}) {
  const { maxDocuments = 10, autoSearch = false } = options;
  
  const [state, setState] = useState<RAGState>({
    documents: [],
    isUploading: false,
    isSearching: false,
    searchResults: [],
    lastQuery: '',
    error: null,
    searchHistory: [],
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  // 上傳文檔
  const uploadDocument = useCallback(
    async (file: File): Promise<DocumentProcessingResult | null> => {
      if (state.documents.length >= maxDocuments) {
        setState(prev => ({ 
          ...prev, 
          error: `最多只能上傳 ${maxDocuments} 個文檔` 
        }));
        return null;
      }

      setState(prev => ({ ...prev, isUploading: true, error: null }));

      try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/rag/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || '上傳失敗');
        }

        const result: DocumentProcessingResult = await response.json();

        setState(prev => ({
          ...prev,
          documents: [...prev.documents, result],
          isUploading: false,
        }));

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '上傳失敗';
        setState(prev => ({
          ...prev,
          isUploading: false,
          error: errorMessage,
        }));
        return null;
      }
    },
    [state.documents.length, maxDocuments]
  );

  // 批量上傳文檔
  const uploadDocuments = useCallback(
    async (files: FileList | File[]): Promise<DocumentProcessingResult[]> => {
      const fileArray = Array.from(files);
      const results: DocumentProcessingResult[] = [];

      for (const file of fileArray) {
        const result = await uploadDocument(file);
        if (result) {
          results.push(result);
        }
      }

      return results;
    },
    [uploadDocument]
  );

  // 搜索文檔
  const searchDocuments = useCallback(
    async (
      query: string,
      options: Partial<RAGRequest> = {}
    ): Promise<RAGResult[]> => {
      if (!query.trim()) {
        setState(prev => ({ ...prev, error: '搜索查詢不能為空' }));
        return [];
      }

      setState(prev => ({ ...prev, isSearching: true, error: null }));

      // 取消之前的搜索請求
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();

      try {
        const request: RAGRequest = {
          query,
          sessionId: generateSessionId(),
          topK: 5,
          minScore: 0.7,
          ...options,
        };

        const response = await fetch('/api/rag', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || '搜索失敗');
        }

        const ragResponse: RAGResponse = await response.json();

        setState(prev => ({
          ...prev,
          searchResults: ragResponse.results,
          lastQuery: query,
          isSearching: false,
          searchHistory: [
            ...prev.searchHistory,
            {
              query,
              timestamp: Date.now(),
              resultsCount: ragResponse.results.length,
            },
          ].slice(-10), // 保留最近10次搜索
        }));

        return ragResponse.results;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return []; // 請求被取消
        }

        const errorMessage = error instanceof Error ? error.message : '搜索失敗';
        setState(prev => ({
          ...prev,
          isSearching: false,
          error: errorMessage,
        }));
        return [];
      } finally {
        abortControllerRef.current = null;
      }
    },
    []
  );

  // 清除搜索結果
  const clearSearchResults = useCallback(() => {
    setState(prev => ({
      ...prev,
      searchResults: [],
      lastQuery: '',
    }));
  }, []);

  // 刪除文檔
  const removeDocument = useCallback((documentId: string) => {
    setState(prev => ({
      ...prev,
      documents: prev.documents.filter(doc => doc.documentId !== documentId),
    }));
  }, []);

  // 清除所有文檔
  const clearDocuments = useCallback(() => {
    setState(prev => ({
      ...prev,
      documents: [],
      searchResults: [],
      lastQuery: '',
    }));
  }, []);

  // 獲取文檔統計
  const getDocumentStats = useCallback(() => {
    const totalChunks = state.documents.reduce((sum, doc) => sum + doc.chunks.length, 0);
    const totalProcessingTime = state.documents.reduce((sum, doc) => sum + doc.processingTime, 0);
    const successfulDocs = state.documents.filter(doc => doc.status === 'success').length;

    return {
      totalDocuments: state.documents.length,
      successfulDocuments: successfulDocs,
      totalChunks,
      averageProcessingTime: state.documents.length > 0 ? totalProcessingTime / state.documents.length : 0,
    };
  }, [state.documents]);

  // 檢查 RAG 服務健康狀態
  const checkHealth = useCallback(async () => {
    try {
      const response = await fetch('/api/rag', { method: 'GET' });
      const healthData = await response.json();
      return healthData;
    } catch (error) {
      console.error('RAG health check failed:', error);
      return { status: 'unhealthy', error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }, []);

  // 自動搜索（當有新文檔上傳時）
  React.useEffect(() => {
    if (autoSearch && state.documents.length > 0 && state.lastQuery) {
      searchDocuments(state.lastQuery);
    }
  }, [state.documents.length, autoSearch, state.lastQuery, searchDocuments]);

  return {
    // 狀態
    ...state,
    
    // 方法
    uploadDocument,
    uploadDocuments,
    searchDocuments,
    clearSearchResults,
    removeDocument,
    clearDocuments,
    checkHealth,
    
    // 輔助方法
    getDocumentStats,
    
    // 計算屬性
    hasDocuments: state.documents.length > 0,
    hasResults: state.searchResults.length > 0,
    canUpload: state.documents.length < maxDocuments && !state.isUploading,
    canSearch: !state.isSearching && state.documents.length > 0,
  };
}

// 增強搜索 Hook - 結合自然語言查詢
export function useEnhancedRAG() {
  const rag = useRAG();
  const [isGenerating, setIsGenerating] = useState(false);
  const [enhancedResponse, setEnhancedResponse] = useState<string>('');

  const generateEnhancedResponse = useCallback(
    async (query: string, context?: string): Promise<string> => {
      setIsGenerating(true);
      
      try {
        // 首先進行 RAG 搜索
        const ragResults = await rag.searchDocuments(query);
        
        if (ragResults.length === 0) {
          setEnhancedResponse('沒有找到相關的文檔內容。');
          return '沒有找到相關的文檔內容。';
        }

        // 調用增強生成 API
        const response = await fetch('/api/rag/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query,
            ragResults,
            context,
          }),
        });

        if (!response.ok) {
          throw new Error('增強回應生成失敗');
        }

        const data = await response.json();
        setEnhancedResponse(data.response);
        return data.response;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '生成增強回應失敗';
        setEnhancedResponse(`錯誤: ${errorMessage}`);
        return `錯誤: ${errorMessage}`;
      } finally {
        setIsGenerating(false);
      }
    },
    [rag]
  );

  return {
    ...rag,
    isGenerating,
    enhancedResponse,
    generateEnhancedResponse,
  };
}

// 輔助函數
function generateSessionId(): string {
  return `rag_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// React import (為了 useEffect)
import React from 'react';
