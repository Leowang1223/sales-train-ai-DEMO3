/**
 * 資料分析主頁面
 * 整合文件上傳、管理、預覽和 RAG 分析功能
 */
'use client';

import React, { useState, useEffect } from 'react';
import UploadArea from '../../components/upload/UploadArea';
import FileManager from '../../components/upload/FileManager';
import FilePreview from '../../components/upload/FilePreview';
import { UploadedFile, UploadResult, uploadService } from '../../services/upload-service';

export default function DataAnalysisPage() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [activeTab, setActiveTab] = useState<'upload' | 'manage' | 'analyze'>('upload');
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisQuery, setAnalysisQuery] = useState('');

  // 載入已存儲的文件
  useEffect(() => {
    loadStoredFiles();
  }, []);

  const loadStoredFiles = () => {
    try {
      const stored = localStorage.getItem('uploadedFiles');
      if (stored) {
        const parsedFiles = JSON.parse(stored).map((file: any) => ({
          ...file,
          uploadedAt: new Date(file.uploadedAt),
          content: new Uint8Array(file.content).buffer
        }));
        setFiles(parsedFiles);
      }
    } catch (error) {
      console.error('載入文件失敗:', error);
    }
  };

  const saveFilesToStorage = (newFiles: UploadedFile[]) => {
    try {
      const serializable = newFiles.map(file => ({
        ...file,
        content: Array.from(new Uint8Array(file.content))
      }));
      localStorage.setItem('uploadedFiles', JSON.stringify(serializable));
    } catch (error) {
      console.error('保存文件失敗:', error);
    }
  };

  // 處理文件上傳完成
  const handleUploadComplete = (results: UploadResult[]) => {
    const successfulFiles = results
      .filter(result => result.success && result.file)
      .map(result => result.file!);
    
    const newFiles = [...files, ...successfulFiles];
    setFiles(newFiles);
    saveFilesToStorage(newFiles);
    
    if (successfulFiles.length > 0) {
      setActiveTab('manage');
    }
  };

  // 處理文件刪除
  const handleFileDelete = (fileId: string) => {
    if (window.confirm('確定要刪除這個文件嗎？')) {
      const newFiles = files.filter(f => f.id !== fileId);
      setFiles(newFiles);
      saveFilesToStorage(newFiles);
    }
  };

  // 處理文件預覽
  const handleFilePreview = (file: UploadedFile) => {
    setPreviewFile(file);
    setIsPreviewOpen(true);
  };

  // 處理文件下載
  const handleFileDownload = (file: UploadedFile) => {
    try {
      const blob = new Blob([file.content], { type: file.type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('下載失敗:', error);
      alert('下載失敗，請重試');
    }
  };

  // 執行 RAG 分析
  const handleAnalyze = async () => {
    if (!analysisQuery.trim()) {
      alert('請輸入分析問題');
      return;
    }

    if (files.length === 0) {
      alert('請先上傳一些文件進行分析');
      return;
    }

    setIsAnalyzing(true);
    
    try {
      // 這裡調用 RAG API 進行分析
      const response = await fetch('/api/rag', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: analysisQuery,
          sessionId: `analysis_${Date.now()}`,
          topK: 5,
          minScore: 0.7
        }),
      });

      if (!response.ok) {
        throw new Error('分析請求失敗');
      }

      const result = await response.json();
      setAnalysisResults(prev => [
        {
          query: analysisQuery,
          results: result.results || [],
          timestamp: new Date(),
          id: Date.now()
        },
        ...prev
      ]);

      setAnalysisQuery('');
      setActiveTab('analyze');
      
    } catch (error) {
      console.error('分析失敗:', error);
      alert('分析失敗，請重試');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 清空分析結果
  const clearAnalysisResults = () => {
    setAnalysisResults([]);
  };

  const getFileStats = () => {
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    const fileTypes = files.reduce((acc, file) => {
      const type = file.type.split('/')[0];
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { totalSize, fileTypes, totalFiles: files.length };
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const { totalSize, fileTypes, totalFiles } = getFileStats();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 頁面標題 */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              資料分析中心
            </h1>
            <p className="mt-2 text-gray-600">
              上傳各種格式的資料文件，使用 AI 進行智能分析和洞察提取
            </p>
          </div>
        </div>
      </div>

      {/* 快速統計 */}
      {totalFiles > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="text-2xl mr-3">📁</div>
                <div>
                  <p className="text-sm text-gray-600">總文件數</p>
                  <p className="text-2xl font-bold text-blue-600">{totalFiles}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="text-2xl mr-3">💾</div>
                <div>
                  <p className="text-sm text-gray-600">總容量</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatFileSize(totalSize)}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="text-2xl mr-3 font-bold text-purple-600">ANALYSIS</div>
                <div>
                  <p className="text-sm text-gray-600">分析次數</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {analysisResults.length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex items-center">
                <div className="text-2xl mr-3">⚡</div>
                <div>
                  <p className="text-sm text-gray-600">就緒狀態</p>
                  <p className="text-lg font-bold text-green-600">
                    {totalFiles > 0 ? '可分析' : '等待上傳'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 主要內容區 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        {/* 標籤頁導航 */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('upload')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'upload'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                📤 文件上傳
              </button>
              <button
                onClick={() => setActiveTab('manage')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'manage'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                📋 文件管理 ({totalFiles})
              </button>
              <button
                onClick={() => setActiveTab('analyze')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'analyze'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                🔍 智能分析 ({analysisResults.length})
              </button>
            </nav>
          </div>

          {/* 標籤頁內容 */}
          <div className="p-6">
            {activeTab === 'upload' && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    上傳您的資料文件
                  </h2>
                  <p className="text-gray-600">
                    支持多種格式：PDF、Word、Excel、CSV、圖片、音頻等
                  </p>
                </div>
                
                <UploadArea
                  onUploadComplete={handleUploadComplete}
                  maxFiles={20}
                  className="max-w-4xl mx-auto"
                />
                
                {/* 快速操作提示 */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-4xl mx-auto">
                  <h4 className="font-medium text-blue-900 mb-2">使用提示</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• 可同時上傳多個文件，支持拖拽操作</li>
                    <li>• 文件將自動進行向量化處理，用於後續 AI 分析</li>
                    <li>• 支持的格式包括：PDF、DOCX、CSV、XLSX、圖片、音頻</li>
                    <li>• 單個文件最大 50MB，建議文件名使用有意義的描述</li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'manage' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    文件管理
                  </h2>
                  <button
                    onClick={() => setActiveTab('upload')}
                    className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    + 上傳更多文件
                  </button>
                </div>
                
                <FileManager
                  files={files}
                  onFileDelete={handleFileDelete}
                  onFilePreview={handleFilePreview}
                  onFileDownload={handleFileDownload}
                />
              </div>
            )}

            {activeTab === 'analyze' && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    AI 智能分析
                  </h2>
                  <p className="text-gray-600">
                    使用自然語言提問，AI 將基於您上傳的文件進行分析和回答
                  </p>
                </div>

                {/* 分析輸入區 */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex space-x-4">
                    <input
                      type="text"
                      value={analysisQuery}
                      onChange={(e) => setAnalysisQuery(e.target.value)}
                      placeholder="請輸入您想分析的問題，例如：「這些數據的主要趨勢是什麼？」"
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                      disabled={isAnalyzing}
                    />
                    <button
                      onClick={handleAnalyze}
                      disabled={isAnalyzing || !analysisQuery.trim() || files.length === 0}
                      className="px-6 py-3 bg-black text-white rounded-lg disabled:bg-gray-400 hover:bg-gray-800 transition-colors"
                    >
                      {isAnalyzing ? '分析中...' : '🔍 分析'}
                    </button>
                  </div>
                  
                  {files.length === 0 && (
                    <p className="text-sm text-orange-600 mt-2">
                      ⚠️ 請先上傳一些文件才能進行分析
                    </p>
                  )}
                </div>

                {/* 分析結果 */}
                {analysisResults.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-gray-900">
                        分析結果歷史
                      </h3>
                      <button
                        onClick={clearAnalysisResults}
                        className="text-sm text-gray-500 hover:text-gray-700"
                      >
                        清空歷史
                      </button>
                    </div>

                    {analysisResults.map((result) => (
                      <div key={result.id} className="bg-white border rounded-lg p-6 shadow-sm">
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">問題：</h4>
                            <span className="text-sm text-gray-500">
                              {new Intl.DateTimeFormat('zh-TW', {
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit'
                              }).format(result.timestamp)}
                            </span>
                          </div>
                          <p className="text-gray-700 bg-gray-50 p-3 rounded">
                            {result.query}
                          </p>
                        </div>

                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">分析結果：</h4>
                          {result.results.length > 0 ? (
                            <div className="space-y-3">
                              {result.results.map((item: any, index: number) => (
                                <div key={index} className="border-l-4 border-blue-500 pl-4">
                                  <p className="text-gray-700 mb-1">{item.content}</p>
                                  <p className="text-xs text-gray-500">
                                    來源: {item.source?.filename || '未知'} 
                                    {item.score && ` • 相關度: ${(item.score * 100).toFixed(1)}%`}
                                  </p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-gray-500 italic">未找到相關內容</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {analysisResults.length === 0 && (
                  <div className="text-center py-8">
                    <div className="text-gray-400 text-6xl mb-4 font-bold">AI</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      開始您的第一次分析
                    </h3>
                    <p className="text-gray-500">
                      在上方輸入問題，AI 將基於您的文件進行智能分析
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 文件預覽彈窗 */}
      <FilePreview
        file={previewFile}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onDownload={handleFileDownload}
      />
    </div>
  );
}
