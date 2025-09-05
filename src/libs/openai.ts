/**
 * OpenAI 客戶端和配置管理
 * 統一的 AI 服務配置，移除舊的模型調整參數
 */

import OpenAI from 'openai';

// 環境變數驗證
function validateEnvironment() {
  // 在客戶端和服務端都嘗試獲取 API key
  const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  
  if (!apiKey) {
    console.warn('⚠️ OpenAI API Key 未設置');
    console.log('🔍 Environment check:', {
      hasOPENAI_API_KEY: !!process.env.OPENAI_API_KEY,
      hasNEXT_PUBLIC_OPENAI_API_KEY: !!process.env.NEXT_PUBLIC_OPENAI_API_KEY,
      environment: typeof window !== 'undefined' ? 'client' : 'server'
    });
    return null;
  }
  
  console.log('✅ OpenAI API Key 已配置');
  return apiKey;
}

// OpenAI 客戶端初始化
const apiKey = validateEnvironment();
if (!apiKey) {
  console.error('❌ OpenAI API Key 未配置！請檢查 .env.local 文件中的 OPENAI_API_KEY 設定');
  throw new Error('OpenAI API Key is required but not configured');
}

export const openaiClient = new OpenAI({
  apiKey: apiKey
  // Removed dangerouslyAllowBrowser: true for security
});

// 統一的 AI 服務配置
export const OPENAI_CONFIG = {
  // 基本配置
  model: 'gpt-4o',
  
  // 驗證函數
  isConfigured: () => !!validateEnvironment(),
  
  // 獲取配置信息（用於調試）
  getConfigInfo: () => ({
    hasApiKey: !!validateEnvironment(),
    apiKeyLength: validateEnvironment()?.length || 0,
    model: 'gpt-4o',
    envKeys: {
      OPENAI_API_KEY: !!process.env.OPENAI_API_KEY,
      NEXT_PUBLIC_OPENAI_API_KEY: !!process.env.NEXT_PUBLIC_OPENAI_API_KEY
    }
  })
};

// 導出給其他模組使用
export { validateEnvironment };
