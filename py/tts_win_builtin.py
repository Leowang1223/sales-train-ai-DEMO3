import subprocess
import sys
import threading

def speak(text: str, voice_hint: str = "zh-TW", rate: int = 0, volume: int = 100, blocking: bool = True):
    """
    使用 Windows 內建語音合成播放文字
    Args:
        text: 要播放的文字
        voice_hint: 語音提示 (如 "zh-TW", "zh-CN", "en-US")
        rate: 語速 (-10 到 10, 0為正常)
        volume: 音量 (0-100)
        blocking: 是否阻塞執行
    """
    # PowerShell 腳本來使用 .NET SpeechSynthesizer
    ps_script = f'''
    Add-Type -AssemblyName System.Speech
    $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
    $synth.Rate = {rate}
    $synth.Volume = {volume}

    # 嘗試設定語音
    try {{
        $voices = $synth.GetInstalledVoices()
        $foundVoice = $null
        foreach ($voice in $voices) {{
            if ($voice.VoiceInfo.Name -like "*{voice_hint}*" -or $voice.VoiceInfo.Culture -like "*{voice_hint}*") {{
                $foundVoice = $voice
                break
            }}
        }}
        if ($foundVoice) {{
            $synth.SelectVoice($foundVoice.VoiceInfo.Name)
        }}
    }} catch {{
        # 如果找不到指定語音，使用預設
    }}

    $synth.Speak("{text.replace('"', '""')}")
    '''

    def run_powershell():
        try:
            result = subprocess.run(
                ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps_script],
                capture_output=True,
                text=True,
                timeout=30
            )
            if result.returncode != 0:
                print(f"PowerShell TTS 錯誤: {result.stderr}")
        except subprocess.TimeoutExpired:
            print("TTS 播放超時")
        except Exception as e:
            print(f"TTS 播放錯誤: {e}")

    if blocking:
        run_powershell()
    else:
        # 非阻塞模式：使用背景執行緒
        thread = threading.Thread(target=run_powershell, daemon=True)
        thread.start()

def probe_voices():
    """列出系統可用語音"""
    ps_script = '''
    Add-Type -AssemblyName System.Speech
    $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
    $voices = $synth.GetInstalledVoices()

    Write-Host "可用語音列表:"
    foreach ($voice in $voices) {
        $name = $voice.VoiceInfo.Name
        $culture = $voice.VoiceInfo.Culture
        $gender = $voice.VoiceInfo.Gender
        $age = $voice.VoiceInfo.Age
        Write-Host "名稱: $name"
        Write-Host "文化: $culture"
        Write-Host "性別: $gender"
        Write-Host "年齡: $age"
        Write-Host "---"
    }
    '''

    try:
        result = subprocess.run(
            ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps_script],
            capture_output=True,
            text=True
        )
        print(result.stdout)
        if result.stderr:
            print(f"錯誤: {result.stderr}")
    except Exception as e:
        print(f"探測語音時發生錯誤: {e}")

if __name__ == "__main__":
    # 測試語音列表
    print("探測可用語音...")
    probe_voices()

    # 測試中文播放
    print("\n測試中文語音播放...")
    speak("這是使用 Windows 內建語音合成的測試。", voice_hint="zh-TW")

    # 測試非阻塞播放
    print("\n測試非阻塞播放...")
    speak("這是背景播放的測試，不會阻塞程式執行。", blocking=False)
    print("程式繼續執行，不會等待語音播放完畢。")

    # 等待一下讓背景語音播放
    import time
    time.sleep(3)
    print("測試完成!")
