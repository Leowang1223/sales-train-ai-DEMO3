// 銷售技巧相關類型定義
import { ConversationTurn } from './dialogue';

export interface TechniqueNode {
  id: string;
  technique: SalesTechnique;
  stage: SalesStage;
  description: string;
  keyPoints: string[];
  expectedOutcome: string;
  nextSteps: string[];
  effectiveness: number;
  confidence: number;
}

export interface TechniqueTemplate {
  id: string;
  name: string;
  technique: SalesTechnique;
  stages: TechniqueStage[];
  description: string;
  examples: TechniqueExample[];
  keywords: string[];
  successMetrics: string[];
}

export interface TechniqueStage {
  id: string;
  name: string;
  order: number;
  description: string;
  prompts: string[];
  expectedResponses: string[];
  transitionTriggers: string[];
}

export interface TechniqueExample {
  id: string;
  scenario: string;
  context: string;
  salespersonLine: string;
  customerResponse: string;
  analysis: string;
  effectiveness: number;
}

export interface TechniqueAnalysis {
  technique: SalesTechnique;
  usage: TechniqueUsage;
  effectiveness: number;
  confidence: number;
  suggestions: string[];
  nextOptimalTechnique?: SalesTechnique;
  reasoning: string;
}

export interface TechniqueUsage {
  detected: boolean;
  accuracy: number;
  keyPhrases: string[];
  stageAlignment: number;
  contextRelevance: number;
}

export type SalesTechnique = 
  | 'AIDA'          // Attention, Interest, Desire, Action
  | 'SPIN'          // Situation, Problem, Implication, Need-payoff
  | 'Challenger'    // Challenger Sale
  | 'FAB'           // Features, Advantages, Benefits
  | 'GPCT';         // Goals, Plans, Challenges, Timeline

export type SalesStage = 
  | 'prospecting' 
  | 'qualifying' 
  | 'presenting' 
  | 'handling-objections' 
  | 'closing' 
  | 'follow-up';

export type SalesTechniqueConfig = {
  [key in SalesTechnique]: {
    name: string;
    description: string;
    stages: string[];
    keyQuestions: string[];
    successIndicators: string[];
    commonMistakes: string[];
    bestPractices: string[];
  };
}

export interface SimulationConfig {
  technique: SalesTechnique;
  customerProfile: string;
  productCategory: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // minutes
  objectives: string[];
}

export interface SimulationResult {
  sessionId: string;
  config: SimulationConfig;
  turns: ConversationTurn[];
  analysis: SessionAnalysis;
  score: number;
  completedAt: number;
}

export interface SessionAnalysis {
  overallEffectiveness: number;
  techniqueUsage: TechniqueAnalysis[];
  conversationFlow: FlowAnalysis;
  customerSatisfaction: number;
  areasForImprovement: string[];
  strengths: string[];
}

export interface FlowAnalysis {
  naturalness: number;
  coherence: number;
  stageProgression: number;
  objectionHandling: number;
  closingAttempts: number;
}
