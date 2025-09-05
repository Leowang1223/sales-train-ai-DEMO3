"use client";
import { useEffect, useRef, useState } from "react";

interface VoiceTTSProps {
  text?: string;
  autoPlay?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
}

export default function VoiceTTS({
  text = "",
  autoPlay = false,
  onStart,
  onEnd,
  onError
}: VoiceTTSProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceIndex, setVoiceIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  // 檢查瀏覽器支援
  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setIsSupported(false);
      onError?.('此瀏覽器不支援語音合成功能');
      return;
    }
  }, [onError]);

  // 載入可用語音
  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);

      // 自動選擇中文語音
      const chineseVoiceIndex = availableVoices.findIndex(voice =>
        voice.lang.startsWith('zh') || voice.name.includes('Chinese')
      );
      if (chineseVoiceIndex !== -1) {
        setVoiceIndex(chineseVoiceIndex);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [isSupported]);

  // 自動播放
  useEffect(() => {
    if (autoPlay && text && isSupported) {
      speak(text);
    }
  }, [autoPlay, text, isSupported]);

  const speak = (speakText?: string) => {
    if (!isSupported) return;

    const textToSpeak = speakText || text;
    if (!textToSpeak.trim()) return;

    try {
      // 停止當前播放
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(textToSpeak);

      // 設定語音
      if (voices[voiceIndex]) {
        utterance.voice = voices[voiceIndex];
      }

      // 設定參數
      utterance.rate = 1.0;   // 語速 (0.1 - 10)
      utterance.pitch = 1.0;  // 音高 (0 - 2)
      utterance.volume = 1.0; // 音量 (0 - 1)
      utterance.lang = 'zh-TW'; // 設定語言

      // 事件處理
      utterance.onstart = () => {
        setIsPlaying(true);
        onStart?.();
      };

      utterance.onend = () => {
        setIsPlaying(false);
        onEnd?.();
      };

      utterance.onerror = (event) => {
        setIsPlaying(false);
        onError?.(`語音播放錯誤: ${event.error}`);
      };

      utterRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      onError?.(`語音初始化錯誤: ${error}`);
    }
  };

  const pause = () => {
    if (isSupported && isPlaying) {
      window.speechSynthesis.pause();
    }
  };

  const resume = () => {
    if (isSupported) {
      window.speechSynthesis.resume();
    }
  };

  const stop = () => {
    if (isSupported) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  // 如果不支援，返回空組件
  if (!isSupported) {
    return (
      <div className="text-red-500 text-sm">
        此瀏覽器不支援語音合成功能
      </div>
    );
  }

  return (
    <div className="voice-tts-container">
      {/* 語音播放狀態指示器 */}
      {isPlaying && (
        <div className="fixed top-4 right-4 bg-green-100 border border-green-300 rounded-lg p-3 shadow-lg z-50">
          <div className="flex items-center space-x-2">
            <div className="animate-pulse text-green-600">🔊</div>
            <span className="text-green-800 text-sm font-medium">語音播放中...</span>
          </div>
        </div>
      )}

      {/* 語音控制面板（可選，用於調試） */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg p-3 shadow-lg z-50">
          <div className="text-xs text-gray-600 mb-2">語音調試面板</div>
          <div className="flex items-center gap-2">
            <select
              className="text-xs border rounded p-1 text-black"
              value={voiceIndex}
              onChange={(e) => setVoiceIndex(Number(e.target.value))}
            >
              {voices.map((v, i) => (
                <option key={i} value={i}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            <button
              className="px-2 py-1 text-xs border rounded bg-black text-white hover:bg-gray-800"
              onClick={() => speak()}
              disabled={!text.trim()}
            >
              播放
            </button>
            <button
              className="px-2 py-1 text-xs border rounded bg-white text-black hover:bg-gray-100"
              onClick={pause}
              disabled={!isPlaying}
            >
              暫停
            </button>
            <button
              className="px-2 py-1 text-xs border rounded bg-black text-white hover:bg-gray-800"
              onClick={resume}
            >
              繼續
            </button>
            <button
              className="px-2 py-1 text-xs border rounded bg-white text-black hover:bg-gray-100"
              onClick={stop}
            >
              停止
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// 導出語音播放函數供外部使用
export const speakText = (text: string, options?: {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
}) => {
  if (!('speechSynthesis' in window)) {
    options?.onError?.('此瀏覽器不支援語音合成功能');
    return;
  }

  if (!text.trim()) return;

  try {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    utterance.lang = 'zh-TW';

    if (options?.onStart) utterance.onstart = options.onStart;
    if (options?.onEnd) utterance.onend = options.onEnd;
    if (options?.onError) {
      utterance.onerror = (event) => options.onError?.(`語音播放錯誤: ${event.error}`);
    }

    window.speechSynthesis.speak(utterance);
  } catch (error) {
    options?.onError?.(`語音初始化錯誤: ${error}`);
  }
};
