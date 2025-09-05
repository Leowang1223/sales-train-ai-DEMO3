import React, { useState } from 'react';
import Button from '../custom/Button';
import Card from '../custom/Card';
import ProductSetup from '../custom/ProductSetup';
import VoiceTTS, { speakText } from '../VoiceTTS';
import VoiceRecognition, { recognizeSpeech } from '../VoiceRecognition';
import ProductUpload from '../ProductUpload';
import FileUpload from '../custom/FileUpload';
import { MemoryRAGService } from '@/services/memory-rag-service-new';
import Sidebar from '../Sidebar';
// API call helper functions
interface ProfessionData {
  profession: string;
  industry: string;
  commonNeeds: string[];
  painPoints: string[];
  products: any[];
}

const callAnalyzeConversation = async (
  chatMessages: Array<{role: string, content: string}>,
  isSuccess: boolean,
  customerType: string,
  profession?: string
): Promise<string> => {
  const response = await fetch('/api/conversation-analysis', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      chatMessages,
      isSuccess,
      customerType,
      profession
    }),
  });

  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Conversation analysis failed');
  }

  return data.analysis;
};

const callGenerateProfessionProducts = async (profession: string): Promise<any> => {
  const response = await fetch('/api/profession-products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ profession }),
  });

  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to generate profession products');
  }

  return data.data;
};

const callCreateProductContext = (products: any[]): string => {
  // This is a simple utility function, we can keep it client-side
  return `
【產品背景資訊】
以下是你作為客戶應該了解的產品資訊：

${products.map((product, index) => `
${index + 1}. ${product.productName}
   - 產品介紹：${product.description}
   - 主要優勢：${product.advantages?.join('、') || '暫無'}
   - 價值主張：${product.valueProposition}
   - 成功案例：${product.successCases?.join('、') || '暫無'}
   - 價格範圍：${product.pricing}
   - 解決痛點：${product.targetPain}
`).join('')}

作為客戶，你可以：
- 對這些產品有基本了解
- 提出相關的專業問題
- 根據你的職業背景給出反應
- 比較不同產品的優劣
`;
};

const SALES_TECHNIQUES = [
  {
    id: 'aida',
    name: 'AIDA',
    description: '注意-興趣-慾望-行動 四階段銷售模式',
    outline: [
      '1. Attention (注意) - 用吸引人的開場白抓住客戶注意力',
      '2. Interest (興趣) - 提出相關問題，激發客戶興趣',
      '3. Desire (慾望) - 展示產品價值，創造購買慾望',
      '4. Action (行動) - 明確的行動呼籲，促成購買決定'
    ]
  },
  { 
    id: 'fab', 
    name: 'FAB', 
    description: '特徵-優勢-利益 銷售呈現法',
    outline: [
      '1. Feature (特徵) - 介紹產品的具體功能和特色',
      '2. Advantage (優勢) - 說明相較於競品的優勢',
      '3. Benefit (利益) - 強調客戶能獲得的具體好處',
      '4. 確認理解 - 確保客戶理解價值主張',
      '5. 處理疑問 - 回應客戶對特徵優勢的疑問',
      '6. 促成決定 - 基於明確利益推動成交'
    ]
  },
  { 
    id: 'spin', 
    name: 'SPIN', 
    description: '情況-問題-暗示-需求滿足 提問技巧',
    outline: [
      '1. Situation (情況) - 了解客戶現況和背景',
      '2. Problem (問題) - 發掘客戶面臨的困難',
      '3. Implication (暗示) - 強調問題的嚴重性',
      '4. Need-payoff (需求滿足) - 展示解決方案價值',
      '5. 確認需求 - 讓客戶自己表達需要',
      '6. 提供方案 - 針對確認的需求提供解決方案'
    ]
  },
  { 
    id: 'challenger', 
    name: 'Challenger Sale', 
    description: '挑戰式銷售 - 教育客戶並重塑思維',
    outline: [
      '1. 教育洞察 - 提供行業洞察和新觀點',
      '2. 重塑思維 - 挑戰客戶現有認知',
      '3. 情感共鳴 - 建立信任關係',
      '4. 價值確認 - 讓客戶認同新觀點',
      '5. 解決方案 - 提供獨特的解決方案',
      '6. 控制採購 - 引導採購流程'
    ]
  },
  { 
    id: 'consultative', 
    name: 'Consultative Selling', 
    description: '顧問式銷售 - 深度了解需求提供解決方案',
    outline: [
      '1. 建立信任 - 展現專業能力',
      '2. 需求探索 - 深入挖掘真實需求',
      '3. 解決方案設計 - 客製化解決方案',
      '4. 價值呈現 - 量化方案價值',
      '5. 風險管理 - 降低客戶決策風險',
      '6. 長期合作 - 建立持續夥伴關係'
    ]
  }
];

const CUSTOMER_TYPES = [
  { 
    id: 'hesitant', 
    name: '猶豫型客戶', 
    approach: '總是說「我再考慮看看」，需要時間決策，對承諾很謹慎',
    traits: '經常詢問細節、要求給時間考慮、擔心做錯決定'
  },
  { 
    id: 'analytical', 
    name: '分析型客戶', 
    approach: '要求大量數據和邏輯證明，喜歡比較不同選項',
    traits: '問很多技術問題、要求看報告、喜歡比較競品'
  },
  { 
    id: 'driver', 
    name: '決策型客戶', 
    approach: '時間寶貴，要求快速呈現核心價值，討厭拖泥帶水',
    traits: '直接問價格、要求重點、容易打斷、看重效率'
  },
  { 
    id: 'expressive', 
    name: '表達型客戶', 
    approach: '重視人際關係和感覺，容易偏離話題到個人生活',
    traits: '喜歡聊天、分享個人經歷、重視業務員人品、感性決策'
  },
  { 
    id: 'amiable', 
    name: '親和型客戶', 
    approach: '友善但保守，需要安全感和保證，避免風險',
    traits: '擔心售後服務、要求保證、容易受他人影響、不喜歡壓力'
  },
  { 
    id: 'skeptical', 
    name: '懷疑型客戶', 
    approach: '對一切都質疑，需要大量證據和案例才會相信',
    traits: '質疑產品效果、要求客戶推薦、懷疑銷售動機、需要第三方證明'
  },
  { 
    id: 'budget_conscious', 
    name: '預算型客戶', 
    approach: '價格敏感，總是要求折扣，關注性價比',
    traits: '第一個問價格、要求打折、比較價格、關注免費項目'
  }
];

// 示例問題模板
const EXAMPLE_QUESTIONS = [
  {
    category: '產品應用',
    questions: [
      '這套技巧如何應用在保險產品？',
      '給我一個手機銷售的範例',
      '如何用這個方法銷售軟體服務？',
      '房地產銷售中怎麼運用這個技巧？',
      '汽車銷售的完整話術範例'
    ]
  },
  {
    category: '客戶類型對話',
    questions: [
      '面對猶豫不決的客戶該怎麼說？',
      '如何與價格敏感的客戶對話？',
      '遇到技術型客戶的完整對話範例',
      '怎麼說服決策緩慢的企業客戶？',
      '處理懷疑型客戶的話術範例'
    ]
  },
  {
    category: '場景對話練習',
    questions: [
      '給我一個完整的銷售對話範例',
      '開場白到成交的完整話術',
      '如何處理「太貴了」這個異議？',
      '客戶說「考慮一下」時該怎麼回應？',
      '電話銷售的標準話術範例'
    ]
  },
  {
    category: '階段話術',
    questions: [
      '開場白的最佳話術是什麼？',
      '探詢需求時該怎麼提問？',
      '產品介紹的標準話術',
      '成交階段的關鍵話術',
      '跟進客戶的專業話術'
    ]
  }
];

const HomePage: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<'teaching' | 'simulation' | 'realtime-sales' | 'analysis'>('teaching');
  const [selectedTechnique, setSelectedTechnique] = useState<string>('');
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<Array<{role: string, content: string}>>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [showOutline, setShowOutline] = useState<boolean>(false);
  const [apiConfigured, setApiConfigured] = useState<boolean | null>(null);
  const [showQuestionExamples, setShowQuestionExamples] = useState<boolean>(false);
  const [showProductSetup, setShowProductSetup] = useState<boolean>(false);
  const [productContext, setProductContext] = useState<string>('');
  const [currentProfession, setCurrentProfession] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  
  // 新增職業設定流程狀態
  const [showProfessionSetup, setShowProfessionSetup] = useState<boolean>(false);
  const [professionInput, setProfessionInput] = useState<string>('');
  const [professionData, setProfessionData] = useState<ProfessionData | null>(null);
  const [isGeneratingProducts, setIsGeneratingProducts] = useState<boolean>(false);
  const [simulationStep, setSimulationStep] = useState<'profession' | 'products' | 'customer' | 'ready'>('profession');

  // 檔案上傳相關狀態
  const [showFileUpload, setShowFileUpload] = useState<boolean>(false);
  const [uploadedData, setUploadedData] = useState<any>(null);
  const [dataInsights, setDataInsights] = useState<string>('');

  // Sidebar 相關狀態
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<Array<{
    id: string;
    title: string;
    messages: Array<{role: string, content: string}>;
    createdAt: Date;
    updatedAt: Date;
    mode: string;
  }>>([]);

  // 語音功能相關狀態
  const [useVoiceInput, setUseVoiceInput] = useState<boolean>(false);
  const [useVoiceOutput, setUseVoiceOutput] = useState<boolean>(true);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // 初始化RAG服務
  const ragService = new MemoryRAGService();

  // API call functions

  // API call functions
  const callSimpleAI = async (prompt: string): Promise<string> => {
    // 如果有上傳資料，將其加入到提示中
    let enhancedPrompt = prompt;
    if (uploadedData) {
      const dataContext = `
基於上傳的資料分析，以下是相關的業務洞察：

${dataInsights}

請根據這些資料洞察來優化您的銷售建議和話術生成。`;
      enhancedPrompt = `${prompt}\n\n${dataContext}`;
    }

    const response = await fetch('/api/simple-ai', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt: enhancedPrompt }),
    });

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || 'AI call failed');
    }

    return data.response;
  };

  // 檢查 API 配置狀態
  React.useEffect(() => {
    const checkApiConfig = async () => {
      try {
        const response = await fetch('/api/debug-config');
        const data = await response.json();
        setApiConfigured(data.configured);
        console.log('API 配置狀態:', data);
      } catch (error) {
        console.error('檢查 API 配置失敗:', error);
        setApiConfigured(false);
      }
    };
    
    checkApiConfig();
  }, []);

  // 處理職業設定
  const handleProfessionSubmit = async () => {
    if (!professionInput.trim()) return;
    
    setIsGeneratingProducts(true);
    try {
      console.log('開始生成職業產品資料:', professionInput);
      const data = await callGenerateProfessionProducts(professionInput.trim());
      setProfessionData(data);
      setCurrentProfession(data.profession);
      
      // 使用新的服務創建產品背景
      const context = `客戶背景資訊：
職業：${data.profession}
所屬行業：${data.industry}
常見需求：${data.commonNeeds.join('、')}
主要痛點：${data.painPoints.join('、')}

可銷售產品清單：
${data.products.map((product: any, index: number) => `
${index + 1}. ${product.productName}
   - 描述：${product.description}
   - 優勢：${product.advantages.join('、')}
   - 價值：${product.valueProposition}
   - 目標客戶：${product.targetCustomer}
   - 價格：${product.price}
   - 成功案例：${product.successCases.join('、')}
   - 競爭優勢：${product.competitiveEdge}
`).join('')}

注意：你作為客戶了解這些產品的基本資訊，但不會主動展現專業知識，需要銷售員來引導和說服。`;
      
      setProductContext(context);
      setSimulationStep('customer');
      
      setChatMessages([{
        role: 'assistant',
        content: `**職業設定完成！**\n\n**您的職業：** ${data.profession}\n**相關行業：** ${data.industry}\n\n**已生成 ${data.products.length} 個相關產品：**\n${data.products.map((p: any, i: number) => `${i+1}. ${p.productName} - ${p.price}`).join('\n')}\n\n**常見需求：** ${data.commonNeeds.join('、')}\n**主要痛點：** ${data.painPoints.join('、')}\n\n---\n\n**接下來請選擇客戶類型來開始銷售模擬！**`
      }]);
      
    } catch (error) {
      console.error('職業產品生成失敗:', error);
      setChatMessages([{
        role: 'assistant',
        content: `❌ 職業資料生成失敗：${error instanceof Error ? error.message : '未知錯誤'}\n\n請重新輸入職業或檢查網路連接。`
      }]);
    }
    setIsGeneratingProducts(false);
  };

  // 重置模擬設定
  const resetSimulationSetup = () => {
    setSimulationStep('profession');
    setProfessionInput('');
    setProfessionData(null);
    setSelectedCustomer('');
    setProductContext('');
    setCurrentProfession('');
    setChatMessages([]);
  };

  // 處理產品設定
  const handleProductsGenerated = (products: any[], profession: string) => {
    const context = callCreateProductContext(products);
    setProductContext(context);
    setCurrentProfession(profession);
    
    // 顯示產品設定完成訊息
    setChatMessages([{
      role: 'assistant',
      content: `**模擬情境已設定完成**\n\n**客戶職業：** ${profession}\n**產品背景：** 已載入 ${products.length} 個相關產品資訊\n\n${products.map((p, i) => `${i+1}. ${p.productName} - ${p.description}`).join('\n')}\n\n---\n\n**對話驅動模式啟動**\n我現在是一位${profession}的${CUSTOMER_TYPES.find(c => c.id === selectedCustomer)?.name || '客戶'}，對這些產品有一定了解。\n\n**重要：** 我只會以客戶身份回應您的銷售話術，不會主動生成銷售腳本。\n\n**請您主導銷售對話，開始您的第一句話...**`
    }]);
  };

  // 處理檔案上傳
  const handleFileUpload = (data: any) => {
    setUploadedData(data);
    setDataInsights(data.analysis || '');

    // 將上傳資料整合到產品背景中
    if (data.data && data.data.length > 0) {
      const dataContext = `
【上傳資料洞察】
檔案：${data.fileName}
資料筆數：${data.rowCount}
主要欄位：${data.columns?.join('、') || '無'}

${data.analysis}

資料樣本：
${data.data.slice(0, 3).map((row: any, index: number) =>
  `記錄 ${index + 1}: ${JSON.stringify(row)}`
).join('\n')}
`;
      setProductContext(prev => prev ? `${prev}\n\n${dataContext}` : dataContext);
    }
  };

  // 處理技巧選擇
  const handleTechniqueSelect = (techniqueId: string) => {
    setSelectedTechnique(techniqueId);
    setShowOutline(true);
    setChatMessages([]); // 清空對話記錄
    
    // 自動顯示話術大綱
    const technique = SALES_TECHNIQUES.find(t => t.id === techniqueId);
    if (technique) {
      const outlineMessage = {
        role: 'assistant',
        content: `**${technique.name} 話術大綱**\n\n${technique.outline.join('\n')}\n\n現在您可以開始練習這個銷售技巧，或詢問相關問題！\n\n**提問範例：**\n• 給我一個使用${technique.name}的完整對話範例\n• 如何用這個技巧處理價格異議？\n• 這套方法在保險銷售中的應用\n\n**快速生成話術：** 點擊上方「生成話術」按鈕即可獲得完整對話範例！`
      };
      setChatMessages([outlineMessage]);
    }
  };

  // 語音輸入處理
  const handleVoiceInput = async () => {
    if (!useVoiceInput) return;

    setIsRecording(true);
    try {
      const transcript = await recognizeSpeech({
        language: 'zh-TW',
        onStart: () => {
          console.log('語音辨識開始');
        },
        onEnd: () => {
          console.log('語音辨識結束');
        },
        onError: (error) => {
          console.error('❌ 語音辨識錯誤:', error);
        }
      });

      if (transcript) {
        console.log('辨識結果:', transcript);
        setInputMessage(transcript);
        // 自動發送訊息
        setTimeout(() => handleSendMessage(transcript), 500);
      }
    } catch (error) {
      console.error('語音輸入錯誤:', error);
    } finally {
      setIsRecording(false);
    }
  };

  // 處理語音輸出
  const handleVoiceOutput = async (text: string) => {
    if (!useVoiceOutput) return;

    console.log('開始語音輸出:', text.substring(0, 50) + '...');
    setIsPlaying(true);

    try {
      speakText(text, {
        onStart: () => {
          console.log('✅ 語音播放開始');
        },
        onEnd: () => {
          console.log('✅ 語音播放完成');
          setIsPlaying(false);
        },
        onError: (error) => {
          console.error('❌ 語音播放錯誤:', error);
          setIsPlaying(false);
        }
      });
    } catch (error) {
      console.error('❌ 語音輸出錯誤:', error);
      setIsPlaying(false);
    }
  };

  // Sidebar 管理函數
  const handleNewChat = () => {
    const newChatId = `chat_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const newChat = {
      id: newChatId,
      title: `${currentMode === 'teaching' ? '技巧教學' : currentMode === 'simulation' ? '情境模擬' : currentMode === 'realtime-sales' ? '即時話術' : '績效分析'} - 新對話`,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      mode: currentMode
    };

    setChatHistory(prev => [newChat, ...prev]);
    setCurrentChatId(newChatId);
    setChatMessages([]);
    resetSimulationSetup();
  };

  const handleChatSelect = (chatId: string) => {
    const chat = chatHistory.find(c => c.id === chatId);
    if (chat) {
      setCurrentChatId(chatId);
      setChatMessages(chat.messages);
      setCurrentMode(chat.mode as any);
    }
  };

  const handleDeleteChat = (chatId: string) => {
    setChatHistory(prev => prev.filter(c => c.id !== chatId));
    if (currentChatId === chatId) {
      setCurrentChatId(null);
      setChatMessages([]);
    }
  };

  const handleRenameChat = (chatId: string, newTitle: string) => {
    setChatHistory(prev => prev.map(c =>
      c.id === chatId ? {...c, title: newTitle, updatedAt: new Date()} : c
    ));
  };

  const handleSendMessage = async (messageText?: string) => {
    const messageToSend = messageText || inputMessage;
    if (!messageToSend.trim()) return;
    
    setLoading(true);
    const userMessage = { role: 'user', content: messageToSend };
    setChatMessages(prev => [...prev, userMessage]);
    if (!messageText) setInputMessage(''); // 只在非語音輸入時清空
    
    try {
      let systemPrompt = '';
      
      if (currentMode === 'teaching') {
        const technique = SALES_TECHNIQUES.find(t => t.id === selectedTechnique);
        systemPrompt = `你是專業銷售培訓師，教授 ${technique?.name} (${technique?.description})。

請根據用戶的問題提供：
1. 【技巧分析】- 簡要說明如何應用該技巧
2. 【話術範例】- 提供完整的業務員與顧客對話模擬
3. 【關鍵要點】- 列出3-5個實戰要點  
4. 【練習建議】- 給出具體的練習方法

話術範例格式：
🗣️ **業務員：** "..."
👤 **顧客：** "..."
🗣️ **業務員：** "..."
👤 **顧客：** "..."

保持語氣專業、簡單易懂，並鼓勵學員反覆練習。如果用戶提到特定產品或行業，請結合該領域的特點來回答。`;
      } else if (currentMode === 'simulation') {
        const customer = CUSTOMER_TYPES.find(c => c.id === selectedCustomer);
        systemPrompt = `【超真實客戶角色扮演】

你是一位${currentProfession ? `從事${currentProfession}的` : ''}${customer?.name}真實客戶，表現出完全自然的人類行為。

【心理狀態】：
- 客戶類型：${customer?.name}
- 性格特徵：${customer?.approach}
- 行為模式：${customer?.traits}
- 職業背景：${currentProfession || '一般消費者'}
- 當前心情：隨機（可能忙碌、疲倦、懷疑、友善、急躁、專注等）

【隨機真實行為模式】（每次回應都要表現不同狀態）：
- 35%機率：友善配合，但會問實際問題
- 25%機率：表現懷疑，質疑產品價值或價格
- 20%機率：偏離話題（聊工作、家庭、天氣、其他事情）
- 15%機率：表現忙碌急躁（"我很忙"、"能不能快一點"）
- 5%機率：直接拒絕或想結束對話

【真實客戶的常見行為】：
- 隨時可能說"我已經有類似產品了"或"我不需要"
- 會質疑銷售員動機："你們公司是不是有業績壓力？"
- 會提到競爭對手："我朋友推薦XX牌子..."
- 會表現不耐煩："能不能直接說重點？"
- 會問一些無關的問題："你們公司在哪裡？"
- 會突然想到其他事："等等，我得先接個電話"
- 會討價還價："能不能便宜一點？"
- 會要求更多資訊："能不能給我看規格表？"

【思維模式】：
- 不會主動配合銷售流程
- 需要被說服才會產生興趣
- 經常有自己的想法和顧慮
- 可能會測試銷售員的專業度
- 會根據銷售員的表現調整態度
- 會回想自己的實際需求和預算

${productContext ? `\n產品背景知識：\n${productContext}\n(你了解這些產品，但不會主動展現專業知識，需要銷售員來引導)` : ''}

【回應規則】：
1. 每次只回應1-2句話，保持客戶的簡短特性
2. 根據當前隨機心情狀態回應
3. 不要太快進入銷售流程，讓銷售員努力引導
4. 表現出真實人類的不完美（健忘、偏見、情緒化）
5. 偶爾給出積極信號，但也要有消極回應
6. 根據上傳的真實產品資訊來回應，顯示出對產品的了解

【優秀銷售員才能達成的結果】：
- 如果銷售員技巧優秀，逐漸展現興趣
- 如果銷售員處理不當，更加抗拒
- 最終是否購買取決於銷售員的實際表現

重要：你是真實客戶，有自己的情緒和想法，不會配合演戲！`;
      } else {
        systemPrompt = `你是銷售績效分析師，分析對話並提供改進建議。`;
      }
      
      const fullPrompt = `${systemPrompt}\n\n用戶說：${inputMessage}`;
      const response = await callSimpleAI(fullPrompt);
      
      // 檢測銷售結果
      const isSuccess = response.includes('我願意簽合約') || response.includes('好的，我簽') || response.includes('成交');
      const isRejection = response.includes('我不需要') || response.includes('不好意思') || response.includes('謝謝，再見');
      
      // 先添加客戶回應
      setChatMessages(prev => [...prev, { role: 'assistant', content: response }]);
      
      // 處理語音輸出
      if (currentMode === 'simulation' && useVoiceOutput) {
        handleVoiceOutput(response);
      }
      
      // 如果銷售結束，進行對話分析
      if (currentMode === 'simulation' && (isSuccess || isRejection)) {
        setIsAnalyzing(true);
        
        try {
          // 獲取當前對話記錄（包括剛剛的回應）
          const currentMessages = [...chatMessages, { role: 'user', content: inputMessage }, { role: 'assistant', content: response }];
          const customer = CUSTOMER_TYPES.find(c => c.id === selectedCustomer);
          
          // 生成對話分析
          const analysis = await callAnalyzeConversation(
            currentMessages,
            isSuccess,
            customer?.name || '客戶',
            currentProfession
          );
          
          const resultType = isSuccess ? '銷售成功' : '銷售失敗';
          const resultEmoji = isSuccess ? '' : '';
          const resultMessage = isSuccess 
            ? '恭喜！您成功完成了這次銷售挑戰！' 
            : '這次沒有成交，但這是很好的學習機會！';
          
          const finalAnalysis = `\n\n═══════════════════════════════════\n\n${resultEmoji} **${resultType}**\n\n${resultMessage}\n\n正在生成詳細復盤分析...\n\n${analysis}\n\n═══════════════════════════════════\n\n準備下一次挑戰？ 點擊「新對話」可以重新開始模擬訓練！`;
          
          // 添加分析結果
          setChatMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              content: updated[updated.length - 1].content + finalAnalysis
            };
            return updated;
          });
          
          // 播放分析結果的語音
          if (useVoiceOutput) {
            setTimeout(() => handleVoiceOutput(finalAnalysis), 1000);
          }
          
        } catch (error) {
          console.error('對話分析失敗:', error);
          // 如果分析失敗，顯示簡單的結果
          const resultType = isSuccess ? '銷售成功' : '銷售失敗';
          const resultEmoji = isSuccess ? '🎉' : '�';
          const resultMessage = isSuccess
            ? '恭喜！您成功完成了這次銷售挑戰！'
            : '這次沒有成交，但這是很好的學習機會！';

          setChatMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              content: updated[updated.length - 1].content + `\n\n═══════════════════════════════════\n\n${resultEmoji} **${resultType}**\n\n${resultMessage}\n\n復盤分析生成中遇到問題，請稍後重試。\n\n═══════════════════════════════════\n\n點擊「新對話」可以重新開始模擬訓練！`
            };
            return updated;
          });
        }

        setIsAnalyzing(false);
      }
    } catch (error) {
      console.error('發送錯誤:', error);
      // 顯示錯誤訊息給用戶
      let errorMessage = '發生未知錯誤';
      
      if (error instanceof Error) {
        if (error.message.includes('Schema') || error.message.includes('驗證失敗')) {
          errorMessage = 'AI 回應格式異常，但系統正在學習中，請稍後重試';
        } else if (error.message.includes('API')) {
          errorMessage = 'API 連接問題，請檢查網路連接';
        } else {
          errorMessage = error.message;
        }
      }
      
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `❌ 發生錯誤：${errorMessage}\n\n請嘗試重新發送訊息或選擇其他功能。` 
      }]);
      
      // 播放錯誤訊息的語音
      if (useVoiceOutput) {
        handleVoiceOutput(`發生錯誤：${errorMessage}`);
      }
    }
    
    setInputMessage('');
    setLoading(false);
  };

  // 當聊天訊息更新時，同步更新聊天歷史
  React.useEffect(() => {
    if (currentChatId && chatMessages.length > 0) {
      setChatHistory(prev => prev.map(c =>
        c.id === currentChatId
          ? {
              ...c,
              messages: chatMessages,
              updatedAt: new Date(),
              title: chatMessages.length > 0 ? generateChatTitle(chatMessages, c.mode) : c.title
            }
          : c
      ));
    }
  }, [chatMessages, currentChatId]);

  const generateChatTitle = (messages: Array<{role: string, content: string}>, mode: string): string => {
    if (messages.length === 0) return `${mode} - 新對話`;

    const firstUserMessage = messages.find(m => m.role === 'user');
    if (firstUserMessage) {
      const content = firstUserMessage.content;
      return content.length > 30 ? content.substring(0, 30) + '...' : content;
    }

    return `${mode} - ${new Date().toLocaleDateString()}`;
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Sidebar */}
      <Sidebar
        currentChatId={currentChatId}
        onChatSelect={handleChatSelect}
        onNewChat={handleNewChat}
        chatHistory={chatHistory}
        onDeleteChat={handleDeleteChat}
        onRenameChat={handleRenameChat}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="container mx-auto px-4 py-8" style={{ marginLeft: sidebarOpen ? '320px' : '60px', transition: 'margin-left 0.3s ease-in-out' }}>
        {/* API 狀態指示器 */}
        {apiConfigured !== null && (
          <div className={`text-center mb-4 p-3 rounded-lg ${
            apiConfigured 
              ? 'bg-white text-black border border-white' 
              : 'bg-white text-black border border-white'
          }`}>
            {apiConfigured ? (
              <span>OpenAI API Configured</span>
            ) : (
              <span>OpenAI API Not Configured</span>
            )}
          </div>
        )}

        {/* 標題 */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg bg-white hover:bg-gray-200 text-black border border-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex-1"></div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">AI Sales Training System</h1>
          <p className="text-xl text-gray-300">Master Six Sales Techniques, Improve Your Performance</p>
        </div>

        {/* 四大功能選擇 */}
        <div className="flex justify-center mb-8">
          <div className="bg-black rounded-lg p-2 shadow-lg border border-white">
            <Button
              onClick={() => setCurrentMode('teaching')}
              className={`px-6 py-4 mx-2 rounded-lg transition-all text-base font-semibold ${
                currentMode === 'teaching'
                  ? 'bg-white text-black shadow-lg transform -translate-y-1'
                  : 'bg-black text-white hover:bg-gray-800 border border-white'
              }`}
            >
              Technique Teaching
            </Button>
            <Button
              onClick={() => {
                setCurrentMode('simulation');
                resetSimulationSetup();
              }}
              className={`px-6 py-4 mx-2 rounded-lg transition-all text-base font-semibold ${
                currentMode === 'simulation'
                  ? 'bg-white text-black shadow-lg transform -translate-y-1'
                  : 'bg-black text-white hover:bg-gray-800 border border-white'
              }`}
            >
              Scenario Simulation
            </Button>
            <Button
              onClick={() => setCurrentMode('realtime-sales')}
              className={`px-6 py-4 mx-2 rounded-lg transition-all text-base font-semibold ${
                currentMode === 'realtime-sales'
                  ? 'bg-white text-black shadow-lg transform -translate-y-1'
                  : 'bg-black text-white hover:bg-gray-800 border border-white'
              }`}
            >
              Realtime Sales Script
            </Button>
            <Button
              onClick={() => setCurrentMode('analysis')}
              className={`px-6 py-4 mx-2 rounded-lg transition-all text-base font-semibold ${
                currentMode === 'analysis'
                  ? 'bg-white text-black shadow-lg transform -translate-y-1'
                  : 'bg-black text-white hover:bg-gray-800 border border-white'
              }`}
            >
              Performance Analysis
            </Button>
          </div>
        </div>

        {/* 主要內容區域 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <Card className="p-6 bg-black shadow-lg border border-white">
              <h3 className="text-xl font-semibold mb-4 text-white">
                {currentMode === 'teaching' && 'Select Sales Technique'}
                {currentMode === 'simulation' && simulationStep === 'profession' && 'Set Your Profession'}
                {currentMode === 'simulation' && simulationStep === 'customer' && 'Choose Customer Type'}
                {currentMode === 'simulation' && simulationStep === 'ready' && 'Simulation in Progress'}
                {currentMode === 'analysis' && 'Analysis Tools'}
              </h3>

              {currentMode === 'teaching' && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    {SALES_TECHNIQUES.map((technique) => (
                      <Button
                        key={technique.id}
                        onClick={() => handleTechniqueSelect(technique.id)}
                        className={`w-full text-left p-4 rounded-lg border transition-all ${
                          selectedTechnique === technique.id
                            ? 'bg-white border-white text-black'
                            : 'bg-black border-white hover:bg-gray-800 text-white'
                        }`}
                      >
                        <div className="font-semibold">{technique.name}</div>
                        <div className="text-sm text-gray-400 mt-1">{technique.description}</div>
                      </Button>
                    ))}
                  </div>
                  
                  {/* 產品上傳區域 */}
                  <div className="mt-6">
                    <h4 className="text-lg font-medium mb-3 text-white">Upload Product Data</h4>
                    <p className="text-sm text-gray-300 mb-4">
                      Upload your product files and AI will automatically analyze and extract product features for generating realistic sales conversations and product cards.
                    </p>
                    <ProductUpload 
                      onProductUploaded={(productData) => {
                        console.log('Product uploaded for simulation:', productData);
                        // 將上傳的產品資料整合到RAG系統
                        if (productData && productData.products) {
                          // 添加到RAG系統
                          ragService.addProductKnowledge(productData.products);
                          const productContext = productData.products.map((product: any, index: number) => 
                            `產品${index + 1}: ${product.productName} - ${product.description} - 價格: ${product.price} - 特點: ${product.features?.join('、') || '無'}`
                          ).join('\n');
                          
                          setProductContext(prev => prev ? `${prev}\n\n【上傳商品資訊】\n${productContext}` : `【上傳商品資訊】\n${productContext}`);
                          
                          // 顯示成功訊息
                          setChatMessages([{
                            role: 'assistant',
                            content: `**商品資料上傳成功！**\n\n**已上傳 ${productData.products.length} 個商品：**\n${productData.products.map((p: any, i: number) => `${i+1}. ${p.productName}`).join('\n')}\n\n**商品資訊已整合到RAG系統，AI客戶將根據這些真實商品進行銷售對話！**\n\n**現在請選擇客戶類型開始真實銷售模擬！**`
                          }]);
                        }
                      }}
                    />
                  </div>
                </div>
              )}

              {currentMode === 'realtime-sales' && (
                <div className="space-y-4">
                  <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                    <h4 className="font-medium text-orange-400 mb-2">即時銷售話術生成系統</h4>
                    <p className="text-sm text-gray-300 mb-3">
                      上傳商品資料，AI自動分析並生成專業銷售話術，支援即時對話模擬。
                    </p>
                    <div className="text-xs text-gray-400 space-y-1">
                      <p>• 上傳商品檔案（PDF、Excel、Word、圖片）</p>
                      <p>• AI分析提取商品特點和賣點</p>
                      <p>• 向量資料庫儲存，智慧檢索</p>
                      <p>• 即時銷售對話模擬</p>
                      <p>• 智慧建議回覆</p>
                      <p>• 語音輸入輸出功能</p>
                    </div>
                  </div>
                  
                  {/* 商品上傳區域 */}
                  <div className="mt-6">
                    <h4 className="text-lg font-medium mb-3 text-white">Upload Product Data</h4>
                    <p className="text-sm text-gray-300 mb-4">
                      Upload your product files and AI will automatically analyze and extract product features for generating professional sales scripts and real-time conversation simulation.
                    </p>
                    <ProductUpload 
                      onProductUploaded={(productData) => {
                        console.log('Product uploaded for realtime-sales:', productData);
                        // 將上傳的產品資料整合到RAG系統
                        if (productData && productData.products) {
                          // 添加到RAG系統
                          ragService.addProductKnowledge(productData.products);
                          const productContext = productData.products.map((product: any, index: number) => 
                            `商品${index + 1}: ${product.productName} - ${product.description} - 價格: ${product.price} - 賣點: ${product.features?.join('、') || '無'}`
                          ).join('\n');
                          
                          setProductContext(prev => prev ? `${prev}\n\n【上傳商品資訊】\n${productContext}` : `【上傳商品資訊】\n${productContext}`);
                          
                          // 顯示成功訊息
                          setChatMessages([{
                            role: 'assistant',
                            content: `**商品資料上傳成功！**\n\n**已上傳 ${productData.products.length} 個商品：**\n${productData.products.map((p: any, i: number) => `${i+1}. ${p.productName}`).join('\n')}\n\n**商品資訊已整合到RAG系統，AI將根據這些真實商品生成專業銷售話術！**\n\n**現在可以開始即時銷售話術生成和對話模擬！**`
                          }]);
                        }
                      }}
                    />
                  </div>
                </div>
              )}

              {currentMode === 'simulation' && (
                <div className="space-y-4">
                  {/* 步驟一：職業設定 */}
                  {simulationStep === 'profession' && (
                    <div className="space-y-4">
                      <div className="bg-gray-800 border border-gray-700 rounded-lg p-3">
                        <h4 className="font-medium text-blue-400 mb-2">� 步驟 1/3：職業設定</h4>
                        <p className="text-sm text-gray-300">
                          請輸入您的職業，系統將自動生成相關產品資料作為銷售背景。
                        </p>
                      </div>
                      
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={professionInput}
                          onChange={(e) => setProfessionInput(e.target.value)}
                          placeholder="例如：醫生、教師、工程師、銷售、會計師..."
                          className="w-full p-3 border border-white rounded-lg focus:ring-2 focus:ring-white focus:border-white bg-black text-white placeholder-gray-400"
                          onKeyPress={(e) => e.key === 'Enter' && handleProfessionSubmit()}
                          disabled={isGeneratingProducts}
                        />
                        
                        <Button
                          onClick={handleProfessionSubmit}
                          disabled={!professionInput.trim() || isGeneratingProducts}
                          className="w-full bg-white text-black py-3 rounded-lg hover:bg-gray-200 disabled:bg-gray-600"
                        >
                          {isGeneratingProducts ? 'Generating Product Data...' : 'Generate Product Data'}
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {['Doctor', 'Teacher', 'Engineer', 'Sales', 'Accountant', 'Lawyer'].map((profession) => (
                          <Button
                            key={profession}
                            onClick={() => setProfessionInput(profession)}
                            className="p-2 text-left border border-white rounded hover:bg-gray-800 text-white"
                            disabled={isGeneratingProducts}
                          >
                            {profession}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* 步驟二：客戶類型選擇 */}
                  {simulationStep === 'customer' && professionData && (
                    <div className="space-y-4">
                      <div className="bg-gray-800 border border-gray-700 rounded-lg p-3">
                        <h4 className="font-medium text-green-400 mb-2">步驟 2/3：選擇客戶類型</h4>
                        <p className="text-sm text-gray-300">
                          職業：{professionData.profession} | 已生成 {professionData.products.length} 個產品
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-2">
                        {CUSTOMER_TYPES.slice(0, 4).map((customer) => (
                          <Button
                            key={customer.id}
                            onClick={() => {
                              setSelectedCustomer(customer.id);
                              setSimulationStep('ready');
                              setChatMessages([{
                                role: 'assistant',
                                content: `模擬情境已設定完成\n\n您的職業： ${professionData.profession}\n客戶類型： ${customer.name}\n產品背景： 已載入 ${professionData.products.length} 個相關產品\n\n${professionData.products.map((p: any, i: number) => `${i+1}. ${p.productName} - ${p.price}`).join('\n')}\n\n---\n\n我是一位${professionData.profession}領域的${customer.name}。${customer.approach}\n\n我現在的心情是隨機的，可能配合也可能拒絕，看你的銷售技巧了！\n\n請開始您的銷售對話...`
                              }]);
                            }}
                            className="w-full text-left p-3 rounded-lg border border-gray-600 hover:border-gray-500 hover:shadow-sm bg-gray-700 text-gray-200 hover:bg-gray-600"
                          >
                            <div className="font-semibold text-white">{customer.name}</div>
                            <div className="text-sm text-gray-400 mt-1">{customer.approach}</div>
                          </Button>
                        ))}
                      </div>
                      
                      <Button
                        onClick={() => {
                          setSelectedCustomer('random');
                          setSimulationStep('ready');
                          setChatMessages([{
                            role: 'assistant',
                            content: `**隨機客戶挑戰已開始**\n\n**您的職業：** ${professionData.profession}\n**客戶類型：** 隨機（每次反應不同）\n**產品背景：** 已載入 ${professionData.products.length} 個相關產品\n\n---\n\n我是一位潛在客戶，心情完全隨機。我可能會友善配合，也可能懷疑拒絕，甚至偏離話題。\n\n請用您的銷售技巧來征服我吧！`
                          }]);
                        }}
                        className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800"
                      >
                        隨機客戶挑戰
                      </Button>
                      
                      <Button
                        onClick={resetSimulationSetup}
                        className="w-full bg-white text-black py-2 rounded-lg hover:bg-gray-100 border border-gray-300"
                      >
                        ↩️ 重新設定職業
                      </Button>
                    </div>
                  )}
                  
                  {/* 步驟三：模擬進行中 */}
                  {simulationStep === 'ready' && (
                    <div className="space-y-4">
                      <div className="bg-black border border-white rounded-lg p-3">
                        <h4 className="font-medium text-white mb-2">Simulation in Progress</h4>
                        <p className="text-sm text-gray-300">
                          Profession: {currentProfession} | Customer: {CUSTOMER_TYPES.find(c => c.id === selectedCustomer)?.name || 'Random Customer'}
                        </p>
                      </div>
                      
                      <Button
                        onClick={resetSimulationSetup}
                        className="w-full bg-white text-black py-2 rounded-lg hover:bg-gray-200"
                      >
                        Reset Setup
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {currentMode === 'analysis' && (
                <div className="space-y-4">
                  <div className="bg-black border border-white rounded-lg p-4">
                    <h4 className="font-medium text-white mb-2">Sales Performance Analysis System</h4>
                    <p className="text-sm text-gray-300 mb-3">
                      Upload your real sales data and AI will automatically analyze and generate scoring reports and improvement suggestions, while integrating into the RAG system for future analysis.
                    </p>
                    <div className="text-xs text-gray-400 space-y-1">
                      <p>• Upload sales conversation records or performance data</p>
                      <p>• AI automatically analyzes sales performance and technique usage</p>
                      <p>• Generate detailed scoring reports and improvement suggestions</p>
                      <p>• Analysis results integrated into RAG system</p>
                      <p>• Continuous learning to improve future analysis accuracy</p>
                    </div>
                  </div>
                  
                  {/* 銷售資料上傳區域 */}
                  <div className="mt-6">
                    <h4 className="text-lg font-medium mb-3 text-white">Upload Sales Data</h4>
                    <p className="text-sm text-gray-300 mb-4">
                      Upload your sales conversation records or performance data, and AI will provide detailed sales analysis and improvement suggestions, integrating the results into the RAG system.
                    </p>
                    <ProductUpload 
                      onProductUploaded={(productData) => {
                        console.log('Sales data uploaded for analysis:', productData);
                        // 處理銷售資料分析
                        if (productData && productData.data) {
                          // 添加到RAG系統
                          ragService.addSalesAnalysisKnowledge(productData);
                          const analysisContext = `
【銷售資料分析】
檔案：${productData.fileName || '銷售資料'}
資料筆數：${productData.rowCount || productData.data.length}
分析結果：${productData.analysis || 'AI正在分析中...'}

主要發現：
${productData.data?.slice(0, 5).map((row: any, index: number) => 
  `記錄 ${index + 1}: ${JSON.stringify(row)}`
).join('\n') || '資料處理中...'}
`;
                          
                          setProductContext(prev => prev ? `${prev}\n\n${analysisContext}` : analysisContext);
                          
                          // 顯示分析結果
                          setChatMessages([{
                            role: 'assistant',
                            content: `**銷售資料上傳成功！**\n\n**分析報告生成中...**\n\n**資料概況：**\n- 檔案名稱：${productData.fileName || '銷售資料'}\n- 資料筆數：${productData.rowCount || productData.data?.length || 0}\n\n**AI分析結果：**\n${productData.analysis || '正在進行深度分析...'}\n\n**分析結果已整合到RAG系統，未來將用於提升分析準確度！**\n\n**您可以詢問具體的分析問題，或要求生成改進建議報告。**`
                          }]);
                        }
                      }}
                    />
                  </div>
                </div>
              )}
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card className="p-6 bg-gray-800 shadow-lg h-[600px] flex flex-col border border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-white">AI 對話</h3>
                <div className="flex space-x-2">
                  {currentMode === 'teaching' && selectedTechnique && (
                    <Button 
                      onClick={() => handleTechniqueSelect(selectedTechnique)}
                      className="px-3 py-1 text-sm bg-gray-700 text-blue-400 hover:bg-gray-600 border border-gray-600"
                    >
                      重新查看大綱
                    </Button>
                  )}
                  {currentMode === 'teaching' && (
                    <Button 
                      onClick={() => setShowQuestionExamples(!showQuestionExamples)}
                      className="px-3 py-1 text-sm bg-gray-700 text-green-400 hover:bg-gray-600 border border-gray-600"
                    >
                      示例問題
                    </Button>
                  )}
                  {currentMode === 'teaching' && selectedTechnique && (
                    <Button 
                      onClick={() => {
                        const technique = SALES_TECHNIQUES.find(t => t.id === selectedTechnique);
                        setInputMessage(`Please give me a complete sales conversation example using ${technique?.name}`);
                      }}
                      className="px-3 py-1 text-sm bg-black text-white hover:bg-gray-800 border border-white"
                    >
                      Generate Script
                    </Button>
                  )}
                  <Button onClick={handleNewChat} className="px-4 py-2 bg-white text-black hover:bg-gray-200">
                    New Chat
                  </Button>
                </div>
              </div>

              {/* 示例問題面板 */}
              {showQuestionExamples && currentMode === 'teaching' && (
                <div className="mb-4 p-4 bg-black rounded-lg border border-white">
                  <h4 className="font-semibold text-white mb-3">Example Questions - Click to Use</h4>
                  <div className="space-y-3">
                    {EXAMPLE_QUESTIONS.map((category, categoryIndex) => (
                      <div key={categoryIndex}>
                        <h5 className="text-sm font-medium text-gray-300 mb-2">{category.category}</h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {category.questions.map((question, questionIndex) => (
                            <button
                              key={questionIndex}
                              onClick={() => {
                                setInputMessage(question);
                                setShowQuestionExamples(false);
                              }}
                              className="text-left p-2 text-sm bg-gray-700 border border-gray-600 rounded hover:bg-gray-600 hover:border-gray-500 transition-colors text-gray-200"
                            >
                              {question}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 對話區域 */}
              <div className="flex-1 overflow-y-auto mb-4 p-4 bg-gray-900 rounded-lg border border-gray-600">
                {currentMode === 'simulation' && chatMessages.length === 0 && simulationStep === 'profession' && (
                  <div className="bg-black border border-white rounded-lg p-4 mb-4">
                    <div className="flex items-start space-x-3">
                      <div className="text-white text-xl">•</div>
                      <div>
                        <h4 className="font-medium text-white mb-2">Complete Sales Simulation Process</h4>
                        <ul className="text-sm text-gray-300 space-y-1">
                          <li>• <strong>Step 1:</strong> Set your profession (e.g., Doctor, Teacher, Engineer)</li>
                          <li>• <strong>Step 2:</strong> System automatically generates relevant product data</li>
                          <li>• <strong>Step 3:</strong> Choose customer type to start realistic sales conversation</li>
                          <li>• <strong>Conversation Driven:</strong> You lead the sales process, AI customer responds realistically</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
                
                {currentMode === 'simulation' && chatMessages.length === 0 && simulationStep === 'customer' && (
                  <div className="bg-black border border-white rounded-lg p-4 mb-4">
                    <div className="flex items-start space-x-3">
                      <div className="text-white text-xl">•</div>
                      <div>
                        <h4 className="font-medium text-white mb-2">Choose Customer Type</h4>
                        <p className="text-sm text-gray-300">
                          產品資料已準備完成！現在選擇您要挑戰的客戶類型。
                          每種客戶都有不同的特徵和挑戰性。
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                {currentMode === 'simulation' && chatMessages.length === 0 && simulationStep === 'ready' && (
                  <div className="bg-black border border-white rounded-lg p-4 mb-4">
                    <div className="flex items-start space-x-3">
                      <div className="text-white text-xl">•</div>
                      <div>
                        <h4 className="font-medium text-white mb-2">Real Customer Challenge Mode</h4>
                        <ul className="text-sm text-gray-300 space-y-1">
                          <li>• <strong>Random Responses:</strong> AI customer has different moods each time, may be friendly, suspicious, impatient or refuse</li>
                          <li>• <strong>May Go Off Topic:</strong> May talk about weather, work, or other unrelated matters</li>
                          <li>• <strong>May Directly Refuse:</strong> May say "not interested", "too expensive", "I'm busy"</li>
                          <li>• <strong>Test Your Skills:</strong> Only excellent salespeople can successfully guide customers</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
                
                {chatMessages.length === 0 ? (
                  <div className="text-center text-gray-400 mt-20">
                    <div className="text-6xl mb-4">AI</div>
                    <p className="text-lg">
                      {currentMode === 'teaching' && 'Select a sales technique to start learning'}
                      {currentMode === 'simulation' && simulationStep === 'profession' && 'Please set your profession first'}
                      {currentMode === 'simulation' && simulationStep === 'customer' && 'Please choose a customer type'}
                      {currentMode === 'simulation' && simulationStep === 'ready' && 'Ready to start sales conversation'}
                      {currentMode === 'analysis' && 'Start analyzing your sales conversation'}
                    </p>
                    {currentMode === 'teaching' && selectedTechnique && (
                      <p className="text-sm text-gray-500 mt-2">
                        Tip: You can ask "How can this technique be applied to insurance products?"
                      </p>
                    )}
                    {currentMode === 'simulation' && selectedCustomer && (
                      <p className="text-sm text-gray-500 mt-2">
                        Tip: AI customer will respond randomly, may refuse or go off topic, challenging your sales skills
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {chatMessages.map((message, index) => (
                      <div
                        key={index}
                        className={`flex ${
                          message.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[80%] p-3 rounded-lg ${
                            message.role === 'user'
                              ? 'bg-white text-black'
                              : 'bg-black text-white shadow-sm border border-white'
                          }`}
                        >
                          <div 
                            className="whitespace-pre-wrap"
                            style={{
                              lineHeight: '1.6',
                              fontSize: message.role === 'assistant' && message.content.includes('🗣️') ? '14px' : '16px'
                            }}
                          >
                            {message.content}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 語音設定 (情境模擬模式) */}
              {currentMode === 'simulation' && simulationStep === 'ready' && (
                <div className="mb-4 p-3 bg-black border border-white rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <h4 className="font-medium text-white">Voice Settings</h4>
                      <div className="flex items-center space-x-3">
                        <label className="flex items-center text-sm text-gray-300">
                          <input
                            type="checkbox"
                            checked={useVoiceInput}
                            onChange={(e) => setUseVoiceInput(e.target.checked)}
                            className="mr-2"
                          />
                          語音輸入
                        </label>
                        <label className="flex items-center text-sm text-gray-300">
                          <input
                            type="checkbox"
                            checked={useVoiceOutput}
                            onChange={(e) => setUseVoiceOutput(e.target.checked)}
                            className="mr-2"
                          />
                          語音輸出
                        </label>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {isRecording && (
                        <span className="text-red-400 text-sm flex items-center">
                          <div className="animate-pulse mr-1">●</div>
                          錄音中...
                        </span>
                      )}
                      {isPlaying && (
                        <span className="text-green-400 text-sm flex items-center">
                          <div className="animate-pulse mr-1">🔊</div>
                          播放中...
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 輸入區域 */}
              <div className="space-y-3">
                {isAnalyzing && (
                  <div className="w-full text-center py-4 text-sm text-white bg-white rounded-lg border border-black">
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
                      <span>Performing deep conversation analysis, please wait...</span>
                    </div>
                    <p className="text-xs text-black mt-1">Analysis includes: effective points, improvement suggestions, customer pain points</p>
                  </div>
                )}
                {!isAnalyzing && (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder={
                        currentMode === 'teaching'
                          ? 'Example: "Give me a complete insurance sales conversation example" or "How to handle price objections?"'
                          : currentMode === 'simulation'
                          ? 'Enter what you want to say to the customer, e.g., "Hello, I am a sales representative from XX company..."'
                          : "Enter message..."
                      }
                      className="flex-1 px-4 py-3 border border-white rounded-lg focus:outline-none focus:ring-2 focus:ring-white bg-black text-white placeholder-gray-400"
                      disabled={loading}
                    />

                    {/* 語音輸入按鈕 (情境模擬模式) */}
                    {currentMode === 'simulation' && simulationStep === 'ready' && useVoiceInput && (
                      <Button
                        onClick={handleVoiceInput}
                        disabled={loading || isRecording}
                        className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
                          isRecording
                            ? 'bg-white hover:bg-gray-200 text-black animate-pulse'
                            : 'bg-white hover:bg-gray-200 text-black'
                        }`}
                      >
                        {isRecording ? 'Recording...' : 'Voice'}
                      </Button>
                    )}

                    <Button
                      onClick={() => handleSendMessage()}
                      disabled={loading || !inputMessage.trim() || isAnalyzing}
                      className="px-6 py-3 bg-white text-black rounded-lg hover:bg-gray-200 disabled:bg-gray-600 disabled:text-gray-400"
                    >
                      {loading ? '發送中...' : isAnalyzing ? '分析中...' : '發送'}
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* 產品設定彈窗 */}
      {showProductSetup && (
        <ProductSetup
          onProductsGenerated={handleProductsGenerated}
          onClose={() => setShowProductSetup(false)}
        />
      )}

      {/* 檔案上傳彈窗 */}
      {showFileUpload && (
        <FileUpload
          onFileProcessed={handleFileUpload}
          onClose={() => setShowFileUpload(false)}
        />
      )}

      {/* 語音播放組件 */}
      <VoiceTTS />

      {/* 語音辨識組件 */}
      <VoiceRecognition />
    </div>
  );
};

export default HomePage;