@echo off
echo ============================================
echo 銷售訓練AI - TTS語音功能安裝腳本
echo ============================================
echo.

echo 正在安裝必要的Python套件...
echo.

pip install pyttsx3
if %errorlevel% neq 0 (
    echo 警告：pyttsx3安裝失敗，可能需要手動安裝
    echo 請嘗試：pip install pyttsx3
) else (
    echo ✓ pyttsx3 安裝成功
)

pip install speechrecognition
if %errorlevel% neq 0 (
    echo 警告：speechrecognition安裝失敗，可能需要手動安裝
    echo 請嘗試：pip install SpeechRecognition
) else (
    echo ✓ SpeechRecognition 安裝成功
)

pip install PyAudio
if %errorlevel% neq 0 (
    echo 警告：PyAudio安裝失敗
    echo PyAudio在Windows上可能需要手動安裝
    echo 請下載對應Python版本的wheel檔案：
    echo https://www.lfd.uci.edu/~gohlke/pythonlibs/#pyaudio
) else (
    echo ✓ PyAudio 安裝成功
)

echo.
echo ============================================
echo 安裝完成！
echo ============================================
echo.
echo 使用說明：
echo 1. 啟動您的Next.js應用程式：npm run dev
echo 2. 在瀏覽器中開啟 http://localhost:3000
echo 3. 點擊「🎤 語音對話」按鈕
echo 4. 設定語音輸入/輸出選項
echo 5. 開始與AI進行語音對話！
echo.
echo 注意事項：
echo • 語音輸入需要麥克風權限
echo • 語音輸出需要系統支援TTS
echo • 如果PyAudio安裝失敗，請手動下載wheel檔案
echo.
pause
