/**
 * SLS AI 平台調試工具
 * 提供開發和測試階段的調試功能
 */

import { SLSFunction, Industry, Language, DifficultyLevel, CustomerType } from '../types';
import { ERROR_CODES } from '../utils/error-handler';

// 調試模式開關
export const DEBUG_MODE = typeof process !== 'undefined' && process.env?.NODE_ENV === 'development';

// 日誌等級
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

// 日誌配置
const LOG_CONFIG = {
  LEVEL: DEBUG_MODE ? LogLevel.DEBUG : LogLevel.ERROR,
  COLORS: {
    [LogLevel.DEBUG]: '\x1b[36m',  // cyan
    [LogLevel.INFO]: '\x1b[32m',   // green
    [LogLevel.WARN]: '\x1b[33m',   // yellow
    [LogLevel.ERROR]: '\x1b[31m',  // red
  },
  RESET: '\x1b[0m'
};

/**
 * 統一日誌記錄器
 */
export class Logger {
  private static instance: Logger;
  private level: LogLevel;

  private constructor() {
    this.level = LOG_CONFIG.LEVEL;
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  private log(level: LogLevel, message: string, data?: any): void {
    if (level < this.level) return;

    const timestamp = new Date().toISOString();
    const levelName = LogLevel[level];
    const color = LOG_CONFIG.COLORS[level];
    const reset = LOG_CONFIG.RESET;
    
    const prefix = `${color}[${timestamp}] ${levelName}${reset}`;
    
    if (data) {
      console.log(`${prefix} ${message}`, data);
    } else {
      console.log(`${prefix} ${message}`);
    }
  }

  debug(message: string, data?: any): void {
    this.log(LogLevel.DEBUG, message, data);
  }

  info(message: string, data?: any): void {
    this.log(LogLevel.INFO, message, data);
  }

  warn(message: string, data?: any): void {
    this.log(LogLevel.WARN, message, data);
  }

  error(message: string, data?: any): void {
    this.log(LogLevel.ERROR, message, data);
  }
}

// 全局日誌記錄器實例
export const logger = Logger.getInstance();

/**
 * 性能監控工具
 */
export class PerformanceMonitor {
  private static timers: Map<string, number> = new Map();

  static start(label: string): void {
    this.timers.set(label, performance.now());
    logger.debug(`⏱️ 開始計時: ${label}`);
  }

  static end(label: string): number {
    const startTime = this.timers.get(label);
    if (!startTime) {
      logger.warn(`⚠️ 計時器未找到: ${label}`);
      return 0;
    }

    const duration = performance.now() - startTime;
    this.timers.delete(label);
    
    logger.debug(`⏱️ 計時結束: ${label} - ${duration.toFixed(2)}ms`);
    return duration;
  }

  static measure<T>(label: string, fn: () => T): T;
  static measure<T>(label: string, fn: () => Promise<T>): Promise<T>;
  static measure<T>(label: string, fn: () => T | Promise<T>): T | Promise<T> {
    this.start(label);
    
    try {
      const result = fn();
      
      if (result instanceof Promise) {
        return result.finally(() => this.end(label));
      } else {
        this.end(label);
        return result;
      }
    } catch (error) {
      this.end(label);
      throw error;
    }
  }
}

/**
 * API 請求監控
 */
export class ApiMonitor {
  private static requests: Map<string, {
    startTime: number;
    endpoint: string;
    method: string;
  }> = new Map();

  static startRequest(id: string, endpoint: string, method: string = 'POST'): void {
    this.requests.set(id, {
      startTime: performance.now(),
      endpoint,
      method
    });
    
    logger.debug(`🌐 API 請求開始: ${method} ${endpoint}`, { id });
  }

  static endRequest(id: string, status: number, responseSize?: number): void {
    const request = this.requests.get(id);
    if (!request) {
      logger.warn(`⚠️ API 請求記錄未找到: ${id}`);
      return;
    }

    const duration = performance.now() - request.startTime;
    this.requests.delete(id);

    const logData = {
      id,
      endpoint: request.endpoint,
      method: request.method,
      status,
      duration: `${duration.toFixed(2)}ms`,
      responseSize: responseSize ? `${responseSize} bytes` : 'unknown'
    };

    if (status >= 200 && status < 300) {
      logger.info(`✅ API 請求成功: ${request.method} ${request.endpoint}`, logData);
    } else {
      logger.error(`❌ API 請求失敗: ${request.method} ${request.endpoint}`, logData);
    }
  }
}

/**
 * 數據驗證工具
 */
export class DataValidator {
  static validateIndustry(industry: unknown): industry is Industry {
    const validIndustries: Industry[] = [
      'insurance', 'real_estate', 'finance', 'technology', 
      'healthcare', 'retail', 'manufacturing', 'education', 'automotive'
    ];
    return typeof industry === 'string' && validIndustries.includes(industry as Industry);
  }

  static validateLanguage(language: unknown): language is Language {
    const validLanguages: Language[] = ['zh-TW', 'zh-CN', 'en-US'];
    return typeof language === 'string' && validLanguages.includes(language as Language);
  }

  static validateDifficulty(difficulty: unknown): difficulty is DifficultyLevel {
    const validDifficulties: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced'];
    return typeof difficulty === 'string' && validDifficulties.includes(difficulty as DifficultyLevel);
  }

  static validateCustomerType(customerType: unknown): customerType is CustomerType {
    const validTypes: CustomerType[] = [
      'busy', 'cautious', 'social', 'analytical', 'impulsive', 'resistant', 'random'
    ];
    return typeof customerType === 'string' && validTypes.includes(customerType as CustomerType);
  }

  static validateSLSFunction(func: unknown): func is SLSFunction {
    const validFunctions: SLSFunction[] = ['teaching', 'simulation', 'analysis', 'general'];
    return typeof func === 'string' && validFunctions.includes(func as SLSFunction);
  }

  static validatePrompt(prompt: unknown): string | null {
    if (typeof prompt !== 'string') {
      return 'Prompt must be a string';
    }
    if (prompt.length === 0) {
      return 'Prompt cannot be empty';
    }
    if (prompt.length > 2000) {
      return 'Prompt is too long (max 2000 characters)';
    }
    return null;
  }
}

/**
 * 測試數據生成器
 */
export class TestDataGenerator {
  static generateRandomPrompt(): string {
    const prompts = [
      '請介紹我們的產品特色',
      '客戶對價格有疑慮，如何回應？',
      '如何處理客戶的拒絕？',
      '建立信任關係的技巧',
      '如何發現客戶需求？'
    ];
    return prompts[Math.floor(Math.random() * prompts.length)];
  }

  static generateRandomIndustry(): Industry {
    const industries: Industry[] = [
      'insurance', 'real_estate', 'finance', 'technology', 'healthcare'
    ];
    return industries[Math.floor(Math.random() * industries.length)];
  }

  static generateRandomCustomerType(): CustomerType {
    const types: CustomerType[] = [
      'busy', 'cautious', 'social', 'analytical', 'impulsive', 'resistant'
    ];
    return types[Math.floor(Math.random() * types.length)];
  }

  static generateRandomDifficulty(): DifficultyLevel {
    const difficulties: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced'];
    return difficulties[Math.floor(Math.random() * difficulties.length)];
  }

  static generateTestScenario() {
    return {
      prompt: this.generateRandomPrompt(),
      industry: this.generateRandomIndustry(),
      customerType: this.generateRandomCustomerType(),
      difficulty: this.generateRandomDifficulty(),
      language: 'zh-TW' as Language
    };
  }
}

/**
 * 錯誤模擬器（用於測試錯誤處理）
 */
export class ErrorSimulator {
  static simulateNetworkError(): Error {
    return new Error('Network error: Failed to fetch');
  }

  static simulateTimeoutError(): Error {
    return new Error('Request timeout');
  }

  static simulateAPIError(status: number = 500): Error {
    return new Error(`API Error: ${status}`);
  }

  static simulateValidationError(field: string): Error {
    return new Error(`Validation error: Invalid ${field}`);
  }

  static async simulateRandomError(): Promise<never> {
    const errors = [
      this.simulateNetworkError(),
      this.simulateTimeoutError(),
      this.simulateAPIError(),
      this.simulateValidationError('input')
    ];
    
    const randomError = errors[Math.floor(Math.random() * errors.length)];
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000)); // 隨機延遲
    throw randomError;
  }
}

/**
 * 系統健康檢查
 */
export class HealthChecker {
  static async checkAPIConnection(): Promise<boolean> {
    try {
      // 這裡應該調用實際的 API 健康檢查端點
      logger.info('🔍 檢查 API 連線狀態...');
      // const response = await fetch('/api/health');
      // return response.ok;
      return true; // 暫時返回 true
    } catch (error) {
      logger.error('❌ API 連線檢查失敗', error);
      return false;
    }
  }

  static checkLocalStorage(): boolean {
    try {
      const testKey = 'sls_test_key';
      const testValue = 'test_value';
      localStorage.setItem(testKey, testValue);
      const retrieved = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);
      return retrieved === testValue;
    } catch (error) {
      logger.error('❌ Local Storage 不可用', error);
      return false;
    }
  }

  static async runFullHealthCheck(): Promise<{
    api: boolean;
    localStorage: boolean;
    overall: boolean;
  }> {
    logger.info('🏥 開始系統健康檢查...');
    
    const apiHealth = await this.checkAPIConnection();
    const storageHealth = this.checkLocalStorage();
    const overall = apiHealth && storageHealth;

    const result = {
      api: apiHealth,
      localStorage: storageHealth,
      overall
    };

    logger.info('🏥 系統健康檢查完成', result);
    return result;
  }
}

// 在開發模式下啟用全局調試 - 僅在瀏覽器環境中
if (typeof window !== 'undefined' && DEBUG_MODE) {
  // 添加全局錯誤處理
  window.addEventListener('error', (event) => {
    logger.error('🚨 全局錯誤', {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      error: event.error
    });
  });

  // 添加未處理的 Promise 拒絕監聽
  window.addEventListener('unhandledrejection', (event) => {
    logger.error('🚨 未處理的 Promise 拒絕', {
      reason: event.reason,
      promise: event.promise
    });
  });

  // 將調試工具添加到全局
  (window as any).SLSDebug = {
    Logger,
    PerformanceMonitor,
    ApiMonitor,
    DataValidator,
    TestDataGenerator,
    ErrorSimulator,
    HealthChecker,
    logger
  };

  logger.info('🔧 調試模式已啟用');
}
