import { SalesStage } from '@/libs/sales-stages';

// 產業類型
export type Industry = 'insurance' | 'real_estate' | 'finance' | 'technology' | 'healthcare' | 'retail' | 'manufacturing' | 'education' | 'automotive';

// 新增語言類型
export type Language = 'zh-TW' | 'zh-CN' | 'en-US';

// 新增難度等級類型
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

// 新增客戶類型
export type CustomerType = 'busy' | 'cautious' | 'social' | 'analytical' | 'impulsive' | 'resistant' | 'random';

// SLS 功能類型
export type SLSFunction = 'teaching' | 'simulation' | 'analysis' | 'general';

// 確定性分數接口
export interface CertaintyScores {
  product: number;
  company: number; 
  salesperson: number;
}

// 產品資訊接口
export interface ProductInfo {
  name: string;
  price: string;
  USP: string; // Unique Selling Proposition
  ROI: string; // Return on Investment
  features?: string[];
  benefits?: string[];
}

// 潛在客戶資訊接口
export interface ProspectInfo {
  name: string;
  role: string;
  company: string;
  pain_points: string;
  budget: string;
  authority_level?: string;
  timeline?: string;
  current_solution?: string;
}

// 通話目標類型
export type CallGoal = 'schedule_demo' | 'sign_PO' | 'collect_deposit' | 'qualify_prospect' | 'follow_up' | 'upsell' | 'renewal';

// 通話渠道類型
export type Channel = 'phone' | 'zoom' | 'in_person' | 'email' | 'text';

// 情境塊接口
export interface ContextBlock {
  product: ProductInfo;
  prospect: ProspectInfo;
  call_goal: CallGoal;
  language: string;
  channel: Channel;
  session_id?: string;
  timestamp?: string;
}

// 生成內容請求接口
export interface GenerateContentRequest {
  prompt: string;
  industry: Industry;
  scenario?: string;
  contextBlock?: ContextBlock; // 新增情境塊
}

// 新的銷售教練回應介面 (基於 JSON Schema)
export interface SalesCoachResponse {
  next_utterance: string;
  stage: SalesStage;
  coach_tip?: string;
  theory_source?: string; // 理論來源標註
  score: {
    clarity: number; // 1-5
    empathy: number; // 1-5
    objection_handling: number; // 1-5
  };
  sources: Array<{
    id: string;
    title: string;
    snippet?: string;
  }>;
  uncertainty: number; // 0-1
  safety: {
    compliance_flags?: string[];
    banned_claim_triggered: boolean;
  };
}

// 舊的回應介面 (保留向後兼容)
export interface SalesResponse {
  stage: SalesStage;
  certainty_scores: CertaintyScores;
  response: string;
  next_actions: string[];
  sales_tips: string[];
}

// 訊息接口
export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  industry?: string;
  scenario?: string;
}

// 情境模板接口
export interface ScenarioTemplate {
  id: number;
  title: string;
  industry: Industry;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  objectives: string[];
  context: ContextBlock;
}

// Hook 狀態接口
export interface UseOpenAIState {
  isLoading: boolean;
  response: SalesResponse;
  currentStage: SalesStage;
  certaintyScores: CertaintyScores;
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>;
  error: string | null;
}
