/**
 * 文件預覽組件
 * 支持圖片、PDF、文本、音頻等文件的預覽
 */
'use client';

import React, { useState, useEffect } from 'react';
import { UploadedFile } from '../../services/upload-service';

interface FilePreviewProps {
  file: UploadedFile | null;
  isOpen: boolean;
  onClose: () => void;
  onDownload?: (file: UploadedFile) => void;
}

export default function FilePreview({
  file,
  isOpen,
  onClose,
  onDownload
}: FilePreviewProps) {
  const [previewContent, setPreviewContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (file && isOpen) {
      loadPreviewContent(file);
    } else {
      setPreviewContent(null);
      setError(null);
    }
  }, [file, isOpen]);

  const loadPreviewContent = async (file: UploadedFile) => {
    setIsLoading(true);
    setError(null);

    try {
      if (file.type.startsWith('image/')) {
        // 圖片預覽
        const blob = new Blob([file.content], { type: file.type });
        const url = URL.createObjectURL(blob);
        setPreviewContent(url);
      } else if (file.type === 'text/plain' || file.type === 'text/csv') {
        // 文本文件預覽
        const decoder = new TextDecoder('utf-8');
        const text = decoder.decode(file.content);
        setPreviewContent(text);
      } else if (file.type.startsWith('audio/')) {
        // 音頻預覽
        const blob = new Blob([file.content], { type: file.type });
        const url = URL.createObjectURL(blob);
        setPreviewContent(url);
      } else {
        setError('此文件類型不支持預覽');
      }
    } catch (err) {
      setError('預覽加載失敗');
      console.error('Preview loading error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (file) {
      onDownload?.(file);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (!isOpen || !file) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* 背景遮罩 */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-75"
        onClick={onClose}
      />
      
      {/* 預覽容器 */}
      <div className="fixed inset-4 flex flex-col bg-white rounded-lg shadow-xl">
        {/* 頂部工具欄 */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50 rounded-t-lg">
          <div className="flex items-center space-x-3">
            <div className="text-2xl font-bold text-gray-600">
              {file.type.startsWith('image/') && 'IMG'}
              {file.type.includes('pdf') && 'PDF'}
              {file.type.includes('document') && 'DOC'}
              {file.type.includes('spreadsheet') && 'XLS'}
              {file.type.includes('csv') && 'CSV'}
              {file.type.startsWith('audio/') && 'AUD'}
              {file.type === 'text/plain' && 'TXT'}
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900 truncate">
                {file.name}
              </h3>
              <p className="text-sm text-gray-500">
                {formatFileSize(file.size)} • {formatDate(file.uploadedAt)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownload}
              className="px-3 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              下載
            </button>
            <button
              onClick={onClose}
              className="px-3 py-2 bg-white text-black rounded-lg hover:bg-gray-100 transition-colors border border-gray-300"
            >
              ✕ 關閉
            </button>
          </div>
        </div>

        {/* 預覽內容 */}
        <div className="flex-1 overflow-auto p-4">
          {isLoading && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">正在加載預覽...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-6xl mb-4">❌</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">預覽失敗</h3>
                <p className="text-gray-500 mb-4">{error}</p>
                <button
                  onClick={handleDownload}
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  直接下載文件
                </button>
              </div>
            </div>
          )}

          {!isLoading && !error && previewContent && (
            <div className="h-full">
              {/* 圖片預覽 */}
              {file.type.startsWith('image/') && (
                <div className="flex items-center justify-center h-full">
                  <img
                    src={previewContent}
                    alt={file.name}
                    className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                  />
                </div>
              )}

              {/* 文本預覽 */}
              {(file.type === 'text/plain' || file.type === 'text/csv') && (
                <div className="h-full">
                  <pre className="whitespace-pre-wrap text-sm text-gray-800 bg-gray-50 p-4 rounded-lg h-full overflow-auto font-mono">
                    {previewContent}
                  </pre>
                </div>
              )}

              {/* 音頻預覽 */}
              {file.type.startsWith('audio/') && (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="text-8xl mb-6">🎵</div>
                    <h3 className="text-xl font-medium text-gray-900 mb-4">
                      {file.name}
                    </h3>
                    <audio
                      controls
                      src={previewContent}
                      className="mx-auto"
                    >
                      您的瀏覽器不支持音頻播放
                    </audio>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 不支持預覽的文件類型 */}
          {!isLoading && !error && !previewContent && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-6xl mb-4">📁</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {file.name}
                </h3>
                <p className="text-gray-500 mb-4">
                  此文件類型不支持預覽<br />
                  文件大小: {formatFileSize(file.size)}<br />
                  文件類型: {file.type}
                </p>
                <button
                  onClick={handleDownload}
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  下載文件
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 文件信息面板 */}
        <div className="border-t bg-gray-50 p-4 rounded-b-lg">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">文件名:</span>
              <p className="text-gray-600 truncate">{file.name}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">文件大小:</span>
              <p className="text-gray-600">{formatFileSize(file.size)}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">文件類型:</span>
              <p className="text-gray-600">{file.type}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">上傳時間:</span>
              <p className="text-gray-600">{formatDate(file.uploadedAt)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
