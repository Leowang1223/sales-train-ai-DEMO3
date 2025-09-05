'use client';

import React, { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

interface Product {
  id: string;
  name: string;
  features: string[];
  benefits: strin          <button
            onClick={() => markConversationComplete('failed')}
            className="px-3 py-1 bg-white text-black rounded text-sm hover:bg-gray-100 border border-gray-300"
          >
            未成交
          </button> description: string;
}

interface SalesSimulationProps {
  onClose?: () => void;
}

const SalesSimulation: React.FC<SalesSimulationProps> = ({ onClose }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [uploadedProducts, setUploadedProducts] = useState<Product[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [conversationStatus, setConversationStatus] = useState<'active' | 'completed' | 'failed'>('active');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // 初始化語音識別
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'zh-TW';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setCurrentMessage(transcript);
        setIsRecording(false);
      };

      recognitionRef.current.onerror = () => {
        setIsRecording(false);
      };
    }

    // 初始化語音合成
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }

    // 開始對話
    startConversation();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const startConversation = async () => {
    if (!selectedProduct) {
      // 先讓用戶選擇商品
      addMessage('assistant', '請先選擇或上傳商品資料，然後我們開始銷售模擬。');
      return;
    }

    const greeting = `您好！我是AI銷售助理。今天我想向您介紹我們的${selectedProduct.name}。

根據您的需求，我會使用專業的銷售技巧來為您服務。請告訴我您的預算、需求或任何疑問，我會根據產品特點給您最合適的建議。

您想先了解什麼呢？`;

    addMessage('assistant', greeting);
    await generateSuggestions('');
  };

  const addMessage = (role: 'user' | 'assistant', content: string, suggestions?: string[]) => {
    const newMessage: Message = {
      id: crypto.randomUUID(),
      role,
      content,
      timestamp: new Date(),
      suggestions
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const generateSuggestions = async (userMessage: string) => {
    if (!selectedProduct) return;

    try {
      const prompt = `
用戶訊息: "${userMessage}"
商品資訊: ${selectedProduct.name}
功能: ${selectedProduct.features.join(', ')}
賣點: ${selectedProduct.benefits.join(', ')}
描述: ${selectedProduct.description}

請根據用戶訊息和商品資訊，生成3-5個銷售回覆建議。這些建議應該：
1. 使用AIDA或FAB等銷售框架
2. 針對用戶的具體問題或需求
3. 突出商品優勢
4. 引導成交或進一步探索需求

請以JSON陣列格式返回建議，例如：
["建議1", "建議2", "建議3"]
`;

      const response = await fetch('/api/sales-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          mode: 'teaching',
          context: `商品資訊: ${selectedProduct.name}\n功能: ${selectedProduct.features.join(', ')}\n賣點: ${selectedProduct.benefits.join(', ')}\n描述: ${selectedProduct.description}`
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate suggestions');
      }

      const data = await response.json();
      const suggestionsText = data.response || '[]';

      try {
        const parsedSuggestions = JSON.parse(suggestionsText);
        setSuggestions(Array.isArray(parsedSuggestions) ? parsedSuggestions : []);
      } catch {
        setSuggestions([]);
      }
    } catch (error) {
      console.error('生成建議失敗:', error);
      setSuggestions([]);
    }
  };

  const handleSendMessage = async () => {
    if (!currentMessage.trim() || isLoading) return;

    const userMessage = currentMessage.trim();
    addMessage('user', userMessage);
    setCurrentMessage('');
    setIsLoading(true);

    try {
      // 生成AI回覆
      const aiResponse = await generateAIResponse(userMessage);
      addMessage('assistant', aiResponse);

      // 生成新的建議
      await generateSuggestions(userMessage);

    } catch (error) {
      console.error('發送訊息失敗:', error);
      addMessage('assistant', '抱歉，我遇到了一些問題。請稍後再試。');
    } finally {
      setIsLoading(false);
    }
  };

  const generateAIResponse = async (userMessage: string): Promise<string> => {
    if (!selectedProduct) {
      return '請先選擇商品，我們再開始對話。';
    }

    const prompt = `
你是一個專業的銷售人員，正在銷售${selectedProduct.name}。

商品資訊：
- 名稱: ${selectedProduct.name}
- 功能: ${selectedProduct.features.join('、')}
- 賣點: ${selectedProduct.benefits.join('、')}
- 描述: ${selectedProduct.description}

用戶訊息: "${userMessage}"

請根據以下銷售框架回覆：
1. 聆聽並認同用戶的看法
2. 探索用戶的具體需求
3. 針對需求介紹產品優勢
4. 處理可能的異議
5. 引導下一步行動

保持專業、友善的態度，使用適當的銷售技巧。
`;

    try {
      const response = await fetch('/api/sales-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          mode: 'simulation',
          customerType: 'amiable', // Default customer type
          profession: '一般消費者',
          context: `商品資訊: ${selectedProduct.name}\n功能: ${selectedProduct.features.join('、')}\n賣點: ${selectedProduct.benefits.join('、')}\n描述: ${selectedProduct.description}`
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      return data.response || '抱歉，我需要一點時間來思考如何回覆您。';

    } catch (error) {
      console.error('生成AI回覆失敗:', error);
      return '抱歉，我遇到了一些問題。請稍後再試。';
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setCurrentMessage(suggestion);
  };

  const startVoiceRecording = () => {
    if (recognitionRef.current && !isRecording) {
      setIsRecording(true);
      recognitionRef.current.start();
    }
  };

  const speakText = (text: string) => {
    if (synthRef.current) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-TW';
      utterance.rate = 0.9;
      utterance.pitch = 1;

      synthRef.current.speak(utterance);
    }
  };

  const markConversationComplete = (status: 'completed' | 'failed') => {
    setConversationStatus(status);
    const statusMessage = status === 'completed'
      ? '🎉 恭喜！對話已完成，成功引導潛在客戶。'
      : '❌ 對話結束，需要改進銷售技巧。';

    addMessage('assistant', statusMessage);
  };

  const handleProductSearch = async (query: string) => {
    try {
      const response = await fetch('/api/product-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, limit: 5 })
      });

      const data = await response.json();
      if (data.success && data.results.length > 0) {
        setSelectedProduct(data.results[0]);
        addMessage('assistant', `已選擇商品：${data.results[0].name}`);
        startConversation();
      }
    } catch (error) {
      console.error('商品搜索失敗:', error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* 標題欄 */}
      <div className="bg-white border-b p-4 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">即時銷售話術生成</h2>
          {selectedProduct && (
            <p className="text-sm text-gray-600">當前商品：{selectedProduct.name}</p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => markConversationComplete('completed')}
            className="px-3 py-1 bg-black text-white rounded text-sm hover:bg-gray-800"
          >
            成交
          </button>
          <button
            onClick={() => markConversationComplete('failed')}
            className="px-3 py-1 bg-white text-black rounded text-sm hover:bg-gray-100 border border-gray-300"
          >
            失敗
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600"
            >
              關閉
            </button>
          )}
        </div>
      </div>

      {/* 商品選擇區域 */}
      {!selectedProduct && (
        <div className="bg-white p-4 border-b">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="搜索商品..."
              className="flex-1 px-3 py-2 border rounded"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleProductSearch((e.target as HTMLInputElement).value);
                }
              }}
            />
            <button
              onClick={() => {
                const input = document.querySelector('input[placeholder="搜索商品..."]') as HTMLInputElement;
                handleProductSearch(input.value);
              }}
              className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800"
            >
              搜索
            </button>
          </div>
        </div>
      )}

      {/* 對話區域 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.role === 'user'
                  ? 'bg-black text-white'
                  : 'bg-white border'
              }`}
            >
              <p className="text-sm">{message.content}</p>
              <p className="text-xs opacity-70 mt-1">
                {message.timestamp.toLocaleTimeString()}
              </p>
              {message.role === 'assistant' && (
                <button
                  onClick={() => speakText(message.content)}
                  className="mt-2 text-xs text-blue-500 hover:text-blue-700"
                >
                  🔊 播放
                </button>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* 建議區域 */}
      {suggestions.length > 0 && (
        <div className="bg-white border-t p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">建議回覆：</h3>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 輸入區域 */}
      <div className="bg-white border-t p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={currentMessage}
            onChange={(e) => setCurrentMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="輸入您的訊息..."
            className="flex-1 px-3 py-2 border rounded"
            disabled={isLoading}
          />
          <button
            onClick={startVoiceRecording}
            className={`px-4 py-2 rounded ${
              isRecording
                ? 'bg-black text-white'
                : 'bg-white text-black hover:bg-gray-100 border border-gray-300'
            }`}
            disabled={isLoading}
          >
            {isRecording ? '錄音中...' : '語音'}
          </button>
          <button
            onClick={handleSendMessage}
            disabled={isLoading || !currentMessage.trim()}
            className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50"
          >
            {isLoading ? '發送中...' : '發送'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SalesSimulation;
