"use client";
import { useState } from "react";
import VoiceTTS, { speakText } from "../../components/VoiceTTS";
import VoiceRecognition, { recognizeSpeech } from "../../components/VoiceRecognition";

export default function VoiceTestPage() {
  const [text, setText] = useState("這是語音測試內容。歡迎使用我們的語音功能！");
  const [transcript, setTranscript] = useState("");

  const handleSpeak = () => {
    speakText(text, {
      onStart: () => console.log("語音播放開始"),
      onEnd: () => console.log("語音播放結束"),
      onError: (error: string) => console.error("語音播放錯誤:", error)
    });
  };

  const handleRecognize = async () => {
    try {
      const result = await recognizeSpeech({
        language: 'zh-TW',
        onStart: () => console.log("語音辨識開始"),
        onEnd: () => console.log("語音辨識結束"),
        onError: (error: string) => console.error("語音辨識錯誤:", error)
      });
      setTranscript(result);
    } catch (error) {
      console.error("語音辨識失敗:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          語音功能測試頁面
        </h1>

        {/* 語音播放測試 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">語音播放測試</h2>
          <div className="space-y-4">
            <textarea
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="輸入要播放的文字..."
            />
            <button
              onClick={handleSpeak}
              className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              🔊 播放語音
            </button>
          </div>
        </div>

        {/* 語音辨識測試 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">語音辨識測試</h2>
          <div className="space-y-4">
            <button
              onClick={handleRecognize}
              className="px-6 py-3 bg-white text-black rounded-lg hover:bg-gray-100 border border-gray-300 transition-colors"
            >
              開始辨識
            </button>
            {transcript && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium text-gray-700 mb-2">辨識結果：</h3>
                <p className="text-gray-800">{transcript}</p>
              </div>
            )}
          </div>
        </div>

        {/* 功能說明 */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">功能說明</h2>
          <div className="space-y-3 text-gray-600">
            <p>✅ <strong>純前端實現</strong>：不依賴後端服務</p>
            <p>✅ <strong>Web Speech API</strong>：使用瀏覽器原生語音功能</p>
            <p>✅ <strong>中文支援</strong>：優化中文語音辨識和合成</p>
            <p>✅ <strong>即時回饋</strong>：顯示播放和辨識狀態</p>
            <p>✅ <strong>錯誤處理</strong>：完善的錯誤處理機制</p>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="font-medium text-yellow-800 mb-2">注意事項：</h3>
            <ul className="text-yellow-700 text-sm space-y-1">
              <li>• 語音播放需要用戶點擊觸發（瀏覽器自動播放策略）</li>
              <li>• 語音辨識需要 HTTPS 或 localhost 環境</li>
              <li>• 不同瀏覽器對語音功能的支援程度可能不同</li>
              <li>• Chrome/Edge 對中文語音支援最佳</li>
            </ul>
          </div>
        </div>

        {/* 語音組件 */}
        <VoiceTTS />
        <VoiceRecognition />
      </div>
    </div>
  );
}
