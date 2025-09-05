// RAG 文檔上傳 API 路由
import { NextRequest, NextResponse } from 'next/server';
import { RAGCoreService } from '@/services/rag/rag-core';

const ragService = new RAGCoreService();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: '沒有提供文件' },
        { status: 400 }
      );
    }

    // 驗證文件類型和大小
    const validationResult = validateFile(file);
    if (!validationResult.isValid) {
      return NextResponse.json(
        { error: validationResult.error },
        { status: 400 }
      );
    }

    // 處理文檔
    const result = await ragService.processDocument(file, {
      filename: file.name,
      type: getFileType(file.name),
    });

    if (result.status === 'failed') {
      return NextResponse.json(
        { error: '文檔處理失敗', details: result.errors },
        { status: 500 }
      );
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Document upload API error:', error);
    return NextResponse.json(
      { error: '文檔上傳失敗', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

function validateFile(file: File): { isValid: boolean; error?: string } {
  // 檢查文件大小 (50MB)
  const maxSize = 50 * 1024 * 1024;
  if (file.size > maxSize) {
    return { isValid: false, error: '文件大小不能超過 50MB' };
  }

  // 檢查文件類型
  const allowedTypes = ['pdf', 'docx', 'txt', 'csv', 'xlsx', 'html'];
  const fileType = getFileType(file.name);
  
  if (!allowedTypes.includes(fileType)) {
    return { isValid: false, error: `不支援的文件類型: ${fileType}` };
  }

  return { isValid: true };
}

function getFileType(filename: string): string {
  const extension = filename.split('.').pop()?.toLowerCase() || '';
  
  const typeMap: { [key: string]: string } = {
    'pdf': 'pdf',
    'doc': 'docx',
    'docx': 'docx',
    'txt': 'txt',
    'csv': 'csv',
    'xls': 'xlsx',
    'xlsx': 'xlsx',
    'html': 'html',
    'htm': 'html',
  };

  return typeMap[extension] || 'unknown';
}
