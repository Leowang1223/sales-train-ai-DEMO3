/**
 * 文件處理 API
 * 支援多種文件格式的內容提取和分析
 */
import { NextRequest, NextResponse } from 'next/server';
import { uploadService } from '../../../services/upload-service';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: '沒有找到要處理的文件' },
        { status: 400 }
      );
    }

    const results = [];

    for (const file of files) {
      try {
        // 上傳文件
        const uploadResult = await uploadService.uploadFile(file);
        
        if (!uploadResult.success) {
          results.push({
            filename: file.name,
            success: false,
            error: uploadResult.error
          });
          continue;
        }

        // 提取文件內容
        const extractedContent = await extractFileContent(file, uploadResult.file!);
        
        results.push({
          filename: file.name,
          success: true,
          fileId: uploadResult.file!.id,
          category: uploadService.getFileCategory(file),
          size: file.size,
          type: file.type,
          extractedContent,
          uploadedAt: uploadResult.file!.uploadedAt
        });

      } catch (error) {
        console.error(`處理文件 ${file.name} 失敗:`, error);
        results.push({
          filename: file.name,
          success: false,
          error: error instanceof Error ? error.message : '文件處理失敗'
        });
      }
    }

    return NextResponse.json({
      success: true,
      totalFiles: files.length,
      successCount: results.filter(r => r.success).length,
      results
    });

  } catch (error) {
    console.error('文件處理 API 錯誤:', error);
    return NextResponse.json(
      { error: '服務器內部錯誤' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');

  if (action === 'supported-types') {
    return NextResponse.json({
      description: uploadService.getSupportedTypesDescription(),
      types: {
        documents: ['PDF', 'DOCX', 'DOC', 'TXT', 'MD', 'RTF'],
        spreadsheets: ['CSV', 'XLSX', 'XLS', 'TSV'],
        images: ['JPEG', 'PNG', 'WebP', 'GIF', 'BMP', 'TIFF', 'SVG'],
        audio: ['MP3', 'WAV', 'OGG', 'M4A', 'AAC', 'FLAC'],
        video: ['MP4', 'MPEG', 'MOV', 'WebM', 'AVI'],
        archives: ['ZIP', 'RAR', '7Z']
      },
      maxSize: '50MB'
    });
  }

  return NextResponse.json(
    { error: '未知的操作' },
    { status: 400 }
  );
}

/**
 * 提取文件內容
 */
async function extractFileContent(file: File, uploadedFile: any): Promise<string | null> {
  const fileType = file.type;
  
  try {
    // 文本文件直接讀取
    if (fileType === 'text/plain' || fileType === 'text/csv' || fileType === 'text/markdown') {
      const text = await file.text();
      return text;
    }
    
    // 圖片文件 - 返回基本信息
    if (fileType.startsWith('image/')) {
      return `圖片文件: ${file.name}, 大小: ${formatFileSize(file.size)}, 類型: ${fileType}`;
    }
    
    // 音頻文件 - 返回基本信息
    if (fileType.startsWith('audio/')) {
      return `音頻文件: ${file.name}, 大小: ${formatFileSize(file.size)}, 類型: ${fileType}`;
    }
    
    // 視頻文件 - 返回基本信息
    if (fileType.startsWith('video/')) {
      return `視頻文件: ${file.name}, 大小: ${formatFileSize(file.size)}, 類型: ${fileType}`;
    }
    
    // PDF 文件 - 實際應用中可使用 PDF 解析庫
    if (fileType === 'application/pdf') {
      return `PDF 文檔: ${file.name} (需要 PDF 解析庫來提取具體內容)`;
    }
    
    // Word 文檔 - 實際應用中可使用 docx 解析庫
    if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return `Word 文檔: ${file.name} (需要 DOCX 解析庫來提取具體內容)`;
    }
    
    // Excel 文件 - 實際應用中可使用 xlsx 解析庫
    if (fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
      return `Excel 文檔: ${file.name} (需要 XLSX 解析庫來提取具體內容)`;
    }
    
    // 其他文件類型
    return `文件: ${file.name}, 類型: ${fileType}, 大小: ${formatFileSize(file.size)}`;
    
  } catch (error) {
    console.error('內容提取失敗:', error);
    return null;
  }
}

/**
 * 格式化文件大小
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
