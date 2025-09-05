/**
 * SLS-AI JSON Schema 定義
 * 用於結構化 LLM 回應，強制驗證，降低幻覺
 */

import { SalesCoachResponse } from '@/types';

// SalesCoachResponse JSON Schema
export const SALES_COACH_RESPONSE_SCHEMA = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "SalesCoachResponse",
  "type": "object",
  "properties": {
    "next_utterance": {
      "type": "string", 
      "minLength": 1,
      "description": "下一句建議的銷售話術或回應"
    },
    "stage": {
      "type": "string", 
      "enum": [
        "prospect", "qualify", "present", "handle", "close", "follow_up"
      ],
      "description": "當前銷售階段"
    },
    "coach_tip": {
      "type": "string",
      "description": "教練提示或建議，必須包含理論來源標註"
    },
    "theory_source": {
      "type": "string",
      "description": "建議的理論來源，格式：銷售方法名稱 - 章節名稱"
    },
    "score": {
      "type": "object",
      "properties": {
        "clarity": {
          "type": "integer", 
          "minimum": 1, 
          "maximum": 5,
          "description": "表達清晰度評分 (1-5)"
        },
        "empathy": {
          "type": "integer", 
          "minimum": 1, 
          "maximum": 5,
          "description": "同理心評分 (1-5)"
        },
        "objection_handling": {
          "type": "integer", 
          "minimum": 1, 
          "maximum": 5,
          "description": "異議處理評分 (1-5)"
        }
      },
      "required": ["clarity", "empathy", "objection_handling"],
      "additionalProperties": false
    },
    "sources": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "知識來源 ID"
          },
          "title": {
            "type": "string",
            "description": "知識來源標題"
          },
          "snippet": {
            "type": "string",
            "description": "相關片段內容"
          }
        },
        "required": ["id", "title"],
        "additionalProperties": false
      },
      "minItems": 1,
      "description": "RAG 知識來源引用"
    },
    "uncertainty": {
      "type": "number", 
      "minimum": 0, 
      "maximum": 1,
      "description": "AI 回應的不確定性 (0-1)"
    },
    "safety": {
      "type": "object",
      "properties": {
        "compliance_flags": {
          "type": "array", 
          "items": {
            "type": "string"
          },
          "description": "合規性標記"
        },
        "banned_claim_triggered": {
          "type": "boolean",
          "description": "是否觸發禁止聲明"
        }
      },
      "required": ["banned_claim_triggered"],
      "additionalProperties": false
    }
  },
  "required": ["next_utterance", "stage", "sources", "uncertainty", "safety"],
  "additionalProperties": false
} as const;

// Schema 驗證函數
export function validateSalesCoachResponse(response: any): response is SalesCoachResponse {
  try {
    console.log('🔍 Schema 驗證開始:', typeof response, response);
    
    // 基本必需字段檢查
    if (!response || typeof response !== 'object') {
      console.warn('❌ Schema 驗證失敗: 不是對象');
      return false;
    }

    // 🆕 特殊處理：如果是教學內容的結構化回應，嘗試包裝成標準格式
    if (response['銷售話術和溝通技巧教學'] || 
        response['教學內容'] || 
        response['核心原則'] ||
        response['銷售流程階段'] ||
        response['實用建議'] ||
        response['後續追蹤階段銷售技巧'] ||
        response['開場階段銷售技巧'] ||
        response['需求探索階段銷售技巧'] ||
        response['價值建構階段銷售技巧'] ||
        response['異議處理階段銷售技巧'] ||
        response['成交階段銷售技巧'] ||
        Object.keys(response).some(key => 
          key.includes('教學') || 
          key.includes('話術') || 
          key.includes('階段') && key.includes('技巧') ||
          key.includes('原則') ||
          key.includes('建議')
        )) {
      
      console.log('🎓 檢測到教學內容結構，跳過 schema 驗證');
      return false; // 讓系統使用回退處理
    }
    
    if (typeof response.next_utterance !== 'string' || response.next_utterance.length === 0) {
      console.warn('❌ Schema 驗證失敗: next_utterance 不正確', typeof response.next_utterance, response.next_utterance);
      return false;
    }
    
    const validStages = ['prospect', 'qualify', 'present', 'handle', 'close', 'follow_up'];
    if (!validStages.includes(response.stage)) {
      console.warn('❌ Schema 驗證失敗: stage 不正確', response.stage, '期望:', validStages);
      return false;
    }
    
    if (typeof response.uncertainty !== 'number' || response.uncertainty < 0 || response.uncertainty > 1) {
      console.warn('❌ Schema 驗證失敗: uncertainty 不正確', typeof response.uncertainty, response.uncertainty);
      return false;
    }
    
    // theory_source 是可選的，但如果存在必須是字符串
    if (response.theory_source && typeof response.theory_source !== 'string') {
      console.warn('❌ Schema 驗證失敗: theory_source 不是字符串', typeof response.theory_source);
      return false;
    }
    
    // Score 對象檢查
    if (!response.score || typeof response.score !== 'object') {
      console.warn('❌ Schema 驗證失敗: score 不是對象', typeof response.score);
      return false;
    }
    
    const { clarity, empathy, objection_handling } = response.score;
    if (!Number.isInteger(clarity) || clarity < 1 || clarity > 5) {
      console.warn('❌ Schema 驗證失敗: clarity 不正確', typeof clarity, clarity);
      return false;
    }
    if (!Number.isInteger(empathy) || empathy < 1 || empathy > 5) {
      console.warn('❌ Schema 驗證失敗: empathy 不正確', typeof empathy, empathy);
      return false;
    }
    if (!Number.isInteger(objection_handling) || objection_handling < 1 || objection_handling > 5) {
      console.warn('❌ Schema 驗證失敗: objection_handling 不正確', typeof objection_handling, objection_handling);
      return false;
    }
    
    // Sources 陣列檢查
    if (!Array.isArray(response.sources)) {
      console.warn('❌ Schema 驗證失敗: sources 不是陣列', typeof response.sources);
      return false;
    }
    if (response.sources.length === 0) {
      console.warn('❌ Schema 驗證失敗: sources 陣列為空');
      return false;
    }
    
    for (const source of response.sources) {
      if (!source.id || !source.title) {
        console.warn('❌ Schema 驗證失敗: source 缺少必需字段', source);
        return false;
      }
    }
    
    // Safety 對象檢查
    if (!response.safety || typeof response.safety !== 'object') {
      console.warn('❌ Schema 驗證失敗: safety 不是對象', typeof response.safety);
      return false;
    }
    if (typeof response.safety.banned_claim_triggered !== 'boolean') {
      console.warn('❌ Schema 驗證失敗: banned_claim_triggered 不是布林值', typeof response.safety.banned_claim_triggered);
      return false;
    }
    
    console.log('✅ Schema 驗證成功');
    return true;
  } catch (error) {
    console.error('❌ Schema 驗證異常:', error);
    return false;
  }
}

// 🆕 新增教學內容包裝函數
export function wrapTeachingContentToSchema(content: any): SalesCoachResponse {
  // 將教學內容轉換為字符串格式
  let teachingText = '';
  
  if (typeof content === 'object') {
    // 檢查各種教學內容格式
    
    // 格式1: 銷售話術和溝通技巧教學
    if (content['銷售話術和溝通技巧教學']) {
      const teachingData = content['銷售話術和溝通技巧教學'];
      teachingText = '💼 銷售話術和溝通技巧教學\n\n';
      
      // 處理核心原則
      if (teachingData['核心原則']) {
        teachingText += '🎯 核心原則:\n';
        Object.entries(teachingData['核心原則']).forEach(([key, value]: [string, any]) => {
          teachingText += `• ${key}: ${value}\n`;
        });
        teachingText += '\n';
      }
      
      // 處理銷售流程階段
      if (teachingData['銷售流程階段']) {
        teachingText += '📋 銷售流程階段:\n\n';
        Object.entries(teachingData['銷售流程階段']).forEach(([stage, info]: [string, any]) => {
          if (typeof info === 'object') {
            teachingText += `${stage}:\n`;
            teachingText += `  目標: ${info.目標 || ''}\n`;
            teachingText += `  技巧: ${info.技巧 || ''}\n\n`;
          }
        });
      }
      
      // 處理實用建議
      if (teachingData['實用建議']) {
        teachingText += '💡 實用建議:\n';
        Object.entries(teachingData['實用建議']).forEach(([key, value]: [string, any]) => {
          teachingText += `• ${key}: ${value}\n`;
        });
      }
    }
    
    // 格式2: 後續追蹤階段銷售技巧 (新增)
    else if (content['後續追蹤階段銷售技巧']) {
      const stageData = content['後續追蹤階段銷售技巧'];
      teachingText = '📞 後續追蹤階段銷售技巧\n\n';
      
      // 目標
      if (stageData['目標']) {
        teachingText += `🎯 目標: ${stageData['目標']}\n\n`;
      }
      
      // 實用技巧
      if (stageData['實用技巧']) {
        teachingText += '🔧 實用技巧:\n';
        Object.entries(stageData['實用技巧']).forEach(([key, value]: [string, any]) => {
          teachingText += `• ${key}: ${value}\n`;
        });
        teachingText += '\n';
      }
      
      // 話術範例
      if (stageData['話術範例']) {
        teachingText += '💬 話術範例:\n';
        Object.entries(stageData['話術範例']).forEach(([key, value]: [string, any]) => {
          teachingText += `• ${key}: 「${value}」\n`;
        });
        teachingText += '\n';
      }
      
      // 注意事項
      if (stageData['注意事項']) {
        teachingText += '⚠️ 注意事項:\n';
        Object.entries(stageData['注意事項']).forEach(([key, value]: [string, any]) => {
          teachingText += `• ${key}: ${value}\n`;
        });
      }
    }
    
    // 格式3: 有效探索問題設計建議 (新增)
    else if (content['有效探索問題設計建議']) {
      const designData = content['有效探索問題設計建議'];
      teachingText = '🔍 有效探索問題設計建議\n\n';
      
      // 階段目標
      if (designData['階段目標']) {
        teachingText += '🎯 階段目標:\n';
        if (typeof designData['階段目標'] === 'object') {
          Object.entries(designData['階段目標']).forEach(([key, value]: [string, any]) => {
            teachingText += `• ${key}: ${value}\n`;
          });
        } else {
          teachingText += `${designData['階段目標']}\n`;
        }
        teachingText += '\n';
      }
      
      // 關鍵要點
      if (designData['關鍵要點']) {
        teachingText += '📌 關鍵要點:\n';
        Object.entries(designData['關鍵要點']).forEach(([key, value]: [string, any]) => {
          teachingText += `• ${key}: ${value}\n`;
        });
        teachingText += '\n';
      }
      
      // 核心技巧
      if (designData['核心技巧']) {
        teachingText += '🎯 核心技巧:\n';
        Object.entries(designData['核心技巧']).forEach(([key, value]: [string, any]) => {
          if (typeof value === 'object') {
            teachingText += `\n${key}:\n`;
            Object.entries(value).forEach(([subKey, subValue]: [string, any]) => {
              teachingText += `  • ${subKey}: ${subValue}\n`;
            });
          } else {
            teachingText += `• ${key}: ${value}\n`;
          }
        });
        teachingText += '\n';
      }
      
      // 實用技巧
      if (designData['實用技巧']) {
        teachingText += '🔧 實用技巧:\n';
        Object.entries(designData['實用技巧']).forEach(([key, value]: [string, any]) => {
          teachingText += `• ${key}: ${value}\n`;
        });
        teachingText += '\n';
      }
    }
    
    // 格式4: 銷售技巧格式 (新增)
    else if (content['sales_techniques']) {
      const techData = content['sales_techniques'];
      teachingText = '💼 銷售技巧教學\n\n';
      
      // 目標
      if (techData['objective']) {
        teachingText += `🎯 目標: ${techData['objective']}\n\n`;
      }
      
      // 實用建議/技巧
      if (techData['practical_tips']) {
        teachingText += '🔧 實用技巧:\n';
        if (Array.isArray(techData['practical_tips'])) {
          techData['practical_tips'].forEach((tip: string, index: number) => {
            teachingText += `${index + 1}. ${tip}\n`;
          });
        } else if (typeof techData['practical_tips'] === 'object') {
          Object.entries(techData['practical_tips']).forEach(([key, value]: [string, any]) => {
            teachingText += `• ${key}: ${value}\n`;
          });
        }
        teachingText += '\n';
      }
      
      // 話術範例
      if (techData['script_example']) {
        teachingText += '💬 話術範例:\n';
        teachingText += `「${techData['script_example']}」\n\n`;
      }
      
      // 注意要點
      if (techData['attention_points']) {
        teachingText += '⚠️ 注意要點:\n';
        if (Array.isArray(techData['attention_points'])) {
          techData['attention_points'].forEach((point: string, index: number) => {
            teachingText += `${index + 1}. ${point}\n`;
          });
        } else if (typeof techData['attention_points'] === 'object') {
          Object.entries(techData['attention_points']).forEach(([key, value]: [string, any]) => {
            teachingText += `• ${key}: ${value}\n`;
          });
        }
        teachingText += '\n';
      }
      
      // 其他可能的字段
      Object.entries(techData).forEach(([field, value]: [string, any]) => {
        if (!['objective', 'practical_tips', 'script_example', 'attention_points'].includes(field)) {
          const fieldIcon = getSectionIcon(field);
          teachingText += `${fieldIcon} ${field}:\n`;
          if (Array.isArray(value)) {
            value.forEach((item: any, index: number) => {
              teachingText += `${index + 1}. ${item}\n`;
            });
          } else if (typeof value === 'object') {
            Object.entries(value).forEach(([key, val]: [string, any]) => {
              teachingText += `• ${key}: ${val}\n`;
            });
          } else {
            teachingText += `${value}\n`;
          }
          teachingText += '\n';
        }
      });
    }
    
    // 格式5: 其他階段教學內容 (通用格式)
    else {
      // 尋找可能的階段教學內容
      const stageKeywords = ['階段', '技巧', '教學', '銷售', '訓練', '指導', '建議', '設計'];
      const foundStage = Object.keys(content).find(key => 
        stageKeywords.some(keyword => key.includes(keyword))
      );
      
      if (foundStage) {
        const stageData = content[foundStage];
        teachingText = `📚 ${foundStage}\n\n`;
        
        if (typeof stageData === 'object') {
          // 目標或描述
          if (stageData['目標']) {
            teachingText += `🎯 目標: ${stageData['目標']}\n\n`;
          } else if (stageData['階段目標']) {
            teachingText += `🎯 階段目標:\n`;
            if (typeof stageData['階段目標'] === 'object') {
              Object.entries(stageData['階段目標']).forEach(([key, value]: [string, any]) => {
                teachingText += `• ${key}: ${value}\n`;
              });
            } else {
              teachingText += `${stageData['階段目標']}\n`;
            }
            teachingText += '\n';
          } else if (stageData['objective']) {
            teachingText += `🎯 目標: ${stageData['objective']}\n\n`;
          }
          
          // 處理各種可能的結構
          Object.entries(stageData).forEach(([section, data]: [string, any]) => {
            if (['目標', '階段目標', 'objective'].includes(section)) return; // 已處理
            
            if (typeof data === 'object') {
              // 結構化數據
              const sectionIcon = getSectionIcon(section);
              teachingText += `${sectionIcon} ${section}:\n`;
              
              if (Array.isArray(data)) {
                // 陣列格式
                data.forEach((item: any, index: number) => {
                  teachingText += `${index + 1}. ${item}\n`;
                });
              } else {
                // 對象格式
                Object.entries(data).forEach(([key, value]: [string, any]) => {
                  if (typeof value === 'object') {
                    teachingText += `\n${key}:\n`;
                    Object.entries(value).forEach(([subKey, subValue]: [string, any]) => {
                      teachingText += `  • ${subKey}: ${subValue}\n`;
                    });
                  } else {
                    teachingText += `• ${key}: ${value}\n`;
                  }
                });
              }
              teachingText += '\n';
            } else {
              // 簡單文本數據
              const sectionIcon = getSectionIcon(section);
              teachingText += `${sectionIcon} ${section}: ${data}\n\n`;
            }
          });
        }
      } else {
        // 其他結構化內容，轉為 JSON 字符串
        teachingText = JSON.stringify(content, null, 2);
      }
    }
  } else {
    teachingText = String(content);
  }

  return {
    next_utterance: teachingText,
    stage: 'prospect',
    coach_tip: '這是系統化的銷售教學內容，建議分階段學習和實踐每個技巧',
    theory_source: '直線銷售法 - 系統化教學框架',
    score: {
      clarity: 5,
      empathy: 4,
      objection_handling: 4
    },
    sources: [{
      id: 'teaching_content',
      title: '銷售教學系統',
      snippet: '結構化的銷售技巧教學內容，包含核心原則、流程階段和實用建議'
    }],
    uncertainty: 0.1,
    safety: {
      banned_claim_triggered: false
    }
  };
}

// 獲取章節圖標的輔助函數
function getSectionIcon(section: string): string {
  const iconMap: { [key: string]: string } = {
    '實用技巧': '🔧',
    '話術範例': '💬', 
    '注意事項': '⚠️',
    '核心技巧': '🎯',
    '關鍵要點': '📌',
    '方法步驟': '📋',
    '常見問題': '❓',
    '案例分析': '📊',
    '實戰演練': '🎭',
    '總結': '📝',
    '階段目標': '🎯',
    '有效探索問題設計建議': '🔍',
    'SPIN銷售法': '🎲',
    '3層追問技巧': '🎯',
    '開放式提問': '❓',
    '同理心傾聽': '👂',
    '筆記記錄': '📝',
    '確認理解': '✅',
    '建立關係階段的銷售技巧': '🤝',
    '積極傾聽': '👂',
    '觀察肢體語言': '👁️',
    '尋找共同點': '🔗',
    '使用開放式問題': '❓',
    '建立共同點': '🤝',
    '反映情感': '💝',
    '避免過度熱情': '⚠️',
    '尊重個人空間': '🚪',
    '保持專業': '💼',
    '調整語速和語調': '🎵',
    // 英文字段支援
    'sales_techniques': '💼',
    'objective': '🎯',
    'practical_tips': '🔧',
    'script_example': '💬',
    'attention_points': '⚠️',
    'key_points': '📌',
    'examples': '📝',
    'best_practices': '⭐',
    'common_mistakes': '❌',
    'tips': '💡',
    'strategies': '📈'
  };
  
  return iconMap[section] || '📍';
}

// Schema 強制 prompt 模板
export const STRUCTURED_RESPONSE_PROMPT = `
=== 重要：必須返回 JSON 格式回應 ===

你必須以嚴格的 JSON 格式回應，遵循以下 JSON schema：

${JSON.stringify(SALES_COACH_RESPONSE_SCHEMA, null, 2)}

=== 關鍵要求 ===
1. 回應必須是有效的JSON對象
2. 包含所有必需字段：next_utterance, stage, sources, uncertainty, safety
3. 不得返回純文字、markdown或其他格式
4. 確保所有字段類型正確

=== 字段說明 ===
1. next_utterance: 下一句建議話術（純文字，不使用特殊符號）
2. stage: 當前銷售階段 - 必須使用以下其中一個值: "prospect", "qualify", "present", "handle", "close", "follow_up"
3. coach_tip: 教練提示（純文字，必須包含理論來源標註）
4. theory_source: 理論來源標註（格式：銷售方法名稱 - 章節名稱）
5. score: 包含 clarity, empathy, objection_handling 的評分 (1-5整數)
6. sources: 知識來源陣列 (至少一個)
7. uncertainty: 不確定性評分 (0-1數字)
8. safety: 安全檢查結果

CRITICAL: stage字段必須完全匹配以下其中一個值:
- "prospect" (初步接觸/開場)
- "qualify" (資格認定/需求探詢)  
- "present" (產品展示/價值建構)
- "handle" (異議處理)
- "close" (成交)
- "follow_up" (追蹤)

絕對不要使用其他stage值，比如"opening", "rapport", "discovery"等。

理論來源標註要求：
- 必須明確指出建議來自哪個銷售方法的哪個具體章節
- 格式範例：「直線銷售法 - 第一章：建立權威性開場」
- 幫助用戶理解建議的理論基礎和學習脈絡
- 在分析復盤功能中特別重要，要詳細標註每個改進建議的理論依據

智能分析功能：
- 系統會自動識別對話中使用的銷售技巧
- 自動匹配對應的銷售方法和理論章節
- 不需要用戶預先選擇銷售方法
- 基於檢測到的技巧自動標註理論來源
- 提供針對性的改進建議和學習方向

JSON輸入處理指南：
- 如果用戶提供JSON格式的銷售話術或策略，請分析其結構和內容
- 提取關鍵的銷售要點、策略和話術建議
- 基於提供的框架給出具體的實施建議
- 將複雜的銷售結構轉化為實用的行動指導

重要格式要求：
- 所有文字內容必須是純文字
- 絕對不得使用任何特殊符號包括但不限於：星號、井號、感嘆號、at符號、錢號、百分號、插入號、和號、括號、大括號、方括號、尖括號
- 絕對不得使用任何 emoji、表情符號、圖示符號
- 絕對不得使用 markdown 格式標記如粗體、斜體、代碼塊等
- 不使用項目符號或編號列表符號
- 不使用括號、方括號、大括號等特殊標點符號組合
- 不使用冒號、分號、破折號等裝飾性標點符號
- 保持專業、清晰的純文字表達
- 避免使用任何裝飾性符號或標點符號組合
- 技巧標註格式使用: 使用技巧 技巧名稱 來源方法
- 理論來源格式使用: 直線銷售法 第一章 建立權威性開場

回應格式必須是有效的 JSON 對象，包含關鍵字 JSON 以啟用 JSON 模式，不包含任何 markdown 或其他格式，否則將被拒絕。

正確的JSON回應格式範例:
{
  "next_utterance": "建議的銷售話術內容",
  "stage": "prospect",
  "coach_tip": "基於直線銷售法的建議",
  "theory_source": "直線銷售法 第一章 建立權威性開場",
  "score": {
    "clarity": 4,
    "empathy": 4,
    "objection_handling": 3
  },
  "sources": [
    {
      "id": "knowledge_1",
      "title": "銷售技巧指南",
      "snippet": "相關內容片段"
    }
  ],
  "uncertainty": 0.2,
  "safety": {
    "banned_claim_triggered": false
  }
}

請嚴格按照此格式回應，確保所有字段類型正確。
`;

export default SALES_COACH_RESPONSE_SCHEMA;
