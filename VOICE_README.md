# 🎤 語音功能說明

## 概述

銷售訓練 AI 系統現在支援純前端的語音功能，使用瀏覽器的 Web Speech API 實現語音辨識和語音合成。

## 功能特點

### ✅ 純前端實現
- **無需後端**：所有語音處理都在瀏覽器本地進行
- **無需安裝**：不需要 Python 或額外的語音引擎
- **即時處理**：語音辨識和合成都使用瀏覽器原生功能

### ✅ 隱私保護
- **本地處理**：語音數據不會上傳到伺服器
- **安全可靠**：所有處理都在用戶設備上完成

### ✅ 跨平台支援
- **現代瀏覽器**：支援 Chrome、Edge、Safari 等
- **多語言支援**：中文、英文等多種語言
- **響應式設計**：適配不同設備

## 使用方法

### 1. 情境模擬中的語音功能

在情境模擬模式中：
1. 勾選「語音輸出」複選框
2. 勾選「語音輸入」複選框（可選）
3. 點擊麥克風按鈕開始語音辨識
4. AI 的回應會自動播放語音

### 2. 語音測試頁面

訪問 `/voice-test` 頁面來單獨測試語音功能：
- **語音播放測試**：輸入文字並點擊播放
- **語音辨識測試**：點擊開始辨識並說話

## 技術實現

### 語音合成 (TTS)
```typescript
// 使用 Web Speech API 進行語音合成
const utterance = new SpeechSynthesisUtterance(text);
utterance.lang = 'zh-TW';  // 設定語言
utterance.rate = 1.0;      // 語速
utterance.pitch = 1.0;     // 音高
utterance.volume = 1.0;    // 音量

window.speechSynthesis.speak(utterance);
```

### 語音辨識 (STT)
```typescript
// 使用 Web Speech API 進行語音辨識
const recognition = new SpeechRecognition();
recognition.lang = 'zh-TW';        // 設定語言
recognition.continuous = false;     // 連續辨識
recognition.interimResults = false; // 即時結果

recognition.onresult = (event) => {
  const transcript = event.results[0][0].transcript;
  // 處理辨識結果
};

recognition.start();
```

## 瀏覽器支援

### 語音合成支援
- ✅ Chrome 33+
- ✅ Edge 14+
- ✅ Safari 7+
- ✅ Firefox 49+

### 語音辨識支援
- ✅ Chrome 25+
- ✅ Edge 79+
- ⚠️ Safari 14.1+ (有限支援)
- ❌ Firefox (不支援)

## 注意事項

### 自動播放策略
- 語音播放需要用戶交互觸發
- 無法在頁面載入時自動播放語音
- 建議在用戶點擊按鈕後播放

### HTTPS 要求
- 語音辨識需要在 HTTPS 或 localhost 環境下使用
- HTTP 環境下語音辨識功能會被禁用

### 語音品質
- 不同瀏覽器的語音品質可能不同
- Chrome 對中文語音支援最佳
- 建議使用最新版本的瀏覽器

## 故障排除

### 問題：聽不到語音
**解決方案**：
1. 檢查瀏覽器是否支援 Web Speech API
2. 確認已授予麥克風權限
3. 檢查系統音量設定
4. 嘗試重新整理頁面

### 問題：語音辨識不準確
**解決方案**：
1. 使用安靜的環境
2. 靠近麥克風說話
3. 說話清晰且語速適中
4. 檢查網路連接（某些瀏覽器需要網路）

### 問題：瀏覽器不支援
**解決方案**：
1. 使用 Chrome 或 Edge 瀏覽器
2. 更新到最新版本
3. 檢查瀏覽器設定

## 開發說明

### 組件結構
```
src/components/
├── VoiceTTS.tsx           # 語音合成組件
├── VoiceRecognition.tsx   # 語音辨識組件
└── ...

src/types/
└── web-speech-api.d.ts    # TypeScript 類型定義
```

### 自訂語音設定
```typescript
// 自訂語音參數
const utterance = new SpeechSynthesisUtterance(text);
utterance.rate = 0.8;   // 語速 (0.1 - 10)
utterance.pitch = 1.2;  // 音高 (0 - 2)
utterance.volume = 0.8; // 音量 (0 - 1)
utterance.lang = 'zh-CN'; // 語言設定
```

## 更新日誌

### v2.0.0 (2025-08-31)
- ✨ 完全重寫為純前端實現
- 🗑️ 移除 Python 後端依賴
- 🔒 提升隱私保護（本地處理）
- 📱 改善跨平台相容性
- 🎯 新增語音測試頁面

### v1.0.0 (舊版)
- 使用 pyttsx3 Python 庫
- 需要後端 API 支援
- 依賴系統語音引擎
