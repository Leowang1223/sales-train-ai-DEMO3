import speech_recognition as sr
import threading
import queue
import time

class VoiceInput:
    def __init__(self, language="zh-TW", engine="google"):
        """
        初始化語音輸入
        Args:
            language: 語言設定 (zh-TW, en-US, etc.)
            engine: 辨識引擎 (google, sphinx, etc.)
        """
        self.language = language
        self.engine = engine
        self.recognizer = sr.Recognizer()
        self.microphone = sr.Microphone()
        self.is_listening = False
        self.audio_queue = queue.Queue()
        self.result_queue = queue.Queue()

        # 調整麥克風靈敏度
        with self.microphone as source:
            self.recognizer.adjust_for_ambient_noise(source, duration=1)

    def listen_once(self, timeout=5, phrase_time_limit=10):
        """
        聆聽一次語音輸入
        Args:
            timeout: 等待語音開始的超時時間
            phrase_time_limit: 語音片段的最大持續時間
        Returns:
            str: 辨識出的文字，如果失敗返回 None
        """
        try:
            with self.microphone as source:
                print("請開始說話...")
                audio = self.recognizer.listen(source, timeout=timeout, phrase_time_limit=phrase_time_limit)

            print("辨識中...")
            if self.engine == "google":
                text = self.recognizer.recognize_google(audio, language=self.language)
            elif self.engine == "sphinx":
                text = self.recognizer.recognize_sphinx(audio, language=self.language)
            else:
                text = self.recognizer.recognize_google(audio, language=self.language)

            print(f"辨識結果: {text}")
            return text

        except sr.WaitTimeoutError:
            print("沒有檢測到語音輸入")
            return None
        except sr.UnknownValueError:
            print("無法辨識語音")
            return None
        except sr.RequestError as e:
            print(f"語音辨識服務錯誤: {e}")
            return None
        except Exception as e:
            print(f"語音辨識錯誤: {e}")
            return None

    def start_continuous_listening(self):
        """開始持續聆聽模式"""
        self.is_listening = True

        def listen_worker():
            while self.is_listening:
                try:
                    with self.microphone as source:
                        audio = self.recognizer.listen(source, timeout=1, phrase_time_limit=5)
                    self.audio_queue.put(audio)
                except sr.WaitTimeoutError:
                    continue
                except Exception as e:
                    print(f"聆聽錯誤: {e}")
                    time.sleep(0.1)

        def recognize_worker():
            while self.is_listening:
                try:
                    if not self.audio_queue.empty():
                        audio = self.audio_queue.get(timeout=0.1)
                        try:
                            if self.engine == "google":
                                text = self.recognizer.recognize_google(audio, language=self.language)
                            elif self.engine == "sphinx":
                                text = self.recognizer.recognize_sphinx(audio, language=self.language)
                            else:
                                text = self.recognizer.recognize_google(audio, language=self.language)

                            self.result_queue.put(text)
                            print(f"辨識結果: {text}")
                        except sr.UnknownValueError:
                            pass  # 忽略無法辨識的語音
                        except Exception as e:
                            print(f"辨識錯誤: {e}")
                    else:
                        time.sleep(0.1)
                except queue.Empty:
                    continue
                except Exception as e:
                    print(f"辨識工作錯誤: {e}")

        # 啟動背景執行緒
        self.listen_thread = threading.Thread(target=listen_worker, daemon=True)
        self.recognize_thread = threading.Thread(target=recognize_worker, daemon=True)

        self.listen_thread.start()
        self.recognize_thread.start()

    def stop_continuous_listening(self):
        """停止持續聆聽"""
        self.is_listening = False
        if hasattr(self, 'listen_thread'):
            self.listen_thread.join(timeout=1)
        if hasattr(self, 'recognize_thread'):
            self.recognize_thread.join(timeout=1)

    def get_recognized_text(self, timeout=0.1):
        """獲取辨識結果 (非阻塞)"""
        try:
            return self.result_queue.get(timeout=timeout)
        except queue.Empty:
            return None

    def listen_and_wait(self):
        """等待並返回下一個辨識結果"""
        try:
            return self.result_queue.get()
        except:
            return None

def list_microphones():
    """列出可用麥克風"""
    print("可用麥克風:")
    for i, name in enumerate(sr.Microphone.list_microphone_names()):
        print(f"{i}: {name}")

if __name__ == "__main__":
    # 測試麥克風列表
    list_microphones()

    # 創建語音輸入實例
    voice_input = VoiceInput(language="zh-TW", engine="google")

    print("\n=== 單次聆聽測試 ===")
    result = voice_input.listen_once(timeout=3)
    if result:
        print(f"您說了: {result}")

    print("\n=== 持續聆聽測試 (說 '停止' 或 '結束' 來停止) ===")
    voice_input.start_continuous_listening()

    try:
        while True:
            text = voice_input.get_recognized_text(timeout=1)
            if text:
                print(f"您說了: {text}")
                if text.lower() in ["停止", "結束", "stop", "quit"]:
                    break
            time.sleep(0.1)
    except KeyboardInterrupt:
        print("\n使用者中斷")
    finally:
        voice_input.stop_continuous_listening()
        print("測試完成!")
