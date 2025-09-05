// 檔案上傳模組 - 支援多種檔案格式
export interface UploadConfig {
  maxFileSize: number; // MB
  allowedTypes: string[];
  uploadPath: string;
}

export interface UploadResult {
  success: boolean;
  filePath?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  error?: string;
}

export const SUPPORTED_FILE_TYPES = {
  // 文件類型
  PDF: 'application/pdf',
  DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  TXT: 'text/plain',
  
  // 表格類型
  CSV: 'text/csv',
  XLSX: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  
  // 圖片類型
  JPG: 'image/jpeg',
  PNG: 'image/png',
  
  // 音訊類型
  MP3: 'audio/mpeg',
  WAV: 'audio/wav'
};

export const DEFAULT_CONFIG: UploadConfig = {
  maxFileSize: 50, // 50MB
  allowedTypes: Object.values(SUPPORTED_FILE_TYPES),
  uploadPath: '/tmp/uploads'
};

// 檔案類型檢測
export function getFileCategory(mimeType: string): 'document' | 'spreadsheet' | 'image' | 'audio' | 'unknown' {
  if (mimeType === SUPPORTED_FILE_TYPES.PDF || 
      mimeType === SUPPORTED_FILE_TYPES.DOCX || 
      mimeType === SUPPORTED_FILE_TYPES.TXT) {
    return 'document';
  }
  
  if (mimeType === SUPPORTED_FILE_TYPES.CSV || 
      mimeType === SUPPORTED_FILE_TYPES.XLSX) {
    return 'spreadsheet';
  }
  
  if (mimeType === SUPPORTED_FILE_TYPES.JPG || 
      mimeType === SUPPORTED_FILE_TYPES.PNG) {
    return 'image';
  }
  
  if (mimeType === SUPPORTED_FILE_TYPES.MP3 || 
      mimeType === SUPPORTED_FILE_TYPES.WAV) {
    return 'audio';
  }
  
  return 'unknown';
}

// 檔案驗證
export function validateFile(file: File, config: UploadConfig = DEFAULT_CONFIG): { valid: boolean; error?: string } {
  // 檢查檔案大小
  const fileSizeMB = file.size / (1024 * 1024);
  if (fileSizeMB > config.maxFileSize) {
    return {
      valid: false,
      error: `檔案大小超過限制 (${config.maxFileSize}MB)`
    };
  }
  
  // 檢查檔案類型
  if (!config.allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `不支援的檔案類型: ${file.type}`
    };
  }
  
  return { valid: true };
}

// 生成安全的檔案名稱
export function generateSafeFileName(originalName: string): string {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const extension = originalName.split('.').pop();
  return `${timestamp}_${randomString}.${extension}`;
}

// 瀏覽器端檔案上傳處理
export async function uploadFileToServer(file: File): Promise<UploadResult> {
  try {
    // 驗證檔案
    const validation = validateFile(file);
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error
      };
    }
    
    // 準備 FormData
    const formData = new FormData();
    formData.append('file', file);
    formData.append('originalName', file.name);
    formData.append('fileType', file.type);
    
    // 發送到服務器
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      return {
        success: false,
        error: result.error || '上傳失敗'
      };
    }
    
    return {
      success: true,
      filePath: result.filePath,
      fileName: result.fileName,
      fileType: file.type,
      fileSize: file.size
    };
    
  } catch (error) {
    console.error('檔案上傳錯誤:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '上傳過程中發生錯誤'
    };
  }
}

// 批量檔案上傳
export async function uploadMultipleFiles(files: FileList): Promise<UploadResult[]> {
  const results: UploadResult[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const result = await uploadFileToServer(file);
    results.push(result);
  }

  return results;
}

// 導出服務實例
export const uploadService = {
  uploadFile: uploadFileToServer,
  uploadMultipleFiles,
  validateFile,
  generateSafeFileName,
  getFileCategory
};