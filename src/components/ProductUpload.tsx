"use client";
import React, { useState, useRef } from 'react';
import Button from './custom/Button';

interface ProductUploadProps {
  onProductUploaded?: (productData: any) => void;
  className?: string;
}

const ProductUpload: React.FC<ProductUploadProps> = ({
  onProductUploaded,
  className = ""
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // 檢查檔案類型
      const allowedTypes = ['.txt', '.pdf', '.doc', '.docx', '.xlsx', '.xls'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));

      if (!allowedTypes.includes(fileExtension)) {
        setError('請選擇支援的檔案格式：.txt, .pdf, .doc, .docx, .xlsx, .xls');
        return;
      }

      if (file.size > 10 * 1024 * 1024) { // 10MB 限制
        setError('檔案大小不能超過 10MB');
        return;
      }

      setSelectedFile(file);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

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

      const response = await fetch('/api/upload-data', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        throw new Error(`上傳失敗: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        console.log('檔案上傳成功:', data);
        onProductUploaded?.(data);
        setSelectedFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        throw new Error(data.error || '上傳失敗');
      }
    } catch (error) {
      console.error('上傳錯誤:', error);
      setError(error instanceof Error ? error.message : '上傳失敗');
    } finally {
      setUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setError(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={`product-upload ${className}`}>
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          📄 上傳產品資訊檔案
        </label>
        <div className="flex items-center space-x-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.pdf,.doc,.docx,.xlsx,.xls"
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading}
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:bg-gray-400"
          >
            選擇檔案
          </Button>
          {selectedFile && (
            <span className="text-sm text-gray-600">
              {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
            </span>
          )}
        </div>
      </div>

      {selectedFile && (
        <div className="mb-4">
          <div className="flex items-center space-x-2">
            <Button
              onClick={handleUpload}
              disabled={uploading}
              className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:bg-gray-400"
            >
              {uploading ? '上傳中...' : '開始上傳'}
            </Button>
            <Button
              onClick={handleCancel}
              disabled={uploading}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:bg-gray-400"
            >
              取消
            </Button>
          </div>

          {uploading && (
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                上傳進度: {uploadProgress}%
              </p>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="text-xs text-gray-500">
        <p>支援格式: .txt, .pdf, .doc, .docx, .xlsx, .xls</p>
        <p>檔案大小限制: 10MB</p>
      </div>
    </div>
  );
};

export default ProductUpload;
