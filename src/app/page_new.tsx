/**
 * 首頁 - 展示平台所有功能
 */
import Link from 'next/link';

export default function HomePage() {
  const features = [
    {
      title: '銷售情境模擬',
      description: '使用 AI 進行真實的銷售情境模擬訓練，支援六大銷售技巧',
      href: '/sales-simulation',
      highlights: [
        'AIDA 銷售模式', 
        'SPIN 提問技巧',
        'Challenger 挑戰者銷售',
        'FAB 特徵-優勢-利益',
        'GPCT 目標-計畫-挑戰-時間'
      ],
      status: '已完成',
      statusColor: 'text-green-600 bg-green-100'
    },
    {
      title: '智能資料分析',
      description: '上傳各種格式文件，使用 RAG 技術進行智能分析和洞察提取',
      href: '/data-analysis',
      highlights: [
        '支援多種文件格式',
        'PDF、Word、Excel 分析',
        '圖片、音頻處理',
        'AI 問答分析',
        '資料視覺化',
        '來源標註'
      ],
      status: '全新功能',
      statusColor: 'text-blue-600 bg-blue-100'
    },
    {
      title: '🎪 功能示範',
      description: '體驗平台的核心功能和操作流程',
      href: '/sales-simulation/demo',
      highlights: [
        '互動式教程',
        '功能演示',
        '最佳實踐',
        '使用指南'
      ],
      status: '體驗版',
      statusColor: 'text-purple-600 bg-purple-100'
    }
  ];

  const stats = [
    { label: '銷售技巧', value: '6+', icon: 'TARGET' },
    { label: '文件格式', value: '20+', icon: 'FILES' },
    { label: 'AI 模型', value: 'GPT-4o', icon: 'AI' },
    { label: '語言支援', value: '中英雙語', icon: 'LANG' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              <span className="block">AI 銷售訓練平台</span>
              <span className="block text-blue-600 mt-2">智能化銷售提升解決方案</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              結合 AI 對話引擎和 RAG 技術，提供真實的銷售情境模擬、智能資料分析，
              助力銷售團隊提升專業技能和業績表現
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/sales-simulation"
                className="px-8 py-4 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors shadow-lg"
              >
                開始銷售模擬
              </Link>
              <Link
                href="/data-analysis"
                className="px-8 py-4 bg-white text-black rounded-lg font-semibold hover:bg-gray-100 border border-gray-300 transition-colors shadow-lg"
              >
                資料分析中心
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl mb-2">{stat.icon}</div>
                <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              全方位銷售訓練解決方案
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              從情境模擬到資料分析，提供完整的銷售培訓和分析工具
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden"
              >
                <div className="p-8">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-900">
                      {feature.title}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${feature.statusColor}`}>
                      {feature.status}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 mb-6">
                    {feature.description}
                  </p>
                  
                  <div className="space-y-2 mb-6">
                    {feature.highlights.map((highlight, idx) => (
                      <div key={idx} className="flex items-center text-sm text-gray-600">
                        <span className="text-green-500 mr-2">✓</span>
                        {highlight}
                      </div>
                    ))}
                  </div>
                  
                  <Link
                    href={feature.href}
                    className="block w-full text-center px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
                  >
                    立即體驗
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              先進的 AI 技術架構
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              基於最新的人工智能技術，為您提供專業可靠的銷售訓練體驗
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-6xl mb-4 font-bold text-gray-600">AI</div>
              <h3 className="text-lg font-semibold mb-2">OpenAI GPT-4o</h3>
              <p className="text-gray-600 text-sm">
                最先進的語言模型，提供自然流暢的對話體驗
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold mb-2">RAG 檢索增強</h3>
              <p className="text-gray-600 text-sm">
                基於文檔的問答系統，確保回答準確可靠
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-6xl mb-4 font-bold text-gray-600">ROLE</div>
              <h3 className="text-lg font-semibold mb-2">角色扮演引擎</h3>
              <p className="text-gray-600 text-sm">
                智能客戶模擬，提供真實的銷售情境體驗
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-6xl mb-4 font-bold text-gray-600">ANALYTICS</div>
              <h3 className="text-lg font-semibold mb-2">智能分析</h3>
              <p className="text-gray-600 text-sm">
                實時話術分析和改進建議，快速提升銷售技巧
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            準備開始您的 AI 銷售訓練之旅？
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            無論是銷售新手還是資深專家，我們的 AI 平台都能為您提供個性化的訓練體驗
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sales-simulation"
              className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg"
            >
              開始免費體驗
            </Link>
            <Link
              href="/sales-simulation/demo"
              className="px-8 py-4 border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              觀看演示
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
