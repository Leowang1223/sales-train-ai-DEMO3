'use client';

import React, { useState } from 'react';
import RealtimeSalesGenerator from './RealtimeSalesGenerator';
import ProductUpload from './ProductUpload';

const RealtimeSalesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'upload' | 'simulation'>('upload');
  const [uploadedProducts, setUploadedProducts] = useState<any[]>([]);

  const handleUploadSuccess = (products: any[]) => {
    setUploadedProducts(products);
    setActiveTab('simulation');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* 頁面標題 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">即時銷售話術生成系統</h1>
          <p className="mt-2 text-gray-600">
            上傳商品資料，AI自動分析並生成專業銷售話術，支援即時對話模擬
          </p>
        </div>

        {/* 功能說明 */}
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">功能特色</h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>支援多格式檔案上傳（PDF、Excel、Word、圖片等）</li>
                  <li>AI自動分析商品特點並提取關鍵資訊</li>
                  <li>向量資料庫儲存，實現智慧檢索</li>
                  <li>即時銷售對話模擬，AI扮演專業業務員</li>
                  <li>智慧建議回覆，提升銷售效率</li>
                  <li>語音輸入輸出，增加臨場感</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* 標籤頁 */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('upload')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'upload'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                📁 商品上傳
              </button>
              <button
                onClick={() => setActiveTab('simulation')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'simulation'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                disabled={uploadedProducts.length === 0}
              >
                銷售模擬
                {uploadedProducts.length > 0 && (
                  <span className="ml-2 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                    {uploadedProducts.length}
                  </span>
                )}
              </button>
            </nav>
          </div>
        </div>

        {/* 內容區域 */}
        <div className="bg-white rounded-lg shadow">
          {activeTab === 'upload' ? (
            <div className="p-6">
              <ProductUpload onUploadSuccess={handleUploadSuccess} />
            </div>
          ) : (
            <div className="h-[600px]">
              <RealtimeSalesGenerator />
            </div>
          )}
        </div>

        {/* 使用說明 */}
        <div className="mt-8 bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">使用說明</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">📤 商品上傳</h4>
              <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                <li>選擇商品分類</li>
                <li>上傳商品資料檔案</li>
                <li>等待AI分析完成</li>
                <li>查看分析結果</li>
              </ol>
            </div>
            <div>
              <h4 className="font-medium text-gray-800 mb-2">銷售模擬</h4>
              <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                <li>選擇已上傳的商品</li>
                <li>開始與AI業務員對話</li>
                <li>查看智慧建議回覆</li>
                <li>使用語音功能提升體驗</li>
                <li>標記對話結果</li>
              </ol>
            </div>
          </div>
        </div>

        {/* 技術資訊 */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>技術架構：Next.js + OpenAI GPT-4 + Pinecone向量資料庫</p>
          <p>支援格式：PDF、Excel、Word、JSON、圖片檔案</p>
        </div>
      </div>
    </div>
  );
};

export default RealtimeSalesPage;
