// 檔案解析模組 - 將各種檔案格式轉換為可分析的資料
import { getFileCategory } from './upload-service';

export interface ParsedData {
  content: string;
  metadata: {
    fileType: string;
    fileName: string;
    parseMethod: string;
    extractedAt: Date;
    wordCount?: number;
    pageCount?: number;
    structuredData?: any;
  };
}

export interface ParseResult {
  success: boolean;
  data?: ParsedData;
  error?: string;
}

// 主要解析函數
export async function parseFile(filePath: string, fileName: string, fileType: string): Promise<ParseResult> {
  try {
    const category = getFileCategory(fileType);
    
    switch (category) {
      case 'document':
        return await parseDocument(filePath, fileName, fileType);
      
      case 'spreadsheet':
        return await parseSpreadsheet(filePath, fileName, fileType);
      
      case 'image':
        return await parseImage(filePath, fileName, fileType);
      
      case 'audio':
        return await parseAudio(filePath, fileName, fileType);
      
      default:
        return {
          success: false,
          error: `不支援的檔案類型: ${fileType}`
        };
    }
  } catch (error) {
    console.error('檔案解析錯誤:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '解析過程中發生錯誤'
    };
  }
}

// 文件解析 (PDF, DOCX, TXT)
async function parseDocument(filePath: string, fileName: string, fileType: string): Promise<ParseResult> {
  try {
    let content = '';
    let parseMethod = '';
    
    if (fileType === 'application/pdf') {
      // PDF 解析 - 發送到後端處理
      const response = await fetch('/api/parse/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filePath })
      });
      
      if (!response.ok) {
        throw new Error('PDF 解析失敗');
      }
      
      const result = await response.json();
      content = result.text;
      parseMethod = 'PDF-Parser';
      
    } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      // DOCX 解析
      const response = await fetch('/api/parse/docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filePath })
      });
      
      if (!response.ok) {
        throw new Error('DOCX 解析失敗');
      }
      
      const result = await response.json();
      content = result.text;
      parseMethod = 'DOCX-Parser';
      
    } else if (fileType === 'text/plain') {
      // TXT 解析
      const response = await fetch('/api/parse/txt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filePath })
      });
      
      if (!response.ok) {
        throw new Error('TXT 解析失敗');
      }
      
      const result = await response.json();
      content = result.text;
      parseMethod = 'TXT-Reader';
    }
    
    const wordCount = content.split(/\s+/).length;
    
    return {
      success: true,
      data: {
        content,
        metadata: {
          fileType,
          fileName,
          parseMethod,
          extractedAt: new Date(),
          wordCount
        }
      }
    };
    
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '文件解析失敗'
    };
  }
}

// 表格解析 (CSV, XLSX)
async function parseSpreadsheet(filePath: string, fileName: string, fileType: string): Promise<ParseResult> {
  try {
    const response = await fetch('/api/parse/spreadsheet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filePath, fileType })
    });
    
    if (!response.ok) {
      throw new Error('表格解析失敗');
    }
    
    const result = await response.json();
    
    // 將 JSON 資料轉換為文字描述
    const content = convertSpreadsheetToText(result.data);
    
    return {
      success: true,
      data: {
        content,
        metadata: {
          fileType,
          fileName,
          parseMethod: fileType === 'text/csv' ? 'CSV-Parser' : 'XLSX-Parser',
          extractedAt: new Date(),
          structuredData: result.data
        }
      }
    };
    
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '表格解析失敗'
    };
  }
}

// 圖片解析 (OCR)
async function parseImage(filePath: string, fileName: string, fileType: string): Promise<ParseResult> {
  try {
    const response = await fetch('/api/parse/ocr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filePath })
    });
    
    if (!response.ok) {
      throw new Error('OCR 解析失敗');
    }
    
    const result = await response.json();
    
    return {
      success: true,
      data: {
        content: result.text,
        metadata: {
          fileType,
          fileName,
          parseMethod: 'OCR-Text-Recognition',
          extractedAt: new Date(),
          wordCount: result.text.split(/\s+/).length
        }
      }
    };
    
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'OCR 解析失敗'
    };
  }
}

// 音訊解析 (STT)
async function parseAudio(filePath: string, fileName: string, fileType: string): Promise<ParseResult> {
  try {
    const response = await fetch('/api/parse/stt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filePath })
    });
    
    if (!response.ok) {
      throw new Error('語音轉文字失敗');
    }
    
    const result = await response.json();
    
    return {
      success: true,
      data: {
        content: result.text,
        metadata: {
          fileType,
          fileName,
          parseMethod: 'Speech-To-Text',
          extractedAt: new Date(),
          wordCount: result.text.split(/\s+/).length
        }
      }
    };
    
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '語音轉文字失敗'
    };
  }
}

// 將表格資料轉換為文字描述
function convertSpreadsheetToText(data: any[]): string {
  if (!Array.isArray(data) || data.length === 0) {
    return '表格資料為空';
  }
  
  let text = '表格資料內容：\n\n';
  
  // 假設第一行是標題
  const headers = Object.keys(data[0]);
  text += `欄位：${headers.join(', ')}\n\n`;
  
  // 轉換每一行資料
  data.forEach((row, index) => {
    text += `第 ${index + 1} 行：\n`;
    headers.forEach(header => {
      text += `  ${header}: ${row[header]}\n`;
    });
    text += '\n';
  });
  
  return text;
}

// 批量解析檔案
export async function parseMultipleFiles(fileInfos: Array<{filePath: string, fileName: string, fileType: string}>): Promise<ParseResult[]> {
  const results: ParseResult[] = [];
  
  for (const fileInfo of fileInfos) {
    const result = await parseFile(fileInfo.filePath, fileInfo.fileName, fileInfo.fileType);
    results.push(result);
  }
  
  return results;
}
