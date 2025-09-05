/**
 * 文件上傳區域組件
 * 支持拖拽上傳、多文件選擇、進度顯示
 */
'use client';

import React, { useState, useRef, useCallback } from 'react';
import { uploadService, UploadResult } from '../../services/upload-service';

interface FileWithPreview {
  file: File;
  id: string;
  preview?: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

interface UploadAreaProps {
  onUploadComplete?: (results: UploadResult[]) => void;
  onUploadProgress?: (fileId: string, progress: number) => void;
  maxFiles?: number;
  className?: string;
}

export default function UploadArea({
  onUploadComplete,
  onUploadProgress,
  maxFiles = 10,
  className = ''
}: UploadAreaProps) {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 處理文件選擇
  const handleFiles = useCallback(async (selectedFiles: FileList) => {
    const fileArray = Array.from(selectedFiles);
    
    // 檢查文件數量限制
    if (files.length + fileArray.length > maxFiles) {
      alert(`最多只能上傳 ${maxFiles} 個文件`);
      return;
    }

    // 創建預覽對象
    const newFiles: FileWithPreview[] = await Promise.all(
      fileArray.map(async (file) => {
        const id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        let preview: string | undefined;

        // 為圖片生成預覽
        if (file.type.startsWith('image/')) {
          preview = await createImagePreview(file);
        }

        return {
          file,
          id,
          preview,
          progress: 0,
          status: 'pending' as const
        };
      })
    );

    setFiles(prev => [...prev, ...newFiles]);
  }, [files.length, maxFiles]);

  // 創建圖片預覽
  const createImagePreview = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  };

  // 開始上傳
  const startUpload = async () => {
    if (files.length === 0) return;

    setIsUploading(true);
    const results: UploadResult[] = [];

    for (const fileWithPreview of files) {
      if (fileWithPreview.status !== 'pending') continue;

      // 更新狀態為上傳中
      setFiles(prev => prev.map(f => 
        f.id === fileWithPreview.id 
          ? { ...f, status: 'uploading', progress: 0 }
          : f
      ));

      try {
        // 模擬上傳進度
        for (let progress = 0; progress <= 100; progress += 10) {
          setFiles(prev => prev.map(f => 
            f.id === fileWithPreview.id 
              ? { ...f, progress }
              : f
          ));
          onUploadProgress?.(fileWithPreview.id, progress);
          await new Promise(resolve => setTimeout(resolve, 100));
        }

        // 實際上傳
        const result = await uploadService.uploadFile(fileWithPreview.file);
        results.push(result);

        // 更新狀態
        setFiles(prev => prev.map(f => 
          f.id === fileWithPreview.id 
            ? { 
                ...f, 
                status: result.success ? 'success' : 'error',
                error: result.error,
                progress: 100
              }
            : f
        ));

      } catch (error) {
        results.push({
          success: false,
          error: error instanceof Error ? error.message : '上傳失敗'
        });

        setFiles(prev => prev.map(f => 
          f.id === fileWithPreview.id 
            ? { 
                ...f, 
                status: 'error',
                error: '上傳失敗',
                progress: 0
              }
            : f
        ));
      }
    }

    setIsUploading(false);
    onUploadComplete?.(results);
  };

  // 移除文件
  const removeFile = (fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  // 清空所有文件
  const clearAll = () => {
    setFiles([]);
  };

  // 拖拽處理
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      handleFiles(droppedFiles);
    }
  };

  // 文件選擇
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles) {
      handleFiles(selectedFiles);
    }
  };

  // 獲取文件類型圖標
  const getFileIcon = (file: File) => {
    if (file.type.includes('pdf')) return 'PDF';
    if (file.type.includes('document')) return 'DOC';
    if (file.type.includes('spreadsheet') || file.type.includes('csv')) return 'CSV';
    if (file.type.startsWith('audio/')) return 'AUDIO';
    return 'FILE';
  };

  // 格式化文件大小
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`upload-area ${className}`}>
      {/* 拖拽上傳區域 */}
      <div
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${isDragOver 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
          }
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="mb-4">
          <svg 
            className="mx-auto h-12 w-12 text-gray-400" 
            stroke="currentColor" 
            fill="none" 
            viewBox="0 0 48 48"
          >
            <path 
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" 
              strokeWidth={2} 
              strokeLinecap="round" 
              strokeLinejoin="round" 
            />
          </svg>
        </div>
        
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          拖拽文件到此處上傳
        </h3>
        
        <p className="text-sm text-gray-500 mb-4">
          或者 
          <button
            type="button"
            className="text-blue-600 hover:text-blue-500 font-medium"
            onClick={() => fileInputRef.current?.click()}
          >
            點擊選擇文件
          </button>
        </p>
        
        <div className="text-xs text-gray-400">
          {uploadService.getSupportedTypesDescription()}
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          accept=".pdf,.docx,.csv,.xlsx,.jpg,.jpeg,.png,.webp,.gif,.mp3,.wav,.ogg,.m4a"
          onChange={handleFileSelect}
        />
      </div>

      {/* 文件列表 */}
      {files.length > 0 && (
        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-lg font-medium">
              已選擇文件 ({files.length}/{maxFiles})
            </h4>
            <div className="space-x-2">
              <button
                onClick={startUpload}
                disabled={isUploading || files.every(f => f.status !== 'pending')}
                className="px-4 py-2 bg-black text-white rounded-lg disabled:bg-gray-400 hover:bg-gray-800 transition-colors"
              >
                {isUploading ? '上傳中...' : '開始上傳'}
              </button>
              <button
                onClick={clearAll}
                disabled={isUploading}
                className="px-4 py-2 bg-white text-black rounded-lg disabled:bg-gray-400 hover:bg-gray-100 border border-gray-300 transition-colors"
              >
                清空全部
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {files.map((fileWithPreview) => (
              <div
                key={fileWithPreview.id}
                className="flex items-center space-x-4 p-4 border rounded-lg bg-gray-50"
              >
                {/* 文件圖標/預覽 */}
                <div className="flex-shrink-0">
                  {fileWithPreview.preview ? (
                    <img
                      src={fileWithPreview.preview}
                      alt="預覽"
                      className="w-12 h-12 object-cover rounded"
                    />
                  ) : (
                    <div className="w-12 h-12 flex items-center justify-center text-2xl">
                      {getFileIcon(fileWithPreview.file)}
                    </div>
                  )}
                </div>

                {/* 文件信息 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {fileWithPreview.file.name}
                    </p>
                    <button
                      onClick={() => removeFile(fileWithPreview.id)}
                      disabled={isUploading}
                      className="text-black hover:text-gray-700 disabled:text-gray-400"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <p className="text-xs text-gray-500">
                    {formatFileSize(fileWithPreview.file.size)} • {fileWithPreview.file.type}
                  </p>

                  {/* 進度條 */}
                  {fileWithPreview.status === 'uploading' && (
                    <div className="mt-2">
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${fileWithPreview.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {fileWithPreview.progress}%
                      </p>
                    </div>
                  )}

                  {/* 狀態指示 */}
                  <div className="mt-1">
                    {fileWithPreview.status === 'pending' && (
                      <span className="text-xs text-gray-500">⏳ 等待上傳</span>
                    )}
                    {fileWithPreview.status === 'success' && (
                      <span className="text-xs text-green-600">✅ 上傳成功</span>
                    )}
                    {fileWithPreview.status === 'error' && (
                      <span className="text-xs text-red-600">
                        ❌ {fileWithPreview.error || '上傳失敗'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
