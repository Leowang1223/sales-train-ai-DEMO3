import { FileParser, ContentSegment } from '@/types/analysis';

// 解析器工廠 - 根據檔案類型選擇適當的解析器
export class ParserFactory {
  static createParser(mimeType: string, fileExtension: string): FileParser {
    const ext = fileExtension.toLowerCase();
    
    switch (true) {
      case mimeType.includes('text/plain') || ext === '.txt' || ext === '.md':
        return new TextParser();
      
      case mimeType.includes('application/pdf') || ext === '.pdf':
        return new PdfParser();
      
      case mimeType.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document') || ext === '.docx':
        return new DocxParser();
      
      case mimeType.includes('application/vnd.openxmlformats-officedocument.presentationml.presentation') || ext === '.pptx':
        return new PptxParser();
      
      case mimeType.includes('text/csv') || ext === '.csv':
        return new CsvParser();
      
      case mimeType.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') || ext === '.xlsx':
        return new XlsxParser();
      
      case mimeType.includes('application/json') || ext === '.json':
        return new JsonChatParser();
      
      case mimeType.includes('audio/') || ['.mp3', '.wav', '.m4a'].includes(ext):
        return new AudioParser();
      
      case mimeType.includes('video/') || ['.mp4', '.mov'].includes(ext):
        return new VideoParser();
      
      case mimeType.includes('image/') || ['.jpg', '.jpeg', '.png'].includes(ext):
        return new ImageOcrParser();
      
      default:
        throw new Error(`不支援的檔案類型: ${mimeType} (${ext})`);
    }
  }
  
  static getSupportedFormats(): string[] {
    return [
      '.txt', '.md',           // 文字檔案
      '.pdf',                  // PDF 文件
      '.docx',                 // Word 文件
      '.pptx',                 // PowerPoint 簡報
      '.csv', '.xlsx',         // 表格檔案
      '.json',                 // JSON 聊天記錄
      '.mp3', '.wav', '.m4a',  // 音頻檔案
      '.mp4', '.mov',          // 視頻檔案
      '.jpg', '.jpeg', '.png'  // 圖片檔案
    ];
  }
  
  static estimateProcessingTime(files: File[]): number {
    let totalTime = 0;
    
    for (const file of files) {
      const ext = file.name.toLowerCase().split('.').pop() || '';
      const sizeMB = file.size / (1024 * 1024);
      
      // 基於檔案類型和大小估算處理時間（秒）
      switch (ext) {
        case 'txt':
        case 'md':
        case 'csv':
        case 'json':
          totalTime += Math.max(5, sizeMB * 2);
          break;
        case 'pdf':
        case 'docx':
        case 'pptx':
        case 'xlsx':
          totalTime += Math.max(10, sizeMB * 5);
          break;
        case 'jpg':
        case 'jpeg':
        case 'png':
          totalTime += Math.max(15, sizeMB * 8);
          break;
        case 'mp3':
        case 'wav':
        case 'm4a':
          totalTime += Math.max(30, sizeMB * 10);
          break;
        case 'mp4':
        case 'mov':
          totalTime += Math.max(60, sizeMB * 15);
          break;
        default:
          totalTime += 20;
      }
    }
    
    return Math.min(totalTime, 300); // 最大5分鐘
  }
}

// 文字檔案解析器
export class TextParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      const content = file.toString('utf-8');
      
      // 按段落分割
      const paragraphs = content
        .split(/\n\s*\n/)
        .filter(para => para.trim().length > 0)
        .map(para => para.trim());
      
      if (paragraphs.length === 0) {
        return [this.createSegment(content, 'text')];
      }
      
      return paragraphs.map((paragraph: string, index: number) => 
        this.createSegment(
          paragraph.trim(),
          'text',
          { pageNumber: Math.floor(index / 5) + 1 }
        )
      );
    } catch (error: any) {
      throw new Error(`文字檔案解析失敗: ${error?.message || error}`);
    }
  }
}

// PDF 解析器（簡化版）
export class PdfParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      // 暫時返回佔位符，待安裝 pdf-parse 套件後實現
      return [this.createSegment(
        'PDF檔案已上傳，正在開發解析功能中。請先轉換為文字檔案格式。',
        'text',
        { confidence: 0.5 }
      )];
      
    } catch (error: any) {
      throw new Error(`PDF解析失敗: ${error?.message || error}`);
    }
  }
}

// DOCX 解析器（簡化版）
export class DocxParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      // 暫時返回佔位符，待安裝 mammoth 套件後實現
      return [this.createSegment(
        'DOCX檔案已上傳，正在開發解析功能中。請先轉換為文字檔案格式。',
        'text',
        { confidence: 0.5 }
      )];
      
    } catch (error: any) {
      throw new Error(`DOCX解析失敗: ${error?.message || error}`);
    }
  }
}

// PPTX 解析器（簡化版）
export class PptxParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      // 暫時返回佔位符內容
      return [this.createSegment(
        'PPTX檔案解析功能開發中，請使用PDF格式。',
        'text',
        { confidence: 0.1 }
      )];
    } catch (error: any) {
      throw new Error(`PPTX解析失敗: ${error?.message || error}`);
    }
  }
}

// CSV 解析器
export class CsvParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      const content = file.toString('utf-8');
      const lines = content.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        return [this.createSegment(content, 'table')];
      }
      
      const headers = lines[0].split(',').map(h => h.trim());
      const rows = lines.slice(1);
      
      // 檢查是否為聊天記錄格式
      const chatColumns = ['speaker', 'message', 'timestamp', 'time'];
      const isChatLog = headers.some(h => 
        chatColumns.some(col => h.toLowerCase().includes(col))
      );
      
      if (isChatLog) {
        return this.parseChatLog(headers, rows);
      }
      
      // 一般表格處理
      return rows.map((row: string, index: number) => 
        this.createSegment(
          `${headers.join(', ')}\n${row}`,
          'table',
          { pageNumber: Math.floor(index / 10) + 1 }
        )
      );
      
    } catch (error: any) {
      throw new Error(`CSV解析失敗: ${error?.message || error}`);
    }
  }
  
  private parseChatLog(headers: string[], rows: string[]): ContentSegment[] {
    const segments: ContentSegment[] = [];
    
    for (const row of rows) {
      const values = row.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      const rowData: Record<string, string> = {};
      
      headers.forEach((header, index) => {
        rowData[header.toLowerCase()] = values[index] || '';
      });
      
      const speaker = rowData.speaker || rowData.user || rowData.name || '未知';
      const message = rowData.message || rowData.text || rowData.content || '';
      const timestamp = rowData.timestamp || rowData.time || '';
      
      if (message) {
        segments.push(this.createSegment(
          message,
          'dialogue',
          { speaker, timestamp }
        ));
      }
    }
    
    return segments;
  }
}

// JSON 聊天記錄解析器
export class JsonChatParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      const content = file.toString('utf-8');
      const data = JSON.parse(content);
      
      if (Array.isArray(data)) {
        return this.parseJsonArray(data);
      } else if (data.messages && Array.isArray(data.messages)) {
        return this.parseJsonArray(data.messages);
      } else {
        return [this.createSegment(JSON.stringify(data, null, 2), 'text')];
      }
      
    } catch (error: any) {
      throw new Error(`JSON解析失敗: ${error?.message || error}`);
    }
  }
  
  private parseJsonArray(messages: any[]): ContentSegment[] {
    return messages.map(msg => {
      const speaker = msg.speaker || msg.user || msg.from || msg.author || '未知';
      const content = msg.message || msg.text || msg.content || msg.body || '';
      const timestamp = msg.timestamp || msg.time || msg.date || '';
      
      return this.createSegment(
        content,
        'dialogue',
        { speaker, timestamp }
      );
    }).filter(segment => segment.content.trim().length > 0);
  }
}

// XLSX 解析器（簡化版）
export class XlsxParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      // 暫時轉換為CSV格式處理的佔位符
      return [this.createSegment(
        'XLSX檔案解析功能開發中，請轉換為CSV格式。',
        'table',
        { confidence: 0.1 }
      )];
    } catch (error: any) {
      throw new Error(`XLSX解析失敗: ${error?.message || error}`);
    }
  }
}

// 音頻解析器（簡化版）
export class AudioParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      // 暫時返回佔位符
      return [this.createSegment(
        '音頻檔案已上傳，語音轉文字功能開發中。',
        'dialogue',
        { confidence: 0.1 }
      )];
    } catch (error: any) {
      throw new Error(`音頻解析失敗: ${error?.message || error}`);
    }
  }
}

// 視頻解析器（簡化版）
export class VideoParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      return [this.createSegment(
        '視頻檔案已上傳，音軌提取和語音轉文字功能開發中。',
        'dialogue',
        { confidence: 0.1 }
      )];
    } catch (error: any) {
      throw new Error(`視頻解析失敗: ${error?.message || error}`);
    }
  }
}

// 圖片OCR解析器（簡化版）
export class ImageOcrParser extends FileParser {
  async parse(file: Buffer, fileName: string): Promise<ContentSegment[]> {
    try {
      return [this.createSegment(
        '圖片檔案已上傳，OCR文字識別功能開發中。',
        'image_text',
        { confidence: 0.1 }
      )];
    } catch (error: any) {
      throw new Error(`圖片解析失敗: ${error?.message || error}`);
    }
  }
}
