import React, { useState, useRef, useCallback } from 'react';
import { Bot, Trash2, Upload, File, X, Plus } from "lucide-react";

interface ChatAreaProps {
  isLoading: boolean;
  error: string | null;
  conversationHistory: any[];
  clearHistory: () => void;
  clearError: () => void;
  prompt: string;
  setPrompt: (prompt: string) => void;
  handleGenerateContent: (prompt: string) => void;
  // 新增績效分析相關屬性
  currentView?: string;
  onFileUpload?: (files: File[]) => void;
  analysisType?: string;
  uploadedFiles?: File[];
  onRemoveFile?: (index: number) => void;
  // 新增分析狀態相關屬性
  isAnalyzing?: boolean;
  analysisStatus?: string;
  analysisProgress?: number;
  analysisResult?: any;
}

export default function ChatArea({ 
  isLoading, 
  error, 
  conversationHistory, 
  clearHistory, 
  clearError, 
  prompt, 
  setPrompt, 
  handleGenerateContent,
  currentView,
  onFileUpload,
  analysisType,
  uploadedFiles = [],
  onRemoveFile,
  isAnalyzing = false,
  analysisStatus = 'idle',
  analysisProgress = 0,
  analysisResult
}: ChatAreaProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 檢查是否為績效分析模式且為檔案分析類型
  const isPerformanceFileMode = currentView === 'performance' && analysisType === 'file';

  // 拖拽處理
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (isPerformanceFileMode) {
      setIsDragOver(true);
    }
  }, [isPerformanceFileMode]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (isPerformanceFileMode) {
      setIsDragOver(false);
    }
  }, [isPerformanceFileMode]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (!isPerformanceFileMode || !onFileUpload) return;

    const files = Array.from(e.dataTransfer.files);
    const validFiles = files.filter(file => {
      const validTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'text/csv',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'image/jpeg',
        'image/png',
        'audio/mpeg',
        'audio/wav'
      ];
      return validTypes.includes(file.type) && file.size <= 50 * 1024 * 1024; // 50MB limit
    });

    if (validFiles.length > 0) {
      onFileUpload(validFiles);
    }
  }, [isPerformanceFileMode, onFileUpload]);

  // 檔案選擇處理
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0 && onFileUpload) {
      const fileArray = Array.from(files);
      onFileUpload(fileArray);
    }
  };

  // 移除檔案
  const removeFile = (index: number) => {
    if (onRemoveFile) {
      onRemoveFile(index);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      handleGenerateContent(prompt);
    }
  };

  return (
    <>
      {/* 聊天對話區域 */}
      <div 
        className={`w-full h-[500px] bg-white rounded-2xl border-2 shadow-sm mb-4 flex flex-col transition-all duration-200 relative ${
          isDragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* 拖拽提示覆蓋層 */}
        {isDragOver && isPerformanceFileMode && (
          <div className="absolute inset-0 bg-blue-100 bg-opacity-90 flex items-center justify-center z-10 rounded-2xl">
            <div className="text-center">
              <Upload className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <p className="text-blue-800 font-semibold text-lg">放下檔案開始分析</p>
              <p className="text-blue-600 text-sm">支援 PDF, DOCX, TXT, CSV, XLSX, JPG, PNG, MP3, WAV</p>
            </div>
          </div>
        )}

        {/* 對話標題 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Bot className="h-5 w-5" />
            SLS AI 銷售教練對話
            {isPerformanceFileMode && (
              <span className="text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded">
                📁 檔案分析模式
              </span>
            )}
          </h2>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded text-xs font-medium ${
              isLoading ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
            }`}>
              {isLoading ? '思考中...' : '就緒'}
            </span>
            <button
              onClick={clearHistory}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 已上傳檔案顯示 */}
        {uploadedFiles.length > 0 && (
          <div className="p-3 bg-gray-50 border-b border-gray-200">
            <h4 className="text-sm font-medium text-gray-700 mb-2">已上傳檔案：</h4>
            <div className="flex flex-wrap gap-2">
              {uploadedFiles.map((file, index) => (
                <div key={index} className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg border text-sm">
                  <File className="h-4 w-4 text-blue-600" />
                  <span className="text-gray-700">{file.name}</span>
                  <span className="text-gray-500">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                  <button
                    onClick={() => removeFile(index)}
                    className="text-red-500 hover:text-red-700 ml-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 檔案上傳區域 - 僅在績效分析檔案模式顯示 */}
        {isPerformanceFileMode && uploadedFiles.length === 0 && (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center">
              <Upload className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">拖拽檔案到此處</h3>
              <p className="text-gray-500 mb-4">或者點擊下方按鈕選擇檔案</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                選擇檔案
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx,.txt,.csv,.xlsx,.jpg,.jpeg,.png,.mp3,.wav"
                onChange={handleFileSelect}
                className="hidden"
              />
              <p className="text-xs text-gray-400 mt-3">
                支援格式：PDF, DOCX, TXT, CSV, XLSX, JPG, PNG, MP3, WAV (最大 50MB)
              </p>
            </div>
          </div>
        )}

        {/* 對話內容區域 */}
        {!isPerformanceFileMode || uploadedFiles.length > 0 ? (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {conversationHistory.length === 0 ? (
              <div className="text-center text-gray-500 mt-8">
                <Bot className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>開始您的銷售訓練對話吧！</p>
                <p className="text-sm mt-2">選擇功能後，我會協助您進行專業的銷售技能訓練。</p>
              </div>
            ) : (
              conversationHistory.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Bot className="h-4 w-4 text-blue-600" />
                    </div>
                  )}
                  <div
                    className={`max-w-[75%] p-3 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{message.content}</div>
                    {message.timestamp && (
                      <div className="text-xs opacity-70 mt-1">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </div>
                    )}
                  </div>
                  {message.role === 'user' && (
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 text-sm font-medium">您</span>
                    </div>
                  )}
                </div>
              ))
            )}

            {/* 檔案分析進度顯示 */}
            {isPerformanceFileMode && isAnalyzing && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Bot className="h-6 w-6 text-blue-600" />
                  <div>
                    <h3 className="font-medium text-blue-900">正在分析檔案</h3>
                    <p className="text-sm text-blue-700">
                      {analysisStatus === 'parsing' && '正在解析檔案內容...'}
                      {analysisStatus === 'parsed' && '檔案解析完成，準備進行分析...'}
                      {analysisStatus === 'analyzing' && '正在進行AI分析...'}
                    </p>
                  </div>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${analysisProgress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-blue-600 mt-2 text-right">{analysisProgress}%</p>
              </div>
            )}

            {/* 分析結果顯示 */}
            {isPerformanceFileMode && analysisResult && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Bot className="h-6 w-6 text-green-600" />
                  <div>
                    <h3 className="font-medium text-green-900">分析完成</h3>
                    <p className="text-sm text-green-700">檔案分析結果已準備就緒</p>
                  </div>
                </div>
                
                {/* 基本分析概覽 */}
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">分析概覽</h4>
                    <p className="text-sm text-gray-600">{analysisResult.overview?.summary}</p>
                  </div>
                  
                  {analysisResult.overview?.keyFindings && (
                    <div>
                      <h4 className="font-medium text-gray-800 mb-2">主要發現</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {analysisResult.overview.keyFindings.map((finding: string, index: number) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-green-600 mt-1">•</span>
                            <span>{finding}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {analysisResult.performanceMetrics && (
                    <div>
                      <h4 className="font-medium text-gray-800 mb-2">績效評分</h4>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-white p-2 rounded border">
                          <span className="text-gray-600">整體評分</span>
                          <div className="font-medium text-lg text-blue-600">
                            {analysisResult.performanceMetrics.overallScore}/100
                          </div>
                        </div>
                        <div className="bg-white p-2 rounded border">
                          <span className="text-gray-600">成交機率</span>
                          <div className="font-medium text-lg text-green-600">
                            {analysisResult.performanceMetrics.closingProbability}%
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Bot className="h-4 w-4 text-blue-600" />
                </div>
                <div className="bg-gray-100 p-3 rounded-2xl">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* 錯誤顯示 */}
        {error && (
          <div className="mx-4 mb-2 bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <span className="text-red-400 mr-2">❌</span>
                <span className="text-red-800 text-sm">{error}</span>
              </div>
              <button
                onClick={clearError}
                className="text-red-600 hover:text-red-800"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* 輸入區域 */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200">
          <div className="flex gap-3 items-end">
            {/* 檔案上傳按鈕 - 在所有模式都顯示 */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors flex items-center justify-center text-lg"
              title="上傳檔案"
            >
              +
            </button>
            
            <div className="flex-1">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  isPerformanceFileMode 
                    ? "上傳檔案或輸入您要分析的內容..." 
                    : "輸入您的問題或需求..."
                }
                className="w-full p-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={2}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e as any);
                  }
                }}
              />
            </div>
            <button
              type="submit"
              disabled={!prompt.trim() || isLoading}
              className={`px-4 py-3 rounded-xl font-medium transition-colors ${
                !prompt.trim() || isLoading
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {isLoading ? '發送中...' : '發送'}
            </button>
          </div>
        </form>

        {/* 隱藏的檔案輸入 */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt,.csv,.xlsx,.jpg,.jpeg,.png,.mp3,.wav"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Footer tips */}
      <div className="mt-6 text-center text-xs text-gray-500">
        提示: 按 <kbd className="rounded border border-gray-300 bg-gray-50 px-1">Enter</kbd> 發送訊息
        {isPerformanceFileMode && (
          <>，或拖拽檔案到對話區域進行分析</>
        )}
        。
      </div>
    </>
  );
}
