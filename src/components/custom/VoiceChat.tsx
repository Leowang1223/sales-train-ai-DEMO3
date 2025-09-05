import React, { useState, useRef, useEffect } from 'react';
import Button from '../custom/Button';

interface VoiceChatProps {
  onMessage?: (message: string, response: string) => void;
  className?: string;
}

const VoiceChat: React.FC<VoiceChatProps> = ({ onMessage, className = '' }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{role: 'user' | 'assistant', content: string}>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [useVoiceInput, setUseVoiceInput] = useState(false);
  const [useVoiceOutput, setUseVoiceOutput] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // 模擬語音辨識 (實際應用中需要整合真實的語音辨識API)
  const startVoiceRecognition = async () => {
    if (useVoiceInput) {
      // 這裡可以整合真實的語音辨識
      // 目前使用模擬輸入
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        const simulatedText = "這是模擬的語音輸入";
        setCurrentMessage(simulatedText);
        handleSendMessage(simulatedText);
      }, 2000);
    }
  };

  const handleSendMessage = async (message: string = currentMessage) => {
    if (!message.trim()) return;

    setIsLoading(true);
    setError(null);

    // 添加使用者訊息到歷史
    const userMessage = { role: 'user' as const, content: message };
    setChatHistory(prev => [...prev, userMessage]);

    try {
      const response = await fetch('/api/voice-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          useVoiceInput,
          useVoiceOutput,
          language: 'zh-TW'
        }),
      });

      const data = await response.json();

      if (data.success) {
        // 添加 AI 回應到歷史
        const aiMessage = { role: 'assistant' as const, content: data.response };
        setChatHistory(prev => [...prev, aiMessage]);

        // 如果啟用語音輸出，播放回應
        if (useVoiceOutput && data.voice_enabled) {
          setIsPlaying(true);
          // 語音播放會在後端自動處理
          setTimeout(() => setIsPlaying(false), 3000); // 模擬播放時間
        }

        // 通知父組件
        if (onMessage) {
          onMessage(message, data.response);
        }
      } else {
        setError(data.error || '發生未知錯誤');
      }
    } catch (err) {
      setError('網路錯誤，請稍後再試');
      console.error('Voice chat error:', err);
    } finally {
      setIsLoading(false);
      setCurrentMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className={`voice-chat-container ${className}`}>
      {/* 設定面板 */}
      <div className="voice-settings mb-4 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">語音設定</h3>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={useVoiceInput}
              onChange={(e) => setUseVoiceInput(e.target.checked)}
              className="mr-2"
            />
            啟用語音輸入
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={useVoiceOutput}
              onChange={(e) => setUseVoiceOutput(e.target.checked)}
              className="mr-2"
            />
            啟用語音輸出
          </label>
        </div>
      </div>

      {/* 聊天區域 */}
      <div className="chat-area border rounded-lg p-4 h-96 overflow-y-auto mb-4">
        {chatHistory.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>開始語音對話或輸入文字訊息</p>
            <p className="text-sm mt-2">可以詢問銷售技巧、練習情境等</p>
          </div>
        ) : (
          chatHistory.map((msg, index) => (
            <div
              key={index}
              className={`message mb-3 p-3 rounded-lg ${
                msg.role === 'user'
                  ? 'bg-blue-100 ml-8'
                  : 'bg-green-100 mr-8'
              }`}
            >
              <div className="font-semibold text-sm mb-1">
                {msg.role === 'user' ? '您' : 'AI 助手'}
              </div>
              <div>{msg.content}</div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="text-center text-gray-500">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
            <span className="ml-2">AI 正在思考...</span>
          </div>
        )}
      </div>

      {/* 錯誤訊息 */}
      {error && (
        <div className="error-message mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          ⚠️ {error}
        </div>
      )}

      {/* 輸入區域 */}
      <div className="input-area flex gap-2">
        <input
          type="text"
          value={currentMessage}
          onChange={(e) => setCurrentMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="輸入您的問題或按語音按鈕..."
          className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={isLoading}
        />

        {/* 語音輸入按鈕 */}
        {useVoiceInput && (
          <Button
            onClick={startVoiceRecognition}
            disabled={isLoading || isRecording}
            className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
              isRecording
                ? 'bg-black hover:bg-gray-800 text-white animate-pulse'
                : 'bg-white hover:bg-gray-100 text-black border border-gray-300'
            }`}
          >
            {isRecording ? '錄音中...' : '語音'}
          </Button>
        )}

        {/* 發送按鈕 */}
        <Button
          onClick={() => handleSendMessage()}
          disabled={isLoading || !currentMessage.trim()}
          className="px-6 py-3 bg-black hover:bg-gray-800 text-white rounded-lg font-semibold transition-colors disabled:bg-gray-300"
        >
          {isLoading ? '發送中...' : '發送'}
        </Button>
      </div>

      {/* 狀態指示器 */}
      <div className="status-indicators mt-4 flex gap-4 text-sm text-gray-600">
        {isPlaying && (
          <span className="flex items-center">
            🔊 語音播放中...
          </span>
        )}
        {useVoiceOutput && (
          <span className="flex items-center">
            ✓ 語音輸出已啟用
          </span>
        )}
        {useVoiceInput && (
          <span className="flex items-center">
            ✓ 語音輸入已啟用
          </span>
        )}
      </div>

      {/* 使用說明 */}
      <div className="usage-guide mt-6 p-4 bg-blue-50 rounded-lg text-sm">
        <h4 className="font-semibold mb-2">使用提示：</h4>
        <ul className="space-y-1 text-gray-700">
          <li>• 輸入銷售相關問題，如「如何處理客戶異議？」</li>
          <li>• 啟用語音輸入後，可以直接說話與 AI 對話</li>
          <li>• 啟用語音輸出後，AI 會自動播放回應</li>
          <li>• 按 Enter 發送訊息，Shift+Enter 換行</li>
        </ul>
      </div>
    </div>
  );
};

export default VoiceChat;
