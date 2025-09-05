// RAG 相關類型定義
export interface RAGRequest {
  query: string;
  sessionId: string;
  topK?: number;
  minScore?: number;
  filters?: RAGFilter[];
}

export interface RAGResponse {
  results: RAGResult[];
  totalMatches: number;
  processingTime: number;
  confidence: number;
}

export interface RAGResult {
  id: string;
  content: string;
  source: DocumentSource;
  score: number;
  chunk: TextChunk;
  metadata: ChunkMetadata;
  highlights: TextHighlight[];
}

export interface DocumentSource {
  id: string;
  filename: string;
  type: DocumentType;
  uploadDate: number;
  size: number;
  hash: string;
  url?: string;
}

export interface TextChunk {
  id: string;
  text: string;
  startIndex: number;
  endIndex: number;
  pageNumber?: number;
  section?: string;
}

export interface ChunkMetadata {
  embedding: number[];
  keywords: string[];
  topics: string[];
  sentiment: number;
  language: string;
  confidence: number;
}

export interface TextHighlight {
  startIndex: number;
  endIndex: number;
  type: 'exact' | 'semantic' | 'keyword';
}

export interface RAGFilter {
  field: string;
  operator: 'equals' | 'contains' | 'gt' | 'lt' | 'in';
  value: any;
}

export interface VectorSearchConfig {
  topK: number;
  minScore: number;
  algorithm: 'cosine' | 'euclidean' | 'dot_product';
  rerank?: boolean;
  rerankTopK?: number;
}

export interface EmbeddingConfig {
  model: string;
  dimensions: number;
  maxTokens: number;
  batchSize: number;
}

export interface HallucinationFlag {
  type: 'unsupported_claim' | 'contradictory_info' | 'insufficient_evidence';
  description: string;
  confidence: number;
  suggestedFix?: string;
}

export type DocumentType = 'pdf' | 'docx' | 'txt' | 'html' | 'csv' | 'xlsx' | 'image' | 'audio';

export interface DocumentProcessingResult {
  documentId: string;
  chunks: TextChunk[];
  metadata: DocumentMetadata;
  processingTime: number;
  status: 'success' | 'partial' | 'failed';
  errors?: string[];
}

export interface DocumentMetadata {
  title?: string;
  author?: string;
  createdDate?: number;
  modifiedDate?: number;
  language?: string;
  pageCount?: number;
  wordCount?: number;
  topics?: string[];
}
