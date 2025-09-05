// 對話 API 路由 - 處理銷售情境模擬請求
import { NextRequest, NextResponse } from 'next/server';
import { DialogueEngine } from '@/services/dialogue/dialogue-engine';
import { DialogueRequest, DialogueResponse } from '@/types/dialogue';
import { SalesTechnique } from '@/types/sales-technique';

const dialogueEngine = new DialogueEngine();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 驗證請求數據
    const validationResult = validateDialogueRequest(body);
    if (!validationResult.isValid) {
      return NextResponse.json(
        { error: validationResult.error },
        { status: 400 }
      );
    }

    const dialogueRequest: DialogueRequest = body;
    
    // 處理對話
    const response: DialogueResponse = await dialogueEngine.processDialogue(dialogueRequest);
    
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('Dialogue API error:', error);
    return NextResponse.json(
      { error: '對話處理失敗', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    
    if (sessionId) {
      // 獲取特定會話的統計信息
      const stats = dialogueEngine.getSessionStats();
      return NextResponse.json({ sessionId, stats }, { status: 200 });
    }
    
    // 獲取總體統計信息
    const stats = dialogueEngine.getSessionStats();
    return NextResponse.json(stats, { status: 200 });
  } catch (error) {
    console.error('Dialogue stats API error:', error);
    return NextResponse.json(
      { error: '獲取統計信息失敗' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // 清理過期會話
    dialogueEngine.cleanupExpiredSessions();
    
    return NextResponse.json(
      { message: '已清理過期會話' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Dialogue cleanup API error:', error);
    return NextResponse.json(
      { error: '清理會話失敗' },
      { status: 500 }
    );
  }
}

function validateDialogueRequest(body: any): { isValid: boolean; error?: string } {
  if (!body) {
    return { isValid: false, error: '請求體不能為空' };
  }

  if (!body.message || typeof body.message !== 'string') {
    return { isValid: false, error: '消息內容是必需的' };
  }

  if (!body.sessionId || typeof body.sessionId !== 'string') {
    return { isValid: false, error: '會話ID是必需的' };
  }

  if (!body.selectedTechnique || !isValidTechnique(body.selectedTechnique)) {
    return { isValid: false, error: '選擇的銷售技巧無效' };
  }

  if (!body.customerProfile || !isValidCustomerProfile(body.customerProfile)) {
    return { isValid: false, error: '客戶檔案資料無效' };
  }

  return { isValid: true };
}

function isValidTechnique(technique: any): technique is SalesTechnique {
  const validTechniques: SalesTechnique[] = ['SLS', 'AIDA', 'SPIN', 'Challenger', 'FAB', 'GPCT'];
  return validTechniques.includes(technique);
}

function isValidCustomerProfile(profile: any): boolean {
  return (
    profile &&
    typeof profile.id === 'string' &&
    typeof profile.name === 'string' &&
    typeof profile.industry === 'string' &&
    typeof profile.role === 'string' &&
    Array.isArray(profile.painPoints) &&
    typeof profile.budget === 'string' &&
    typeof profile.decisionMakingStyle === 'string' &&
    typeof profile.communicationStyle === 'string' &&
    Array.isArray(profile.objections)
  );
}
