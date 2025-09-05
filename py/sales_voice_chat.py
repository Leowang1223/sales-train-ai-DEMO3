#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
銷售訓練語音對話系統
整合 TTS (文字轉語音) 和 STT (語音轉文字)
"""

import sys
import json
import time
import threading
from typing import Optional, Dict, Any, Callable

# TTS 相關變數
tts_speak: Optional[Callable] = None
set_voice_by_lang: Optional[Callable] = None
TTS_AVAILABLE = False
TTS_ENGINE = None

# STT 相關變數
VoiceInput: Optional[type] = None
list_microphones: Optional[Callable] = None
STT_AVAILABLE = False

# 嘗試匯入 TTS 模組
try:
    from tts_pyttsx3 import speak as tts_speak_func, set_voice_by_lang as set_voice_func
    tts_speak = tts_speak_func
    set_voice_by_lang = set_voice_func
    TTS_AVAILABLE = True
    TTS_ENGINE = "pyttsx3"
    print("✓ 使用 pyttsx3 TTS 引擎")
except ImportError:
    try:
        from tts_win_builtin import speak as tts_speak_func
        tts_speak = tts_speak_func
        TTS_AVAILABLE = True
        TTS_ENGINE = "windows_builtin"
        print("✓ 使用 Windows 內建 TTS 引擎")
        def dummy_set_voice(*args, **kwargs):
            pass
        set_voice_by_lang = dummy_set_voice
    except ImportError:
        print("⚠️ 沒有可用的 TTS 引擎")

# 嘗試匯入 STT 模組
try:
    from speech_to_text import VoiceInput as VoiceInputClass, list_microphones as list_mics_func
    VoiceInput = VoiceInputClass
    list_microphones = list_mics_func
    STT_AVAILABLE = True
    print("✓ 語音辨識功能可用")
except ImportError:
    print("⚠️ 語音辨識功能不可用")

class SalesVoiceChat:
    def __init__(self, language="zh-TW", use_voice_input=False, use_voice_output=True):
        """
        初始化語音對話系統
        Args:
            language: 語言設定
            use_voice_input: 是否啟用語音輸入
            use_voice_output: 是否啟用語音輸出
        """
        self.language = language
        self.use_voice_input = use_voice_input and STT_AVAILABLE
        self.use_voice_output = use_voice_output and TTS_AVAILABLE
        self.voice_input = None
        self.is_running = False

        if self.use_voice_input and VoiceInput is not None:
            self.voice_input = VoiceInput(language=language)
            print("✓ 語音輸入已啟用")

        if self.use_voice_output and set_voice_by_lang is not None:
            if TTS_ENGINE == "pyttsx3":
                set_voice_by_lang(language.replace("-", "_"))
            print("✓ 語音輸出已啟用")

    def speak(self, text: str, blocking: bool = True, silent: bool = False):
        """播放文字"""
        if not self.use_voice_output or not TTS_AVAILABLE or tts_speak is None:
            if not silent:
                print(f"AI: {text}")
            return

        if not silent:
            print(f"AI: {text}")
        try:
            if TTS_ENGINE == "pyttsx3":
                tts_speak(text, lang_hint=self.language.replace("-", "_"), blocking=blocking)
            else:
                tts_speak(text, voice_hint=self.language, blocking=blocking)
        except Exception as e:
            if not silent:
                print(f"TTS 錯誤: {e}")

    def listen(self) -> Optional[str]:
        """聆聽語音輸入"""
        if not self.use_voice_input or not self.voice_input:
            try:
                return input("您: ").strip()
            except KeyboardInterrupt:
                return "/quit"

        try:
            print("🎤 請開始說話...")
            return self.voice_input.listen_once(timeout=5)
        except Exception as e:
            print(f"語音輸入錯誤: {e}")
            return None

    def simulate_ai_response(self, user_input: str) -> str:
        """
        模擬 AI 回應 (實際使用時替換為真實的 AI 調用)
        """
        # 這裡可以整合到你的實際 AI 服務
        responses = {
            "你好": "您好！我是您的銷售訓練助手。請問您想練習什麼樣的銷售技巧呢？",
            "銷售技巧": "我可以幫您練習多種銷售技巧，包括SPIN銷售、AIDA模式、FAB呈現法等。您想從哪一種開始呢？",
            "產品介紹": "在產品介紹時，重點是先了解客戶需求，再針對性地介紹產品特色。您可以先告訴我您的產品是什麼類型的？",
            "處理異議": "處理客戶異議時，要先認同客戶的感受，再提供解決方案。您有遇到什麼具體的異議嗎？",
            "成交技巧": "成交時要觀察購買訊號，並適時提出成交建議。您想練習怎樣的成交情境呢？"
        }

        # 簡單的關鍵字匹配
        for keyword, response in responses.items():
            if keyword in user_input:
                return response

        # 預設回應
        return f"我了解您說的「{user_input}」。在銷售過程中，這是一個很好的觀察點。您可以詳細描述一下情境嗎？我可以給您更具體的建議。"

    def run_interactive_chat(self):
        """執行互動式對話"""
        print("\n" + "="*50)
        print("🎭 銷售訓練語音對話系統")
        print("="*50)

        if self.use_voice_output:
            welcome_msg = "歡迎使用銷售訓練語音系統！我可以通過語音與您對話，幫助您練習銷售技巧。"
            self.speak(welcome_msg, blocking=True)
        else:
            print("🎭 歡迎使用銷售訓練對話系統！")

        print("\n功能說明:")
        print("• 輸入文字或語音與 AI 對話")
        print("• AI 會以語音回應 (如果啟用)")
        print("• 輸入 /quit 結束對話")
        print("• 輸入 /help 顯示幫助")

        if self.use_voice_input:
            print("• 語音輸入已啟用，說話時請清晰")
        else:
            print("• 目前使用文字輸入")

        print("\n開始對話...")

        self.is_running = True

        try:
            while self.is_running:
                # 獲取使用者輸入
                user_input = self.listen()

                if user_input is None:
                    continue

                if user_input.lower() in ["/quit", "quit", "結束", "退出"]:
                    farewell = "感謝您使用銷售訓練系統！祝您銷售成功！"
                    self.speak(farewell, blocking=True)
                    break

                if user_input.lower() in ["/help", "help", "幫助"]:
                    help_text = """
我可以幫助您練習的銷售技巧包括：
• SPIN 銷售技巧
• AIDA 銷售模式
• FAB 產品呈現法
• 異議處理技巧
• 成交技巧

請告訴我您想練習什麼，或描述您的銷售情境！
                    """
                    self.speak(help_text, blocking=True)
                    continue

                # 處理特殊指令
                if user_input.startswith("/"):
                    if user_input == "/voice_on":
                        self.use_voice_output = TTS_AVAILABLE
                        self.speak("語音輸出已啟用", blocking=True)
                        continue
                    elif user_input == "/voice_off":
                        self.use_voice_output = False
                        print("語音輸出已關閉")
                        continue
                    elif user_input == "/mic_test":
                        if self.use_voice_input:
                            self.speak("請說些話測試麥克風", blocking=False)
                            test_input = self.listen()
                            if test_input:
                                self.speak(f"測試成功！我聽到您說：{test_input}", blocking=True)
                            else:
                                self.speak("沒有聽到您的聲音，請檢查麥克風設定", blocking=True)
                        else:
                            print("語音輸入未啟用")
                        continue

                # 獲取 AI 回應
                ai_response = self.simulate_ai_response(user_input)

                # 播放 AI 回應
                self.speak(ai_response, blocking=True)

        except KeyboardInterrupt:
            print("\n使用者中斷")
            self.speak("對話已結束", blocking=False)
        except Exception as e:
            print(f"對話系統錯誤: {e}")
        finally:
            self.cleanup()

    def run_api_mode(self, user_input: str, use_voice_input: bool = False) -> Dict[str, Any]:
        """
        API 模式：處理單次對話並返回結果
        用於從 Node.js 後端調用
        """
        try:
            # 處理語音輸入請求
            if user_input == "__VOICE_INPUT__" and use_voice_input and STT_AVAILABLE and VoiceInput:
                try:
                    voice_input = VoiceInput(language=self.language)
                    recognized_text = voice_input.listen_once(timeout=5)
                    if recognized_text:
                        return {
                            "success": True,
                            "voice_input_text": recognized_text,
                            "input_method": "voice"
                        }
                    else:
                        return {
                            "success": False,
                            "error": "無法辨識語音",
                            "input_method": "voice"
                        }
                except Exception as e:
                    return {
                        "success": False,
                        "error": f"語音辨識錯誤: {str(e)}",
                        "input_method": "voice"
                    }

            # 正常文字處理
            # 獲取 AI 回應
            ai_response = self.simulate_ai_response(user_input)

            # 如果啟用語音輸出，在主線程播放（確保播放完成）
            if self.use_voice_output:
                # 在 API 模式下不輸出日誌，只播放語音
                self.speak(ai_response, blocking=True, silent=True)

            return {
                "success": True,
                "response": ai_response,
                "voice_enabled": self.use_voice_output,
                "input_method": "text"
            }

        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "response": "抱歉，系統發生錯誤，請稍後再試。"
            }

    def cleanup(self):
        """清理資源"""
        if self.voice_input:
            self.voice_input.stop_continuous_listening()
        self.is_running = False

def main():
    """主程式"""
    import argparse

    parser = argparse.ArgumentParser(description="銷售訓練語音對話系統")
    parser.add_argument("--language", default="zh-TW", help="語言設定 (zh-TW, en-US, etc.)")
    parser.add_argument("--voice-input", action="store_true", help="啟用語音輸入")
    parser.add_argument("--no-voice-output", action="store_true", help="停用語音輸出")
    parser.add_argument("--api-mode", action="store_true", help="API 模式")
    parser.add_argument("--user-input", help="API 模式下的使用者輸入")

    args = parser.parse_args()

    # 檢查依賴
    if args.voice_input and not STT_AVAILABLE:
        print("錯誤：語音輸入功能需要安裝 speech_recognition")
        print("請執行: pip install -r requirements_tts.txt")
        return

    if not args.no_voice_output and not TTS_AVAILABLE:
        print("警告：沒有可用的 TTS 引擎，將使用文字輸出")
        print("建議安裝 pyttsx3: pip install pyttsx3")

    # 創建對話系統
    chat_system = SalesVoiceChat(
        language=args.language,
        use_voice_input=args.voice_input,
        use_voice_output=not args.no_voice_output
    )

    if args.api_mode:
        # API 模式
        if not args.user_input:
            print("API 模式需要提供 --user-input")
            return

        result = chat_system.run_api_mode(args.user_input)
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        # 互動模式
        chat_system.run_interactive_chat()

if __name__ == "__main__":
    main()
