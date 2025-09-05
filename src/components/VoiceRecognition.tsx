"use client";
import { useEffect, useRef, useState } from "react";

interface VoiceRecognitionProps {
  onResult?: (text: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
  autoStart?: boolean;
  continuous?: boolean;
  language?: string;
}

export default function VoiceRecognition({
  onResult,
  onStart,
  onEnd,
  onError,
  autoStart = false,
  continuous = false,
  language = 'zh-TW'
}: VoiceRecognitionProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // 檢查瀏覽器支援
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setIsSupported(false);
      onError?.('此瀏覽器不支援語音辨識功能');
      return;
    }

    // 初始化語音辨識
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = continuous;
    recognition.interimResults = false;
    recognition.lang = language;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      onStart?.();
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const result = event.results[event.results.length - 1];
      if (result.isFinal) {
        const transcript = result[0].transcript;
        onResult?.(transcript);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      onEnd?.();
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setIsListening(false);
      onError?.(`語音辨識錯誤: ${event.error}`);
    };

    recognitionRef.current = recognition;

    if (autoStart) {
      startListening();
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [autoStart, continuous, language, onResult, onStart, onEnd, onError]);

  const startListening = () => {
    if (!isSupported || !recognitionRef.current) return;

    try {
      recognitionRef.current.start();
    } catch (error) {
      onError?.(`啟動語音辨識失敗: ${error}`);
    }
  };

  const stopListening = () => {
    if (!isSupported || !recognitionRef.current) return;

    try {
      recognitionRef.current.stop();
    } catch (error) {
      onError?.(`停止語音辨識失敗: ${error}`);
    }
  };

  // 如果不支援，返回空組件
  if (!isSupported) {
    return (
      <div className="text-red-500 text-sm">
        此瀏覽器不支援語音辨識功能
      </div>
    );
  }

  return (
    <div className="voice-recognition-container">
      {/* 語音辨識狀態指示器 */}
      {isListening && (
        <div className="fixed top-4 left-4 bg-red-100 border border-red-300 rounded-lg p-3 shadow-lg z-50">
          <div className="flex items-center space-x-2">
            <div className="animate-pulse text-red-600 text-lg font-bold">REC</div>
            <span className="text-red-800 text-sm font-medium">語音辨識中...</span>
          </div>
        </div>
      )}

      {/* 語音辨識控制（可選，用於調試） */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 left-4 bg-white border border-gray-300 rounded-lg p-3 shadow-lg z-50">
          <div className="text-xs text-gray-600 mb-2">語音辨識調試面板</div>
          <div className="flex items-center gap-2">
            <button
              className="px-2 py-1 text-xs border rounded bg-black text-white hover:bg-gray-800 disabled:bg-gray-400"
              onClick={startListening}
              disabled={isListening}
            >
              開始辨識
            </button>
            <button
              className="px-2 py-1 text-xs border rounded bg-white text-black hover:bg-gray-100 disabled:bg-gray-400"
              onClick={stopListening}
              disabled={!isListening}
            >
              停止辨識
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// 導出語音辨識函數供外部使用
export const recognizeSpeech = (options?: {
  language?: string;
  continuous?: boolean;
  onResult?: (text: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
}): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      reject(new Error('此瀏覽器不支援語音辨識功能'));
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = options?.continuous || false;
    recognition.interimResults = false;
    recognition.lang = options?.language || 'zh-TW';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      options?.onStart?.();
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const result = event.results[event.results.length - 1];
      if (result.isFinal) {
        const transcript = result[0].transcript;
        options?.onResult?.(transcript);
        resolve(transcript);
      }
    };

    recognition.onend = () => {
      options?.onEnd?.();
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const error = `語音辨識錯誤: ${event.error}`;
      options?.onError?.(error);
      reject(new Error(error));
    };

    try {
      recognition.start();
    } catch (error) {
      reject(error);
    }
  });
};
