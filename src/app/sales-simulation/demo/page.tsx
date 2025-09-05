// 示範頁面 - 展示各種銷售技巧的使用
import React from 'react';
import Link from 'next/link';

export default function SalesSimulationDemoPage() {
  const techniqueExamples = [
    {
      technique: 'AIDA',
      description: '引起注意、激發興趣、建立欲望、促成行動',
      scenario: '製造業經理',
      example: '林經理，您知道嗎？我們最近幫助一家類似規模的製造商在3個月內提升了25%的生產效率...',
      keyPoints: ['吸引注意力', '具體數據', '同行案例'],
    },
    {
      technique: 'SPIN',
      description: '情況問題、問題探詢、暗示探詢、需求確認',
      scenario: '零售業老闆',
      example: '請問您目前是如何管理庫存的？這種方式有沒有遇到什麼困難？如果庫存積壓會對現金流造成什麼影響？',
      keyPoints: ['循序漸進提問', '挖掘深層需求', '量化影響'],
    },
    {
      technique: 'Challenger',
      description: '教育客戶、客製化方案、控制討論',
      scenario: '技術主管',
      example: '大部分公司都認為升級系統很複雜，但根據我們的研究，真正的複雜性來自於沒有正確的實施策略...',
      keyPoints: ['挑戰既有觀念', '提供新洞察', '展現專業'],
    },
    {
      technique: 'FAB',
      description: '功能說明、優勢強調、利益突出',
      scenario: '企業採購',
      example: '我們的系統具有自動化報表功能(Feature)，這意味著比競爭對手節省80%的手工時間(Advantage)，為您節省每年50萬的人力成本(Benefit)。',
      keyPoints: ['清晰的邏輯結構', '量化優勢', '具體利益'],
    },
    {
      technique: 'GPCT',
      description: '目標了解、計畫探詢、挑戰識別、時間確認',
      scenario: '項目經理',
      example: '請問您今年的營運目標是什麼？目前有什麼計畫來達成？過程中預期會遇到哪些挑戰？希望什麼時候開始實施？',
      keyPoints: ['系統性了解', '全面評估', '時間規劃'],
    },
  ];

  const customerProfiles = [
    {
      type: '技術領導者',
      characteristics: '數據驅動、重視技術細節、決策謹慎',
      painPoints: '技術債務、團隊管理、系統架構',
      recommendedTechniques: ['SPIN', 'FAB', 'Challenger'],
    },
    {
      type: '營運管理者',
      characteristics: '效率導向、關注成本、實用主義',
      painPoints: '流程優化、成本控制、效率提升',
      recommendedTechniques: ['AIDA', 'FAB'],
    },
    {
      type: '決策高層',
      characteristics: '戰略思維、時間寶貴、權威決策',
      painPoints: '競爭優勢、投資回報、風險控制',
      recommendedTechniques: ['Challenger', 'AIDA', 'GPCT'],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-6">
        {/* 標題區域 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            銷售技術情境模擬系統
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            結合 RAG 技術的智能銷售訓練平台
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              href="/sales-simulation"
              className="bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors"
            >
              開始模擬訓練
            </Link>
            <button className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors">
              觀看示範影片
            </button>
          </div>
        </div>

        {/* 核心特色 */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">核心特色</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">ROLE</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">智能角色扮演</h3>
              <p className="text-gray-600">
                AI 客戶具備真實的行業背景、決策風格和溝通特徵，提供逼真的模擬體驗
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-green-600">RAG</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">RAG 知識增強</h3>
              <p className="text-gray-600">
                上傳產品文檔，AI 基於真實資料回應，避免幻覺，確保資訊準確性
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">ANALYTICS</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">即時話術分析</h3>
              <p className="text-gray-600">
                實時分析銷售技巧使用效果，提供改進建議和下一步指導
              </p>
            </div>
          </div>
        </div>

        {/* 銷售技巧示範 */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">銷售技巧示範</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {techniqueExamples.map((example, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold text-blue-600">
                    {example.technique}
                  </h3>
                  <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                    {example.scenario}
                  </span>
                </div>
                <p className="text-gray-600 mb-4">{example.description}</p>
                <div className="bg-blue-50 p-4 rounded-md mb-4">
                  <h4 className="font-medium mb-2">示範話術：</h4>
                  <p className="text-gray-700 italic">"{example.example}"</p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">關鍵要點：</h4>
                  <ul className="text-sm text-gray-600">
                    {example.keyPoints.map((point, i) => (
                      <li key={i} className="flex items-center">
                        <span className="text-blue-500 mr-2">•</span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 客戶檔案類型 */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">客戶檔案類型</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {customerProfiles.map((profile, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-semibold mb-3">{profile.type}</h3>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-gray-700">特徵：</h4>
                    <p className="text-sm text-gray-600">{profile.characteristics}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">痛點：</h4>
                    <p className="text-sm text-gray-600">{profile.painPoints}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">推薦技巧：</h4>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {profile.recommendedTechniques.map((technique, i) => (
                        <span
                          key={i}
                          className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
                        >
                          {technique}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 使用流程 */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">使用流程</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">
                1
              </div>
              <h3 className="font-semibold mb-2">上傳產品文檔</h3>
              <p className="text-sm text-gray-600">上傳 PDF、Word 等格式的產品資料</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">
                2
              </div>
              <h3 className="font-semibold mb-2">選擇客戶檔案</h3>
              <p className="text-sm text-gray-600">選擇或自定義客戶背景和特徵</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">
                3
              </div>
              <h3 className="font-semibold mb-2">選擇銷售技巧</h3>
              <p className="text-sm text-gray-600">選擇要練習的銷售技巧方法</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-3 font-bold">
                4
              </div>
              <h3 className="font-semibold mb-2">開始模擬對話</h3>
              <p className="text-sm text-gray-600">與 AI 客戶進行實時對話練習</p>
            </div>
          </div>
        </div>

        {/* 技術優勢 */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg p-8 text-center">
          <h2 className="text-3xl font-bold mb-4">技術優勢</h2>
          <p className="text-xl mb-6">
            結合最新的 AI 技術，提供最真實的銷售訓練體驗
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold mb-2">GPT-4o 驅動</h3>
              <p className="text-blue-100">先進的語言模型確保自然對話</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">向量檢索</h3>
              <p className="text-blue-100">精準的文檔搜索和內容匹配</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">幻覺防護</h3>
              <p className="text-blue-100">確保回應基於真實文檔內容</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
