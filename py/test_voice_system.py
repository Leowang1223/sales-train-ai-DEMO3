#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
語音功能測試腳本
測試 TTS 和 STT 功能是否正常工作
"""

import sys
import os

def test_tts():
    """測試文字轉語音功能"""
    print("測試 TTS 功能...")

    try:
        from tts_pyttsx3 import speak, set_voice_by_lang
        print("✓ pyttsx3 TTS 引擎可用")
        set_voice_by_lang("zh_TW")
        speak("這是測試語音輸出", lang_hint="zh_TW", blocking=True)
        return True
    except ImportError:
        try:
            from tts_win_builtin import speak
            print("✓ Windows 內建 TTS 引擎可用")
            speak("這是測試語音輸出", voice_hint="zh-TW", blocking=True)
            return True
        except ImportError:
            print("✗ 沒有可用的 TTS 引擎")
            return False

def test_stt():
    """測試語音轉文字功能"""
    print("測試 STT 功能...")

    try:
        from speech_to_text import VoiceInput, list_microphones
        print("✓ 語音辨識功能可用")

        # 列出可用麥克風
        mics = list_microphones()
        if mics:
            print(f"發現 {len(mics)} 個麥克風:")
            for i, mic in enumerate(mics):
                print(f"  {i}: {mic}")
        else:
            print("⚠️ 沒有發現麥克風設備")

        return True
    except ImportError:
        print("✗ 語音辨識功能不可用")
        return False

def test_voice_chat():
    """測試語音對話系統"""
    print("測試語音對話系統...")

    try:
        from sales_voice_chat import SalesVoiceChat
        print("✓ 語音對話系統載入成功")

        # 創建測試實例
        chat = SalesVoiceChat(language="zh-TW", use_voice_input=False, use_voice_output=False)
        print("✓ 語音對話系統初始化成功")

        # 測試文字回應
        response = chat.simulate_ai_response("你好")
        print(f"測試回應: {response}")

        return True
    except Exception as e:
        print(f"✗ 語音對話系統測試失敗: {e}")
        return False

def main():
    """主測試函數"""
    print("=" * 50)
    print("語音功能測試")
    print("=" * 50)

    results = []

    # 測試 TTS
    results.append(("TTS 功能", test_tts()))

    # 測試 STT
    results.append(("STT 功能", test_stt()))

    # 測試語音對話系統
    results.append(("語音對話系統", test_voice_chat()))

    print("\n" + "=" * 50)
    print("測試結果總結:")
    print("=" * 50)

    all_passed = True
    for test_name, passed in results:
        status = "✓ 通過" if passed else "✗ 失敗"
        print(f"{test_name}: {status}")
        if not passed:
            all_passed = False

    if all_passed:
        print("\n🎉 所有測試通過！語音功能已準備就緒。")
    else:
        print("\n⚠️ 部分測試失敗，請檢查依賴安裝。")
        print("安裝指令: pip install -r requirements_tts.txt")

    return 0 if all_passed else 1

if __name__ == "__main__":
    sys.exit(main())
