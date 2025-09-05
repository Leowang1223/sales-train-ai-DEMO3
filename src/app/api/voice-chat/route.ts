import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const { message, useVoiceInput = false, useVoiceOutput = true, language = 'zh-TW' } = await request.json();

    // Python 腳本路徑
    const scriptPath = path.join(process.cwd(), 'py', 'sales_voice_chat.py');

    // 處理語音輸入請求
    if (message === "__VOICE_INPUT__" && useVoiceInput) {
      // 調用 Python 腳本進行真實的語音辨識
      const voiceArgs = [
        scriptPath,
        '--api-mode',
        '--user-input', message,
        '--language', language,
        '--voice-input'
      ];

      const voiceProcess = spawn('python', voiceArgs, {
        cwd: path.join(process.cwd(), 'py'),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      return new Promise((resolve) => {
        let stdout = '';
        let stderr = '';

        voiceProcess.stdout.on('data', (data) => {
          stdout += data.toString();
        });

        voiceProcess.stderr.on('data', (data) => {
          stderr += data.toString();
        });

        voiceProcess.on('close', (code) => {
          try {
            if (code === 0 && stdout) {
              const result = JSON.parse(stdout);
              resolve(NextResponse.json(result));
            } else {
              resolve(NextResponse.json({
                success: false,
                error: stderr || '語音辨識失敗',
                input_method: "voice"
              }));
            }
          } catch (e) {
            resolve(NextResponse.json({
              success: false,
              error: '解析語音辨識結果失敗',
              input_method: "voice"
            }));
          }
        });

        voiceProcess.on('error', (error) => {
          resolve(NextResponse.json({
            success: false,
            error: `語音辨識錯誤: ${error.message}`,
            input_method: "voice"
          }));
        });
      });
    }

    if (!message || message === "__VOICE_INPUT__") {
      return NextResponse.json(
        { success: false, error: 'Message is required' },
        { status: 400 }
      );
    }

    // 建構命令參數
    const args = [
      scriptPath,
      '--api-mode',
      '--user-input', message,
      '--language', language
    ];

    if (useVoiceInput) {
      args.push('--voice-input');
    }

    if (!useVoiceOutput) {
      args.push('--no-voice-output');
    }

    // 執行 Python 腳本
    const pythonProcess = spawn('python', args, {
      cwd: path.join(process.cwd(), 'py'),
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    return new Promise((resolve) => {
      pythonProcess.on('close', (code) => {
        console.log('Python process exit code:', code);
        console.log('Python stdout:', stdout);
        console.log('Python stderr:', stderr);

        if (code === 0) {
          try {
            // 清理 stdout，只保留最後的 JSON 輸出
            const lines = stdout.trim().split('\n');
            let jsonLine = '';

            // 從後往前找 JSON 行
            for (let i = lines.length - 1; i >= 0; i--) {
              const line = lines[i].trim();
              if (line.startsWith('{') && line.endsWith('}')) {
                jsonLine = line;
                break;
              }
            }

            console.log('Found JSON line:', jsonLine);

            if (jsonLine) {
              const result = JSON.parse(jsonLine);
              console.log('Parsed result:', result);
              resolve(NextResponse.json(result));
            } else {
              resolve(NextResponse.json({
                success: false,
                error: 'No JSON output found',
                rawOutput: stdout
              }, { status: 500 }));
            }
          } catch (parseError) {
            console.error('JSON parse error:', parseError);
            resolve(NextResponse.json({
              success: false,
              error: 'Failed to parse Python response',
              rawOutput: stdout,
              parseError: parseError instanceof Error ? parseError.message : String(parseError)
            }, { status: 500 }));
          }
        } else {
          console.error('Python process failed with code:', code);
          resolve(NextResponse.json({
            success: false,
            error: `Python script failed with code ${code}`,
            stderr: stderr,
            stdout: stdout
          }, { status: 500 }));
        }
      });

      pythonProcess.on('error', (error) => {
        resolve(NextResponse.json({
          success: false,
          error: `Failed to start Python process: ${error.message}`
        }, { status: 500 }));
      });
    });

  } catch (error) {
    console.error('Voice chat API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint for testing
export async function GET() {
  return NextResponse.json({
    message: 'Voice Chat API is running',
    endpoints: {
      POST: '/api/voice-chat - Send message for voice processing'
    },
    parameters: {
      message: 'User message (required)',
      useVoiceInput: 'Enable voice input (optional, default: false)',
      useVoiceOutput: 'Enable voice output (optional, default: true)',
      language: 'Language setting (optional, default: zh-TW)'
    }
  });
}
