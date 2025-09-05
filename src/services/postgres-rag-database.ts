import { Pool, PoolClient } from 'pg';
import { 
  KnowledgeItem, 
  RAGSearchResult,
  RAGSearchParams
} from './rag-service';
import { Industry } from '../types';

// =====================================
// PostgreSQL + pgvector RAG 實現
// =====================================

interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
}

// RAG 資料庫介面
interface RAGDatabaseInterface {
  searchSimilar(params: RAGSearchParams): Promise<RAGSearchResult>;
  addKnowledge(item: Omit<KnowledgeItem, 'id'>): Promise<string>;
  updateKnowledge(id: string, updates: Partial<KnowledgeItem>): Promise<void>;
  deleteKnowledge(id: string): Promise<void>;
  getKnowledgeById(id: string): Promise<KnowledgeItem | null>;
  getStats(): Record<string, any>;
}

export class PostgresRAGDatabase implements RAGDatabaseInterface {
  private pool: Pool;
  private openaiApiKey: string;

  constructor(config: DatabaseConfig, openaiApiKey: string) {
    this.pool = new Pool({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.username,
      password: config.password,
      ssl: config.ssl ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
    this.openaiApiKey = openaiApiKey;
  }

  // =====================================
  // 向量嵌入生成
  // =====================================

  private async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'text-embedding-3-small',
          input: text,
          dimensions: 1536
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.data[0].embedding;
    } catch (error) {
      console.error('生成向量嵌入失敗:', error);
      throw error;
    }
  }

  // =====================================
  // 混合檢索實現
  // =====================================

  async searchSimilar(params: RAGSearchParams): Promise<RAGSearchResult> {
    const startTime = Date.now();
    const client = await this.pool.connect();
    
    try {
      const { query, industry, category, limit = 10, similarity_threshold = 0.7 } = params;
      
      // 1. 生成查詢向量
      const queryEmbedding = await this.generateEmbedding(query);
      const queryVector = `[${queryEmbedding.join(',')}]`;
      
      // 2. 記錄搜尋查詢
      const queryResult = await client.query(`
        INSERT INTO search_queries (query_text, query_embedding, industry_id, query_type)
        VALUES ($1, $2, (SELECT id FROM industries WHERE name = $3), 'hybrid')
        RETURNING id
      `, [query, queryVector, industry]);
      
      const queryId = queryResult.rows[0].id;
      
      // 3. 向量檢索（語義相似度）
      const vectorResults = await this.performVectorSearch(client, queryVector, industry as Industry, category, limit);
      
      // 4. BM25 檢索（關鍵詞匹配）
      const bm25Results = await this.performBM25Search(client, query, industry as Industry, category, limit);
      
      // 5. 混合檢索結果合併
      const hybridResults = await this.combineResults(vectorResults, bm25Results, limit);
      
      // 6. Cross-Encoder 重新排序
      const rerankedResults = await this.rerank(hybridResults, query, similarity_threshold);
      
      // 7. 記錄檢索結果
      await this.logRetrievalResults(client, queryId, rerankedResults);
      
      // 8. 轉換為 KnowledgeItem 格式
      const knowledgeItems = await this.convertToKnowledgeItems(client, rerankedResults);
      
      const searchTime = Date.now() - startTime;
      
      return {
        items: knowledgeItems,
        total_count: knowledgeItems.length,
        search_time_ms: searchTime
      };
      
    } catch (error) {
      console.error('混合檢索失敗:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // 向量檢索
  private async performVectorSearch(
    client: PoolClient, 
    queryVector: string, 
    industry: Industry, 
    category?: string, 
    limit: number = 10
  ): Promise<any[]> {
    let sql = `
      SELECT 
        pv.evidence_unit_id,
        NULL as sales_card_id,
        (pv.embedding <=> $1::vector) as distance,
        (1 - (pv.embedding <=> $1::vector)) as similarity_score,
        'vector' as retrieval_method
      FROM paragraph_vectors pv
      JOIN evidence_units eu ON pv.evidence_unit_id = eu.id
      JOIN sources s ON eu.source_id = s.id
      JOIN industries i ON s.industry_id = i.id
      WHERE i.name = $2
    `;
    
    const params: any[] = [queryVector, industry];
    let paramIndex = 3;
    
    if (category) {
      sql += ` AND eu.content_type = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }
    
    sql += ` ORDER BY pv.embedding <=> $1::vector LIMIT $${paramIndex}`;
    params.push(limit.toString());
    
    const result = await client.query(sql, params);
    return result.rows;
  }

  // BM25 檢索
  private async performBM25Search(
    client: PoolClient, 
    query: string, 
    industry: Industry, 
    category?: string, 
    limit: number = 10
  ): Promise<any[]> {
    let sql = `
      SELECT 
        eu.id as evidence_unit_id,
        NULL as sales_card_id,
        ts_rank(to_tsvector('english', eu.content), plainto_tsquery('english', $1)) as bm25_score,
        'bm25' as retrieval_method
      FROM evidence_units eu
      JOIN sources s ON eu.source_id = s.id
      JOIN industries i ON s.industry_id = i.id
      WHERE i.name = $2
      AND to_tsvector('english', eu.content) @@ plainto_tsquery('english', $1)
    `;
    
    const params: any[] = [query, industry];
    let paramIndex = 3;
    
    if (category) {
      sql += ` AND eu.content_type = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }
    
    sql += ` ORDER BY ts_rank(to_tsvector('english', eu.content), plainto_tsquery('english', $1)) DESC LIMIT $${paramIndex}`;
    params.push(limit.toString());
    
    const result = await client.query(sql, params);
    return result.rows;
  }

  // 結果合併
  private async combineResults(vectorResults: any[], bm25Results: any[], limit: number): Promise<any[]> {
    const combined = new Map();
    
    // 合併向量檢索結果
    vectorResults.forEach((result, index) => {
      const key = result.evidence_unit_id || result.sales_card_id;
      combined.set(key, {
        ...result,
        vector_rank: index + 1,
        vector_score: result.similarity_score || 0,
        bm25_rank: null,
        bm25_score: 0
      });
    });
    
    // 合併 BM25 檢索結果
    bm25Results.forEach((result, index) => {
      const key = result.evidence_unit_id || result.sales_card_id;
      if (combined.has(key)) {
        const existing = combined.get(key);
        existing.bm25_rank = index + 1;
        existing.bm25_score = result.bm25_score || 0;
      } else {
        combined.set(key, {
          ...result,
          vector_rank: null,
          vector_score: 0,
          bm25_rank: index + 1,
          bm25_score: result.bm25_score || 0
        });
      }
    });
    
    // 計算混合分數
    const results = Array.from(combined.values()).map(result => ({
      ...result,
      final_score: this.calculateHybridScore(result.vector_score, result.bm25_score)
    }));
    
    // 按最終分數排序
    results.sort((a, b) => b.final_score - a.final_score);
    
    return results.slice(0, limit);
  }

  // 混合分數計算
  private calculateHybridScore(vectorScore: number, bm25Score: number): number {
    // 權重：向量檢索 70%，BM25 30%
    const vectorWeight = 0.7;
    const bm25Weight = 0.3;
    
    // 正規化 BM25 分數（0-1 範圍）
    const normalizedBM25 = Math.min(bm25Score / 10, 1.0);
    
    return (vectorScore * vectorWeight) + (normalizedBM25 * bm25Weight);
  }

  // Cross-Encoder 重新排序
  private async rerank(results: any[], query: string, threshold: number): Promise<any[]> {
    // 這裡可以整合更強的重排序模型
    // 目前使用簡化版本：基於關鍵詞密度調整分數
    
    const keywords = query.toLowerCase().split(/\s+/);
    
    return results.map((result, index) => ({
      ...result,
      rank_position: index + 1,
      cross_encoder_score: result.final_score, // 簡化版本
      final_score: result.final_score
    })).filter(result => result.final_score >= threshold);
  }

  // 記錄檢索結果
  private async logRetrievalResults(client: PoolClient, queryId: string, results: any[]): Promise<void> {
    for (const result of results) {
      await client.query(`
        INSERT INTO retrieval_results (
          query_id, evidence_unit_id, sales_card_id, rank_position,
          similarity_score, bm25_score, cross_encoder_score, final_score, retrieval_method
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        queryId,
        result.evidence_unit_id,
        result.sales_card_id,
        result.rank_position,
        result.vector_score || 0,
        result.bm25_score || 0,
        result.cross_encoder_score || result.final_score,
        result.final_score,
        'hybrid'
      ]);
    }
  }

  // 轉換為 KnowledgeItem 格式
  private async convertToKnowledgeItems(client: PoolClient, results: any[]): Promise<KnowledgeItem[]> {
    const knowledgeItems: KnowledgeItem[] = [];
    
    for (const result of results) {
      if (result.evidence_unit_id) {
        // 獲取證據單元詳細資訊
        const euResult = await client.query(`
          SELECT eu.*, s.name as source_name, i.name as industry
          FROM evidence_units eu
          JOIN sources s ON eu.source_id = s.id
          JOIN industries i ON s.industry_id = i.id
          WHERE eu.id = $1
        `, [result.evidence_unit_id]);
        
        if (euResult.rows.length > 0) {
          const eu = euResult.rows[0];
          knowledgeItems.push({
            id: eu.id,
            content: eu.content,
            metadata: {
              industry: eu.industry,
              category: eu.content_type as any,
              tags: eu.tags || [],
              source: 'system' as any,
              effectiveness_score: eu.confidence_score,
              created_at: eu.created_at,
              updated_at: eu.updated_at
            },
            embedding: undefined
          });
        }
      }
      
      if (result.sales_card_id) {
        // 獲取銷售卡片詳細資訊
        const scResult = await client.query(`
          SELECT sc.*, i.name as industry
          FROM sales_cards sc
          JOIN industries i ON sc.industry_id = i.id
          WHERE sc.id = $1
        `, [result.sales_card_id]);
        
        if (scResult.rows.length > 0) {
          const sc = scResult.rows[0];
          knowledgeItems.push({
            id: sc.id,
            content: `${sc.title}\n\n${JSON.stringify(sc.content)}`,
            metadata: {
              industry: sc.industry,
              category: sc.card_type as any,
              tags: sc.tags || [],
              source: 'system' as any,
              effectiveness_score: sc.effectiveness_score,
              created_at: sc.created_at,
              updated_at: sc.updated_at
            },
            embedding: undefined
          });
        }
      }
    }
    
    return knowledgeItems;
  }

  // =====================================
  // 知識庫管理方法
  // =====================================

  async addKnowledge(item: Omit<KnowledgeItem, 'id'>): Promise<string> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // 1. 獲取行業ID
      const industryResult = await client.query(
        'SELECT id FROM industries WHERE name = $1',
        [item.metadata.industry]
      );
      
      if (industryResult.rows.length === 0) {
        throw new Error(`未找到行業: ${item.metadata.industry}`);
      }
      
      const industryId = industryResult.rows[0].id;
      
      // 2. 插入證據單元
      const evidenceResult = await client.query(`
        INSERT INTO evidence_units (
          source_id, content, content_type, tags, confidence_score, quality_score, metadata
        ) VALUES (
          (SELECT id FROM sources WHERE industry_id = $1 LIMIT 1),
          $2, $3, $4, $5, $6, $7
        ) RETURNING id
      `, [
        industryId,
        item.content,
        item.metadata.category,
        item.metadata.tags,
        item.metadata.effectiveness_score || 0.8,
        item.metadata.effectiveness_score || 0.8,
        { source: item.metadata.source }
      ]);
      
      const evidenceUnitId = evidenceResult.rows[0].id;
      
      // 3. 生成並儲存向量
      const embedding = await this.generateEmbedding(item.content);
      await client.query(`
        INSERT INTO paragraph_vectors (evidence_unit_id, embedding)
        VALUES ($1, $2)
      `, [evidenceUnitId, `[${embedding.join(',')}]`]);
      
      await client.query('COMMIT');
      return evidenceUnitId;
      
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateKnowledge(id: string, updates: Partial<KnowledgeItem>): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      const setParts = [];
      const values = [];
      let paramIndex = 1;
      
      if (updates.content) {
        setParts.push(`content = $${paramIndex++}`);
        values.push(updates.content);
      }
      
      if (updates.metadata?.tags) {
        setParts.push(`tags = $${paramIndex++}`);
        values.push(updates.metadata.tags);
      }
      
      if (updates.metadata?.effectiveness_score !== undefined) {
        setParts.push(`confidence_score = $${paramIndex++}, quality_score = $${paramIndex++}`);
        values.push(updates.metadata.effectiveness_score, updates.metadata.effectiveness_score);
      }
      
      if (setParts.length === 0) return;
      
      values.push(id);
      
      await client.query(`
        UPDATE evidence_units 
        SET ${setParts.join(', ')}, updated_at = NOW()
        WHERE id = $${paramIndex}
      `, values);
      
      // 如果內容變更，重新生成向量
      if (updates.content) {
        const embedding = await this.generateEmbedding(updates.content);
        await client.query(`
          UPDATE paragraph_vectors 
          SET embedding = $1
          WHERE evidence_unit_id = $2
        `, [`[${embedding.join(',')}]`, id]);
      }
      
    } finally {
      client.release();
    }
  }

  async deleteKnowledge(id: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // 刪除向量
      await client.query('DELETE FROM paragraph_vectors WHERE evidence_unit_id = $1', [id]);
      
      // 刪除證據單元
      await client.query('DELETE FROM evidence_units WHERE id = $1', [id]);
      
      await client.query('COMMIT');
      
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getKnowledgeById(id: string): Promise<KnowledgeItem | null> {
    const client = await this.pool.connect();
    
    try {
      const result = await client.query(`
        SELECT eu.*, s.name as source_name, i.name as industry
        FROM evidence_units eu
        JOIN sources s ON eu.source_id = s.id
        JOIN industries i ON s.industry_id = i.id
        WHERE eu.id = $1
      `, [id]);
      
      if (result.rows.length === 0) return null;
      
      const row = result.rows[0];
      return {
        id: row.id,
        content: row.content,
        metadata: {
          industry: row.industry,
          category: row.content_type as any,
          tags: row.tags || [],
          source: row.metadata?.source || 'system' as any,
          effectiveness_score: row.confidence_score,
          created_at: row.created_at,
          updated_at: row.updated_at
        },
        embedding: undefined
      };
      
    } finally {
      client.release();
    }
  }

  // =====================================
  // 統計和分析
  // =====================================

  getStats(): Record<string, any> {
    // 返回快取的統計資訊，實際實現需要查詢資料庫
    return {
      totalEvidenceUnits: 0,
      totalSalesCards: 0,
      totalQueries: 0,
      averageRetrievalAccuracy: 0,
      industriesSupported: 8
    };
  }

  // =====================================
  // 資源清理
  // =====================================

  async close(): Promise<void> {
    await this.pool.end();
  }
}

// =====================================
// 工廠函數
// =====================================

export function createPostgresRAGDatabase(config: DatabaseConfig, openaiApiKey: string): PostgresRAGDatabase {
  return new PostgresRAGDatabase(config, openaiApiKey);
}

export default PostgresRAGDatabase;
