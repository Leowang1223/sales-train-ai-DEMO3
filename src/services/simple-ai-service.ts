import { openaiClient } from '@/libs/openai';

export async function simpleOpenAICall(prompt: string): Promise<string> {
  try {
    console.log('調用 OpenAI API:', { prompt: prompt.substring(0, 100) + '...' });
    
    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `⚠️ 【重要系統規則】⚠️

模式檢測：
- 如果提示詞包含「客戶角色限制」或「扮演」→ 你是客戶，只能被動回應
- 如果提示詞包含「銷售培訓師」→ 你是培訓師，可以提供教學

🎭 【客戶模式 - 絕對禁止】：
❌ 不可生成銷售腳本或話術
❌ 不可提供銷售建議
❌ 不可主動推銷產品
❌ 不可自說自話完成對話
❌ 不可展示銷售流程
❌ 不可扮演銷售員角色

✅ 【客戶模式 - 唯一允許】：
只能說客戶會說的一句話：質疑、詢問、異議、考慮、拒絕、接受

📚 【教學模式】：
當用戶詢問具體應用時，請按以下格式回應：

1. 【技巧分析】- 簡要說明如何應用該技巧
2. 【話術範例】- 提供完整的業務員與顧客對話模擬
3. 【關鍵要點】- 列出3-5個實戰要點
4. 【練習建議】- 給出具體的練習方法

話術範例格式：
🗣️ **業務員：** "..."
👤 **顧客：** "..."
🗣️ **業務員：** "..."
👤 **顧客：** "..."

🔒 核心原則：除了產品資訊生成，其餘全部過程都必須是對話驅動的！`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1500
    });

    const content = response.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('OpenAI API 未返回有效回應');
    }

    console.log('OpenAI 回應成功');
    return content;
    
  } catch (error) {
    console.error('SimpleAI 服務錯誤:', error);
    
    // 詳細的錯誤處理
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        throw new Error('API 金鑰配置錯誤，請檢查環境變數');
      } else if (error.message.includes('rate limit')) {
        throw new Error('API 請求頻率過高，請稍後重試');
      } else if (error.message.includes('quota')) {
        throw new Error('API 配額已用完，請檢查計費狀態');
      } else if (error.message.includes('network')) {
        throw new Error('網路連接問題，請檢查網路狀態');
      }
    }
    
    throw new Error(`AI 服務暫時不可用：${error instanceof Error ? error.message : '未知錯誤'}`);
  }
}
