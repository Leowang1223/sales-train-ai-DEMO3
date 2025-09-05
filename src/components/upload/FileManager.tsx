/**
 * 文件管理器組件
 * 顯示已上傳的文件、支持預覽、下載、刪除等操作
 */
'use client';

import React, { useState, useEffect } from 'react';
import { UploadedFile } from '../../services/upload-service';

interface FileManagerProps {
  files: UploadedFile[];
  onFileDelete?: (fileId: string) => void;
  onFilePreview?: (file: UploadedFile) => void;
  onFileDownload?: (file: UploadedFile) => void;
  className?: string;
}

export default function FileManager({
  files,
  onFileDelete,
  onFilePreview,
  onFileDownload,
  className = ''
}: FileManagerProps) {
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'type'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchTerm, setSearchTerm] = useState('');

  // 過濾和排序文件
  const filteredAndSortedFiles = React.useMemo(() => {
    let filtered = files.filter(file =>
      file.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'date':
          comparison = a.uploadedAt.getTime() - b.uploadedAt.getTime();
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [files, searchTerm, sortBy, sortOrder]);

  // 格式化文件大小
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 格式化日期
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // 獲取文件類型圖標
  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return 'IMG';
    if (type.includes('pdf')) return 'PDF';
    if (type.includes('document')) return 'DOC';
    if (type.includes('spreadsheet') || type.includes('csv')) return 'CSV';
    if (type.startsWith('audio/')) return 'AUD';
    if (type.startsWith('video/')) return 'VID';
    return 'FILE';
  };

  // 獲取文件類型標籤
  const getFileTypeLabel = (type: string) => {
    if (type.startsWith('image/')) return '圖片';
    if (type.includes('pdf')) return 'PDF';
    if (type.includes('document')) return 'Word';
    if (type.includes('spreadsheet')) return 'Excel';
    if (type.includes('csv')) return 'CSV';
    if (type.startsWith('audio/')) return '音頻';
    if (type.startsWith('video/')) return '視頻';
    return '文件';
  };

  // 選擇文件
  const toggleFileSelection = (fileId: string) => {
    setSelectedFiles(prev =>
      prev.includes(fileId)
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  // 全選/取消全選
  const toggleSelectAll = () => {
    if (selectedFiles.length === filteredAndSortedFiles.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(filteredAndSortedFiles.map(f => f.id));
    }
  };

  // 批量刪除
  const handleBatchDelete = () => {
    if (window.confirm(`確定要刪除選中的 ${selectedFiles.length} 個文件嗎？`)) {
      selectedFiles.forEach(fileId => {
        onFileDelete?.(fileId);
      });
      setSelectedFiles([]);
    }
  };

  // 獲取文件統計
  const getFileStats = () => {
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    const fileTypes = files.reduce((acc, file) => {
      const category = getFileTypeLabel(file.type);
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { totalSize, fileTypes };
  };

  const { totalSize, fileTypes } = getFileStats();

  if (files.length === 0) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <div className="text-gray-400 text-6xl mb-4">📁</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">暫無文件</h3>
        <p className="text-gray-500">上傳一些文件來開始使用分析功能</p>
      </div>
    );
  }

  return (
    <div className={`file-manager ${className}`}>
      {/* 頂部工具欄 */}
      <div className="mb-6">
        {/* 搜索和視圖控制 */}
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="搜索文件..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex gap-2">
            {/* 視圖模式 */}
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 text-sm ${
                  viewMode === 'list' 
                    ? 'bg-black text-white' 
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                }`}
              >
                列表
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 text-sm ${
                  viewMode === 'grid' 
                    ? 'bg-black text-white' 
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                }`}
              >
                網格
              </button>
            </div>

            {/* 排序 */}
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [newSortBy, newSortOrder] = e.target.value.split('-');
                setSortBy(newSortBy as any);
                setSortOrder(newSortOrder as any);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            >
              <option value="date-desc">最新上傳</option>
              <option value="date-asc">最舊上傳</option>
              <option value="name-asc">名稱 A-Z</option>
              <option value="name-desc">名稱 Z-A</option>
              <option value="size-desc">大小 大→小</option>
              <option value="size-asc">大小 小→大</option>
              <option value="type-asc">類型 A-Z</option>
            </select>
          </div>
        </div>

        {/* 批量操作 */}
        {selectedFiles.length > 0 && (
          <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <span className="text-sm text-blue-800">
              已選擇 {selectedFiles.length} 個文件
            </span>
            <button
              onClick={handleBatchDelete}
              className="px-3 py-1 bg-white text-black text-sm rounded hover:bg-gray-100 border border-gray-300 transition-colors"
            >
              批量刪除
            </button>
          </div>
        )}

        {/* 文件統計 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{files.length}</div>
            <div className="text-sm text-gray-600">總文件數</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {formatFileSize(totalSize)}
            </div>
            <div className="text-sm text-gray-600">總大小</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {Object.keys(fileTypes).length}
            </div>
            <div className="text-sm text-gray-600">文件類型</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {filteredAndSortedFiles.length}
            </div>
            <div className="text-sm text-gray-600">顯示文件</div>
          </div>
        </div>
      </div>

      {/* 文件列表/網格 */}
      {viewMode === 'list' ? (
        <div className="space-y-2">
          {/* 表頭 */}
          <div className="flex items-center px-4 py-3 bg-gray-50 border-b font-medium text-sm text-gray-700">
            <div className="w-8">
              <input
                type="checkbox"
                checked={selectedFiles.length === filteredAndSortedFiles.length}
                onChange={toggleSelectAll}
                className="rounded"
              />
            </div>
            <div className="flex-1 min-w-0 px-4">名稱</div>
            <div className="w-20 text-center">類型</div>
            <div className="w-24 text-center">大小</div>
            <div className="w-32 text-center">上傳時間</div>
            <div className="w-24 text-center">操作</div>
          </div>

          {/* 文件行 */}
          {filteredAndSortedFiles.map((file) => (
            <div
              key={file.id}
              className={`flex items-center px-4 py-3 border-b hover:bg-gray-50 transition-colors ${
                selectedFiles.includes(file.id) ? 'bg-blue-50' : ''
              }`}
            >
              <div className="w-8">
                <input
                  type="checkbox"
                  checked={selectedFiles.includes(file.id)}
                  onChange={() => toggleFileSelection(file.id)}
                  className="rounded"
                />
              </div>
              
              <div className="flex-1 min-w-0 px-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getFileIcon(file.type)}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.name}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="w-20 text-center">
                <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                  {getFileTypeLabel(file.type)}
                </span>
              </div>
              
              <div className="w-24 text-center text-sm text-gray-500">
                {formatFileSize(file.size)}
              </div>
              
              <div className="w-32 text-center text-sm text-gray-500">
                {formatDate(file.uploadedAt)}
              </div>
              
              <div className="w-24 text-center">
                <div className="flex justify-center space-x-1">
                  <button
                    onClick={() => onFilePreview?.(file)}
                    className="p-1 text-blue-600 hover:text-blue-800"
                    title="預覽"
                  >
                    👁️
                  </button>
                  <button
                    onClick={() => onFileDownload?.(file)}
                    className="p-1 text-green-600 hover:text-green-800"
                    title="下載"
                  >
                    📥
                  </button>
                  <button
                    onClick={() => onFileDelete?.(file.id)}
                    className="p-1 text-red-600 hover:text-red-800"
                    title="刪除"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {filteredAndSortedFiles.map((file) => (
            <div
              key={file.id}
              className={`relative p-4 border rounded-lg hover:shadow-md transition-shadow ${
                selectedFiles.includes(file.id) ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
              }`}
            >
              <input
                type="checkbox"
                checked={selectedFiles.includes(file.id)}
                onChange={() => toggleFileSelection(file.id)}
                className="absolute top-2 left-2 rounded"
              />
              
              <div className="text-center">
                <div className="text-4xl mb-2">{getFileIcon(file.type)}</div>
                <p className="text-sm font-medium text-gray-900 truncate mb-1">
                  {file.name}
                </p>
                <p className="text-xs text-gray-500 mb-2">
                  {formatFileSize(file.size)}
                </p>
                
                <div className="flex justify-center space-x-1">
                  <button
                    onClick={() => onFilePreview?.(file)}
                    className="p-1 text-blue-600 hover:text-blue-800"
                    title="預覽"
                  >
                    👁️
                  </button>
                  <button
                    onClick={() => onFileDownload?.(file)}
                    className="p-1 text-green-600 hover:text-green-800"
                    title="下載"
                  >
                    📥
                  </button>
                  <button
                    onClick={() => onFileDelete?.(file.id)}
                    className="p-1 text-red-600 hover:text-red-800"
                    title="刪除"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredAndSortedFiles.length === 0 && searchTerm && (
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-4">🔍</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">找不到匹配的文件</h3>
          <p className="text-gray-500">試試其他搜索關鍵詞</p>
        </div>
      )}
    </div>
  );
}
