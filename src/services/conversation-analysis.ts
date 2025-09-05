import { simpleOpenAICall } from './simple-ai-service';

export interface ConversationAnalysis {
  salesEffectivePoints: string[];
  salesImprovements: string[];
  customerPainPoints: string[];
  decisionFactors: string[];
  overallScore: number;
  recommendations: string[];
}

export async function analyzeConversation(
  chatMessages: Array<{role: string, content: string}>,
  isSuccess: boolean,
  customerType: string,
  profession?: string
): Promise<string> {
  
  // 過濾出實際對話內容（排除系統訊息）
  const conversation = chatMessages
    .filter(msg => !msg.content.includes('🎭') && !msg.content.includes('📋'))
    .map(msg => `${msg.role === 'user' ? '👨‍💼 銷售員' : '👤 客戶'}：${msg.content}`)
    .join('\n');

  const analysisPrompt = `你是專業的銷售培訓師和績效分析專家，請對以下銷售對話進行深度復盤分析。

【對話記錄】
${conversation}

【基本資訊】
- 銷售結果：${isSuccess ? '成功成交' : '未能成交'}
- 客戶類型：${customerType}
${profession ? `- 客戶職業：${profession}` : ''}

⚠️ 重要提醒：這是復盤分析，不是對話驅動模式。請提供專業分析報告。

請按以下格式提供詳細的復盤分析：

## 📊 完整對話復盤分析

### ✅ 銷售員話術有效點
（分析具體哪些話術或技巧運用得好）
- 開場技巧：[具體分析]
- 需求探索：[具體分析] 
- 產品呈現：[具體分析]
- 異議處理：[具體分析]
- 成交技巧：[具體分析]

### ⚠️ 銷售員需要改進之處
（指出具體的改進點和錯失的機會）
- 溝通技巧方面：[具體建議]
- 話術運用方面：[具體建議]
- 時機把握方面：[具體建議]
- 心理掌控方面：[具體建議]

### 💭 客戶關心的痛點與決策原因
（深度分析客戶的真實需求和決策邏輯）
- 主要痛點：[分析客戶真正困擾的問題]
- 決策關鍵：[分析影響客戶決定的關鍵因素]
- 隱含需求：[挖掘客戶沒有明說但存在的需求]
- 心理狀態：[分析客戶在對話中的心理變化]

### 📈 銷售流程分析
- 開場階段：[評分和建議]
- 探索階段：[評分和建議]
- 呈現階段：[評分和建議]
- 處理階段：[評分和建議]
- 成交階段：[評分和建議]

### 🎯 整體表現評分
**[X]/10 分**
[詳細評分理由]

### 💡 具體改進建議
1. [具體可執行的改進方案]
2. [需要練習的技巧]
3. [下次面對類似客戶的策略]
4. [推薦學習的銷售技巧]
5. [心態調整建議]

請提供專業、實用、可執行的分析建議。`;

  try {
    const analysis = await simpleOpenAICall(analysisPrompt);
    return analysis;
  } catch (error) {
    console.error('對話分析失敗:', error);
    return generateFallbackAnalysis(isSuccess, customerType);
  }
}

// 備用分析（當 AI 分析失敗時）
function generateFallbackAnalysis(isSuccess: boolean, customerType: string): string {
  return `## 📊 完整對話復盤分析

### ✅ 銷售員話術有效點
- **開場技巧：** 使用了禮貌的開場白，建立了基本的溝通氣氛
- **需求探索：** 嘗試了解客戶的背景和基本需求
- **產品呈現：** 有嘗試介紹產品的相關功能和特色
- **異議處理：** 面對客戶質疑時保持了專業態度
- **成交技巧：** ${isSuccess ? '成功引導客戶做出購買決定' : '嘗試了成交引導'}

### ⚠️ 銷售員需要改進之處
- **溝通技巧方面：** 可以更深入地傾聽客戶真正的需求和顧慮
- **話術運用方面：** 產品價值呈現可以更具體，與客戶需求連結更緊密
- **時機把握方面：** 成交時機的判斷和把握需要加強
- **心理掌控方面：** 對客戶心理狀態的觀察和應對需要提升

### 💭 客戶關心的痛點與決策原因
- **主要痛點：** ${customerType}典型的關注點和顧慮沒有被完全解決
- **決策關鍵：** 客戶在價格、產品效果、服務保障等方面的考量
- **隱含需求：** 客戶可能存在但沒有明確表達的深層需求
- **心理狀態：** 客戶在對話過程中表現出的謹慎和猶豫情緒

### 📈 銷售流程分析
- **開場階段：** 6/10 - 基本完成開場，但可以更有吸引力
- **探索階段：** 5/10 - 需求挖掘不夠深入，錯失重要信息
- **呈現階段：** 6/10 - 產品介紹較為籠統，針對性不強
- **處理階段：** 5/10 - 異議處理技巧需要加強
- **成交階段：** ${isSuccess ? '7/10 - 成功達成成交' : '4/10 - 未能有效促成成交'}

### 🎯 整體表現評分
**${isSuccess ? '6' : '5'}/10 分**
${isSuccess 
  ? '成功完成銷售目標，但在銷售技巧的運用上仍有很大的提升空間，特別是在需求挖掘和價值呈現方面。' 
  : '未能成功成交，主要是因為客戶信任建立不足、需求匹配度不高，以及成交技巧運用不當。需要系統性地提升銷售技能。'
}

### 💡 具體改進建議
1. **加強提問技巧：** 學習使用開放式問題深入挖掘客戶真實需求
2. **提升價值呈現：** 練習將產品特點轉化為客戶利益的表達方式
3. **改善異議處理：** 學習先認同客戶觀點，再提供解決方案的技巧
4. **優化成交時機：** 練習觀察客戶購買信號，適時提出成交建議
5. **建立信任關係：** 通過專業知識展示和真誠關懷來增強客戶信任度`;
}
