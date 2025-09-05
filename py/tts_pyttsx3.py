import pyttsx3

_engine = None

def _get_engine():
    global _engine
    if _engine is None:
        _engine = pyttsx3.init()
    return _engine

def list_voices():
    """列出可用語音"""
    eng = _get_engine()
    try:
        vs = eng.getProperty('voices')
        voices_list = []
        if vs:
            # 使用索引訪問避免迭代問題
            i = 0
            while True:
                try:
                    v = vs[i]  # type: ignore
                    voice_id = getattr(v, 'id', 'unknown')
                    voice_name = getattr(v, 'name', 'unknown')
                    voice_langs = getattr(v, 'languages', [])
                    voices_list.append((voice_id, voice_name, voice_langs))
                    i += 1
                except (IndexError, AttributeError, TypeError):
                    break
        return voices_list
    except Exception as e:
        print(f"列出語音時發生錯誤: {e}")
        return []

def set_voice_by_lang(lang_prefix="zh_TW"):
    """設定語音根據語言"""
    eng = _get_engine()
    try:
        vs = eng.getProperty('voices')
        if vs:
            # 使用索引訪問避免迭代問題
            i = 0
            while True:
                try:
                    v = vs[i]  # type: ignore
                    langs = [str(l).lower() for l in getattr(v, "languages", [])]
                    voice_id = getattr(v, 'id', '').lower()
                    if any(lang_prefix.lower().replace("-", "_") in l for l in langs) or lang_prefix.lower() in voice_id:
                        eng.setProperty('voice', v.id)
                        return True
                    i += 1
                except (IndexError, AttributeError, TypeError):
                    break
        return False
    except Exception as e:
        print(f"設定語音時發生錯誤: {e}")
        return False

def speak(text: str, rate: int = 180, volume: float = 1.0, lang_hint="zh_TW", blocking: bool = True):
    """
    文字轉語音播放
    Args:
        text: 要播放的文字
        rate: 語速 (120-220)
        volume: 音量 (0.0-1.0)
        lang_hint: 語言提示
        blocking: 是否阻塞執行 (True=等待播放完畢, False=背景播放)
    """
    eng = _get_engine()
    # 嘗試選台灣中文語音；失敗就保留預設
    set_voice_by_lang(lang_hint)
    eng.setProperty('rate', rate)
    eng.setProperty('volume', volume)
    eng.say(text)

    if blocking:
        eng.runAndWait()
    else:
        # 非阻塞模式：使用背景執行緒
        import threading
        def _run_and_wait():
            eng.runAndWait()
        thread = threading.Thread(target=_run_and_wait, daemon=True)
        thread.start()

if __name__ == "__main__":
    # 可先印出可用語音，幫你確認語音名稱
    print("可用語音列表:")
    for i, (vid, vname, vlangs) in enumerate(list_voices()):
        print(f"{i}: {vid} - {vname} - {vlangs}")

    print("\n測試中文語音...")
    speak("這是 pyttsx3 的中文測試。", rate=180, lang_hint="zh_TW")
    print("測試完成!")
