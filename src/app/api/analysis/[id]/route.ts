import { NextRequest, NextResponse } from 'next/server';

// 暫時的記憶體儲存（與上傳API共享）
const documents = new Map();

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const documentId = params.id;
    
    if (!documentId) {
      return NextResponse.json(
        { error: '缺少文檔ID' },
        { status: 400 }
      );
    }
    
    // 這裡需要從與upload route相同的文檔存儲中獲取
    // 在生產環境中，這應該是一個共享的資料庫服務
    
    // 由於暫時使用記憶體存儲，我們需要一個更好的共享機制
    // 這裡先返回一個模擬的響應
    
    const mockStatuses = ['parsing', 'parsed', 'analyzing', 'completed', 'error'];
    const randomStatus = mockStatuses[Math.floor(Math.random() * mockStatuses.length)];
    
    const mockDocument = {
      id: documentId,
      status: randomStatus,
      progress: randomStatus === 'completed' ? 100 : Math.floor(Math.random() * 90) + 10,
      message: getStatusMessage(randomStatus),
      estimatedTimeRemaining: randomStatus === 'completed' ? 0 : Math.floor(Math.random() * 30) + 5
    };
    
    return NextResponse.json(mockDocument);
    
  } catch (error: any) {
    return NextResponse.json(
      { error: '獲取分析狀態失敗', details: error?.message || error },
      { status: 500 }
    );
  }
}

function getStatusMessage(status: string): string {
  switch (status) {
    case 'parsing':
      return '正在解析檔案內容...';
    case 'parsed':
      return '檔案解析完成，準備進行分析...';
    case 'analyzing':
      return '正在進行AI分析...';
    case 'completed':
      return '分析完成！';
    case 'error':
      return '處理過程中發生錯誤';
    default:
      return '處理中...';
  }
}
