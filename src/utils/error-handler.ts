/**
 * 統一錯誤處理工具
 * 提供一致的錯誤處理和日誌記錄
 */

export interface ErrorContext {
  component: string;
  action: string;
  data?: any;
}

export interface ErrorResult {
  message: string;
  code?: string;
  details?: any;
}

export class SLSError extends Error {
  public code: string;
  public context: ErrorContext;
  public originalError?: Error;

  constructor(message: string, code: string, context: ErrorContext, originalError?: Error) {
    super(message);
    this.name = 'SLSError';
    this.code = code;
    this.context = context;
    this.originalError = originalError;
  }
}

/**
 * 處理和格式化錯誤
 */
export function handleError(error: unknown, context: ErrorContext): ErrorResult {
  let message: string;
  let code: string = 'UNKNOWN_ERROR';
  let details: any = null;

  if (error instanceof SLSError) {
    message = error.message;
    code = error.code;
    details = {
      context: error.context,
      originalError: error.originalError?.message
    };
  } else if (error instanceof Error) {
    message = error.message;
    code = 'RUNTIME_ERROR';
    details = { stack: error.stack };
  } else if (typeof error === 'string') {
    message = error;
    code = 'STRING_ERROR';
  } else {
    message = '未知錯誤';
    code = 'UNKNOWN_ERROR';
    details = error;
  }

  // 統一日誌記錄
  console.error(`[${context.component}] ${context.action} 失敗:`, {
    message,
    code,
    context,
    details,
    timestamp: new Date().toISOString()
  });

  return { message, code, details };
}

/**
 * API 錯誤類型
 */
export const ERROR_CODES = {
  // 網路相關
  NETWORK_ERROR: 'NETWORK_ERROR',
  API_TIMEOUT: 'API_TIMEOUT',
  API_RATE_LIMIT: 'API_RATE_LIMIT',
  
  // AI 服務相關
  AI_SERVICE_ERROR: 'AI_SERVICE_ERROR',
  INVALID_RESPONSE: 'INVALID_RESPONSE',
  PROMPT_TOO_LONG: 'PROMPT_TOO_LONG',
  
  // RAG 相關
  RAG_SEARCH_ERROR: 'RAG_SEARCH_ERROR',
  KNOWLEDGE_NOT_FOUND: 'KNOWLEDGE_NOT_FOUND',
  
  // 驗證相關
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INDUSTRY: 'INVALID_INDUSTRY',
  INVALID_FUNCTION: 'INVALID_FUNCTION',
  
  // 其他
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  RUNTIME_ERROR: 'RUNTIME_ERROR'
} as const;

/**
 * 創建特定類型的錯誤
 */
export function createError(
  message: string, 
  code: keyof typeof ERROR_CODES,
  context: ErrorContext,
  originalError?: Error
): SLSError {
  return new SLSError(message, ERROR_CODES[code], context, originalError);
}

/**
 * 檢查是否為特定類型的錯誤
 */
export function isErrorCode(error: unknown, code: keyof typeof ERROR_CODES): boolean {
  return error instanceof SLSError && error.code === ERROR_CODES[code];
}

/**
 * 安全的異步操作包裝器
 */
export async function safeAsync<T>(
  operation: () => Promise<T>,
  context: ErrorContext
): Promise<{ success: true; data: T } | { success: false; error: ErrorResult }> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    const errorResult = handleError(error, context);
    return { success: false, error: errorResult };
  }
}

/**
 * 重試機制
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000,
  context: ErrorContext
): Promise<T> {
  let lastError: unknown;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      console.warn(`[${context.component}] ${context.action} 重試 ${attempt}/${maxRetries}:`, error);
      
      if (attempt === maxRetries) {
        break;
      }
      
      // 指數退避
      await new Promise(resolve => setTimeout(resolve, delayMs * Math.pow(2, attempt - 1)));
    }
  }
  
  throw createError(
    `操作失敗，已重試 ${maxRetries} 次`,
    'RUNTIME_ERROR',
    context,
    lastError instanceof Error ? lastError : new Error(String(lastError))
  );
}
