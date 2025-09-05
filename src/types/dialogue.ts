// 對話相關類型定義
import { SalesTechnique, TechniqueNode } from './sales-technique';
import { RAGResult, HallucinationFlag } from './rag';

export interface DialogueRequest {
  message: string;
  sessionId: string;
  selectedTechnique: SalesTechnique;
  customerProfile: CustomerProfile;
  context?: DialogueContext;
}

export interface DialogueResponse {
  customerReply: string;
  aiAnalysis: AIAnalysis;
  ragResults: RAGResult[];
  techniqueNode: TechniqueNode;
  nextSuggestions: string[];
  sessionId: string;
  timestamp: number;
}

export interface DialogueContext {
  conversationHistory: ConversationTurn[];
  customerMood: CustomerMood;
  productContext: ProductContext;
  salesStage: SalesStage;
}

export interface ConversationTurn {
  id: string;
  speaker: 'salesperson' | 'customer';
  message: string;
  timestamp: number;
  techniqueUsed?: SalesTechnique;
  ragSources?: string[];
}

export interface CustomerProfile {
  id: string;
  name: string;
  industry: string;
  role: string;
  painPoints: string[];
  budget: BudgetRange;
  decisionMakingStyle: DecisionStyle;
  communicationStyle: CommunicationStyle;
  objections: string[];
}

export interface AIAnalysis {
  confidenceScore: number;
  modelReply: string;
  reasoningProcess: string;
  hallucinationFlags: HallucinationFlag[];
  techniqueEffectiveness: number;
}

export type CustomerMood = 'interested' | 'skeptical' | 'hostile' | 'neutral' | 'engaged';
export type BudgetRange = 'low' | 'medium' | 'high' | 'enterprise';
export type DecisionStyle = 'analytical' | 'intuitive' | 'consensus' | 'authoritative';
export type CommunicationStyle = 'direct' | 'relationship-focused' | 'data-driven' | 'creative';
export type SalesStage = 'prospecting' | 'qualifying' | 'presenting' | 'handling-objections' | 'closing' | 'follow-up';

export interface ProductContext {
  productId: string;
  name: string;
  category: string;
  keyFeatures: string[];
  benefits: string[];
  pricingTier: string;
}
