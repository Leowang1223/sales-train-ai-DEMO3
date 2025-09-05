# 語音對話功能 (TTS/STT) 使用指南

## 🎤 功能概述

銷售訓練AI現在支援語音對話功能，讓您可以用說話的方式與AI互動，並聆聽AI的回應！

### ✨ 主要功能
- **語音輸入**：說話即可與AI對話
- **語音輸出**：AI會自動播放回應內容
- **多語言支援**：支援中文、英文等多種語言
- **即時對話**：流暢的語音互動體驗

## 📦 安裝步驟

### 1. 安裝Python套件

#### Windows用戶（推薦）
```bash
# 執行自動安裝腳本
cd py
install_tts_windows.bat
```

#### 手動安裝
```bash
pip install pyttsx3 SpeechRecognition PyAudio
```

### 2. 啟動應用程式
```bash
npm run dev
```

### 3. 開啟語音對話
1. 在瀏覽器中開啟 `http://localhost:3000`
2. 點擊 **「🎤 語音對話」** 按鈕
3. 設定您的偏好選項

## 🎛️ 使用說明

### 語音設定
- **啟用語音輸入**：允許您用說話的方式輸入訊息
- **啟用語音輸出**：AI會自動播放回應內容
- **語言設定**：預設為中文（zh-TW）

### 基本操作
1. **文字輸入**：在輸入框中輸入問題，按Enter發送
2. **語音輸入**：點擊語音按鈕，開始說話
3. **聆聽回應**：AI會自動播放回答內容

### 語音指令
- **開始錄音**：點擊「🎤 語音」按鈕
- **停止錄音**：再次點擊或等待自動停止
- **播放控制**：語音輸出會自動播放

## 🔧 技術架構

### TTS (文字轉語音)
- **pyttsx3**：跨平台TTS引擎，支援中文
- **Windows TTS**：使用系統內建語音合成
- **自動語音選擇**：優先選擇中文語音

### STT (語音轉文字)
- **SpeechRecognition**：Google語音辨識API
- **多引擎支援**：支援Google、Sphinx等多種辨識引擎
- **噪音過濾**：自動調整麥克風靈敏度

### 系統整合
- **Next.js API**：`/api/voice-chat` 處理語音請求
- **Python後端**：`sales_voice_chat.py` 核心處理邏輯
- **React前端**：`VoiceChat.tsx` 組件提供UI

## 🚀 進階功能

### 自訂語音設定
```python
# 在 sales_voice_chat.py 中修改
voice_input = VoiceInput(language="zh-TW", engine="google")
tts_speak(text, rate=180, volume=1.0, lang_hint="zh_TW")
```

### 新增語音指令
```python
# 在 VoiceChat.tsx 中新增按鈕
if user_input == "/volume_up":
    // 調高音量
elif user_input == "/volume_down":
    // 調低音量
```

## ❓ 常見問題

### Q: 語音輸入沒有反應？
A: 請檢查：
1. 麥克風權限是否開啟
2. 麥克風是否正確連接
3. PyAudio是否正確安裝

### Q: 語音輸出聽不到聲音？
A: 請檢查：
1. 系統音量是否開啟
2. TTS引擎是否正確安裝
3. 語音輸出是否啟用

### Q: 如何切換語音引擎？
A: 在 `sales_voice_chat.py` 中修改：
```python
# 使用不同的TTS引擎
from tts_win_builtin import speak as tts_speak  # Windows內建
# 或
from tts_pyttsx3 import speak as tts_speak      # pyttsx3
```

### Q: 如何新增語言支援？
A: 修改語言參數：
```python
# 中文
VoiceInput(language="zh-TW")
# 英文
VoiceInput(language="en-US")
# 日文
VoiceInput(language="ja-JP")
```

## 📝 開發者資訊

### 檔案結構
```
py/
├── tts_pyttsx3.py          # pyttsx3 TTS引擎
├── tts_win_builtin.py      # Windows內建TTS
├── speech_to_text.py       # 語音辨識模組
├── sales_voice_chat.py     # 主要對話邏輯
├── requirements_tts.txt    # 依賴套件列表
└── install_tts_windows.bat # Windows安裝腳本

src/
├── components/custom/VoiceChat.tsx    # React組件
└── app/api/voice-chat/route.ts        # Next.js API
```

### API端點
- **POST** `/api/voice-chat`：處理語音對話請求
- **GET** `/api/voice-chat`：獲取API資訊

### 自訂開發
1. 修改 `sales_voice_chat.py` 新增功能
2. 更新 `VoiceChat.tsx` 調整UI
3. 測試 `/api/voice-chat` 端點

## 🎯 使用範例

### 銷售技巧練習
- 「給我一個處理價格異議的範例」
- 「如何開場白吸引客戶注意」
- 「成交時應該說什麼」

### 情境模擬
- 「假裝我是個猶豫的客戶」
- 「模擬保險銷售情境」
- 「練習處理客戶投訴」

### 學習諮詢
- 「SPIN銷售法的詳細步驟」
- 「AIDA模式的應用案例」
- 「如何提升銷售成交率」

---

享受語音對話帶來的便利！🎉
