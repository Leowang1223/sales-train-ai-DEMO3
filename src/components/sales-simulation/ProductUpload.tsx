'use client';

import React, { useState, useRef } from 'react';

interface ProductUploadProps {
  onUploadSuccess?: (products: any[]) => void;
}

const ProductUpload: React.FC<ProductUploadProps> = ({ onUploadSuccess }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  const [category, setCategory] = useState('general');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const supportedFormats = [
    '.pdf', '.xlsx', '.xls', '.docx', '.doc', '.json',
    '.jpg', '.jpeg', '.png'
  ];

  const categories = [
    { value: 'general', label: '一般商品' },
    { value: 'electronics', label: '電子產品' },
    { value: 'clothing', label: '服飾' },
    { value: 'food', label: '食品' },
    { value: 'healthcare', label: '保健' },
    { value: 'automotive', label: '汽車' },
    { value: 'real-estate', label: '房地產' },
    { value: 'finance', label: '金融服務' }
  ];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    const maxSize = 50 * 1024 * 1024; // 50MB

    // 檢查檔案大小
    const oversizedFiles = selectedFiles.filter(file => file.size > maxSize);
    if (oversizedFiles.length > 0) {
      setError(`以下檔案超過50MB限制: ${oversizedFiles.map(f => f.name).join(', ')}`);
      return;
    }

    // 檢查檔案格式
    const invalidFiles = selectedFiles.filter(file => {
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      return !supportedFormats.includes(ext);
    });

    if (invalidFiles.length > 0) {
      setError(`不支援的檔案格式: ${invalidFiles.map(f => f.name).join(', ')}`);
      return;
    }

    setFiles(selectedFiles);
    setError('');
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setError('請選擇要上傳的檔案');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setError('');

    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('files', file);
      });
      formData.append('category', category);

      // 模擬上傳進度
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await fetch('/api/product-upload', {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '上傳失敗');
      }

      setResults(data.products || []);
      setFiles([]);

      if (onUploadSuccess) {
        onUploadSuccess(data.products || []);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : '上傳過程中發生錯誤');
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">商品資料上傳</h3>

      {/* 分類選擇 */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          商品分類
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
        >
          {categories.map(cat => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* 檔案上傳區域 */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          選擇檔案
        </label>
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="text-gray-500">
            <svg className="mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-lg">點擊選擇檔案或拖拽到此處</p>
            <p className="text-sm mt-1">
              支援格式: {supportedFormats.join(', ')}
            </p>
            <p className="text-sm text-gray-400">最大檔案大小: 50MB</p>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={supportedFormats.join(',')}
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* 檔案列表 */}
      {files.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">已選擇的檔案:</h4>
          <div className="space-y-2">
            {files.map((file, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="text-sm text-gray-700">{file.name}</span>
                  <span className="text-xs text-gray-500 ml-2">({formatFileSize(file.size)})</span>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 錯誤訊息 */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* 上傳按鈕 */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleUpload}
          disabled={files.length === 0 || isUploading}
          className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? '上傳中...' : '開始上傳'}
        </button>

        {isUploading && (
          <div className="flex-1">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">{uploadProgress}%</p>
          </div>
        )}
      </div>

      {/* 上傳結果 */}
      {results.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-medium text-gray-700 mb-2">上傳結果:</h4>
          <div className="space-y-3">
            {results.map((product, index) => (
              <div key={index} className="border rounded-lg p-4">
                <h5 className="font-medium text-gray-800">{product.name}</h5>
                <p className="text-sm text-gray-600 mt-1">{product.description}</p>
                {product.features && product.features.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500">功能特色:</p>
                    <ul className="text-sm text-gray-700 list-disc list-inside">
                      {product.features.map((feature: string, i: number) => (
                        <li key={i}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {product.benefits && product.benefits.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500">賣點:</p>
                    <ul className="text-sm text-gray-700 list-disc list-inside">
                      {product.benefits.map((benefit: string, i: number) => (
                        <li key={i}>{benefit}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductUpload;
