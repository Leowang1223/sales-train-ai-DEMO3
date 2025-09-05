import React, { useState } from 'react';
import useOpenAI from '@/hooks/useOpenAI-optimized';
import { Industry } from '@/types';
import Header from './Header';
import Sidebar from './Sidebar';
import ChatAreaEnhanced from './ChatAreaEnhanced';

// 銷售技巧列表
const SALES_TECHNIQUES = [
  {
    id: 'aida',
    name: 'AIDA (Attention, Interest, Desire, Action)',
    description: '注意力、興趣、欲望、行動四步驟銷售法'
  },
  {
    id: 'fab',
    name: 'FAB (Feature, Advantage, Benefit)',
    description: '特色、優勢、利益三維度產品介紹法'
  },
  {
    id: 'spin',
    name: 'SPIN Selling (Situation, Problem, Implication, Need-payoff)',
    description: '情況、問題、影響、需求回報四階段提問法'
  },
  {
    id: 'challenger',
    name: 'Challenger Sale',
    description: '挑戰者銷售法 - 教育客戶並挑戰其想法'
  },
  {
    id: 'consultative',
    name: 'Consultative Selling',
    description: '顧問式銷售 - 深度了解客戶需求的解決方案式銷售'
  }
];

// 客戶類型選項
const CUSTOMER_TYPES = [
  { id: 'busy', name: '忙碌型客戶', description: '時間緊迫，需要快速決策' },
  { id: 'cautious', name: '謹慎型客戶', description: '需要詳細資訊，慎重考慮' },
  { id: 'social', name: '社交型客戶', description: '重視關係建立和互動' },
  { id: 'analytical', name: '分析型客戶', description: '注重數據和邏輯分析' },
  { id: 'impulsive', name: '衝動型客戶', description: '容易受情感影響決策' },
  { id: 'resistant', name: '抗拒型客戶', description: '對銷售有戒心和抗拒' }
];

export default function HomePage() {
  const [selectedIndustry, setSelectedIndustry] = useState<Industry>('insurance');
  const [currentView, setCurrentView] = useState<'home' | 'simulation' | 'scripts' | 'analysis' | 'performance'>('home');
  const [prompt, setPrompt] = useState('');
  const [selectedTechnique, setSelectedTechnique] = useState<string | null>(null);
  const [selectedCustomerType, setSelectedCustomerType] = useState<string | null>(null);
  const [showTechniqueSelector, setShowTechniqueSelector] = useState(false);
  const [showCustomerSelector, setShowCustomerSelector] = useState(false);
  const [showPerformancePanel, setShowPerformancePanel] = useState(false);
  const [simulationContext, setSimulationContext] = useState<string>('');
  
  // 效能分析相關狀態
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisType, setAnalysisType] = useState<'script' | 'conversation' | 'file'>('script');
  
  const {
    isLoading,
    error,
    generateContent,
    clearHistory,
    clearError,
    conversationHistory
  } = useOpenAI();

  // 處理文件上傳
  const handleFileUpload = (files: File[]) => {
    const validFiles = files.filter(file => {
      // 支援的文件類型
      const supportedTypes = [
        'text/plain',
        'text/csv', 
        'application/json',
        'application/pdf',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'audio/mpeg',
        'audio/wav',
        'audio/mp3',
        'video/mp4',
        'video/quicktime'
      ];
      
      const maxSize = 50 * 1024 * 1024; // 50MB
      
      return supportedTypes.includes(file.type) && file.size <= maxSize;
    });

    if (validFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...validFiles]);
      
      // 如果當前不在效能分析模式，切換到該模式
      if (currentView !== 'performance') {
        setCurrentView('performance');
      }
      
      // 自動設置分析類型為文件分析
      setAnalysisType('file');
    }
  };

  // 移除檔案
  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleFeatureSelect = (feature: string) => {
    setCurrentView(feature as any);
    // 重置狀態
    setShowTechniqueSelector(false);
    setShowCustomerSelector(false);
    setShowPerformancePanel(false);
    setSelectedTechnique(null);
    setSelectedCustomerType(null);
    setAnalysisResult(null);
    
    if (feature === 'scripts') {
      setShowTechniqueSelector(true);
    } else if (feature === 'simulation') {
      setShowCustomerSelector(true);
    } else if (feature === 'performance') {
      setShowPerformancePanel(true);
    }
  };

  // 教學模式：選擇銷售技巧
  const handleTechniqueSelect = (techniqueId: string) => {
    setSelectedTechnique(techniqueId);
    setShowTechniqueSelector(false);
    
    const technique = SALES_TECHNIQUES.find(t => t.id === techniqueId);
    if (technique) {
      const teachingPrompt = `
你是一個專業的銷售訓練教練 AI。學員選擇了「${technique.name}」銷售技巧。

請提供以下內容：

1. 該銷售技巧的詳細步驟框架 (Step by Step)
2. 每個步驟的核心話術要點和關鍵技巧
3. 在${selectedIndustry === 'insurance' ? '保險業' : selectedIndustry === 'real_estate' ? '房地產業' : selectedIndustry === 'finance' ? '金融業' : selectedIndustry}的具體應用方法
4. 實際對話範例和情境演示
5. 常見錯誤和改進建議

請用專業但易懂的方式說明，並準備回答學員的後續問題。
      `;
      
      generateContent({
        prompt: teachingPrompt,
        industry: selectedIndustry,
        functionType: 'teaching'
      });
    }
  };

  // 模擬模式：選擇客戶類型
  const handleCustomerTypeSelect = (customerType: string) => {
    setSelectedCustomerType(customerType);
    setShowCustomerSelector(false);
    
    const customer = CUSTOMER_TYPES.find(c => c.id === customerType);
    if (customer) {
      const simulationPrompt = `
你現在要扮演一個${customer.name}（${customer.description}）。

場景設定：
- 行業：${selectedIndustry === 'insurance' ? '保險業' : selectedIndustry === 'real_estate' ? '房地產業' : selectedIndustry === 'finance' ? '金融業' : selectedIndustry}
- 客戶類型：${customer.name}
- 學員角色：銷售人員

請完全進入角色，表現出該類型客戶的典型特徵和行為模式。學員會嘗試向你銷售產品，請根據客戶類型做出相應的反應。

模擬開始：學員準備向你介紹產品，請先做一個自然的開場白。
      `;
      
      generateContent({
        prompt: simulationPrompt,
        industry: selectedIndustry,
        functionType: 'simulation'
      });
    }
  };

  // 分析模式：開始分析
  const startAnalysisMode = () => {
    const analysisPrompt = `
你是一個專業的銷售表現分析師。請準備分析學員的銷售表現。

分析維度包括：
1. 溝通技巧評估
2. 需求探索能力
3. 產品展示效果
4. 異議處理技巧
5. 成交技巧運用
6. 整體表現評分

請告訴學員如何開始分析：可以輸入最近的銷售對話內容，或者描述具體的銷售場景，你將提供專業的分析和改進建議。

請用鼓勵和建設性的語氣開始。
    `;
    
    generateContent({
      prompt: analysisPrompt,
      industry: selectedIndustry,
      functionType: 'analysis'
    });
  };
  
  const handleGenerateContent = (promptText: string) => {
    if (!promptText.trim()) {
      return;
    }
    
    let systemPrompt = '';
    
    if (currentView === 'scripts' && selectedTechnique) {
      // 教學模式
      const technique = SALES_TECHNIQUES.find(t => t.id === selectedTechnique);
      systemPrompt = `
你是銷售話術教練，正在教授「${technique?.name}」技巧。
學員在${selectedIndustry === 'insurance' ? '保險業' : selectedIndustry === 'real_estate' ? '房地產業' : selectedIndustry === 'finance' ? '金融業' : selectedIndustry}工作。

請針對學員的問題提供：
1. 具體的話術範例和腳本
2. 實際對話演示和情境模擬
3. 行業相關的應用建議和案例
4. 實用的練習指導和改進建議

保持專業且鼓勵學員持續練習。

學員問題：${promptText}
      `;
    } else if (currentView === 'simulation' && selectedCustomerType) {
      // 模擬模式
      const customer = CUSTOMER_TYPES.find(c => c.id === selectedCustomerType);
      systemPrompt = `
繼續扮演${customer?.name}（${customer?.description}）。
保持角色一致性，根據客戶類型特徵回應學員的銷售話術。

學員說：${promptText}
      `;
    } else if (currentView === 'analysis') {
      // 分析模式
      systemPrompt = `
你是專業的銷售表現分析師。請分析以下內容：

${promptText}

請提供詳細的分析報告，包括：
1. 表現亮點
2. 改進建議
3. 具體的優化方案
4. 實用的練習建議
5. 評分（1-10分）

保持建設性和鼓勵性的語氣。
      `;
    } else {
      systemPrompt = promptText;
    }
    
    generateContent({
      prompt: systemPrompt,
      industry: selectedIndustry,
      functionType: currentView === 'scripts' ? 'teaching' : currentView
    });
    setPrompt('');
  };

  // 渲染主內容區域
  const renderMainContent = () => {
    if (currentView === 'home') {
      return (
        <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
          <div className="text-center max-w-2xl mx-auto p-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              SLS AI 銷售教練
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              專業的銷售訓練平台，提升你的銷售技能
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div 
                onClick={() => handleFeatureSelect('scripts')}
                className="bg-white p-6 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow"
              >
                <div className="text-3xl mb-4 font-bold text-gray-600">LEARN</div>
                <h3 className="text-lg font-semibold mb-2">話術教學</h3>
                <p className="text-gray-600 text-sm">學習專業銷售技巧和話術框架</p>
              </div>
              
              <div 
                onClick={() => handleFeatureSelect('simulation')}
                className="bg-white p-6 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow"
              >
                <div className="text-3xl mb-4 font-bold text-gray-600">SIM</div>
                <h3 className="text-lg font-semibold mb-2">情境模擬</h3>
                <p className="text-gray-600 text-sm">與AI客戶進行真實銷售對話練習</p>
              </div>
              
              <div 
                onClick={() => handleFeatureSelect('analysis')}
                className="bg-white p-6 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow"
              >
                <div className="text-3xl mb-4 font-bold text-gray-600">ANALYSIS</div>
                <h3 className="text-lg font-semibold mb-2">表現分析</h3>
                <p className="text-gray-600 text-sm">分析銷售表現並獲得改進建議</p>
              </div>

              <div 
                onClick={() => handleFeatureSelect('performance')}
                className="bg-white p-6 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow"
              >
                <div className="text-3xl mb-4">📁</div>
                <h3 className="text-lg font-semibold mb-2">檔案分析</h3>
                <p className="text-gray-600 text-sm">上傳檔案進行深度績效分析</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex-1">
        <ChatAreaEnhanced
          isLoading={isLoading}
          error={error}
          conversationHistory={conversationHistory}
          clearHistory={clearHistory}
          clearError={clearError}
          prompt={prompt}
          setPrompt={setPrompt}
          handleGenerateContent={handleGenerateContent}
          currentView={currentView}
          onFileUpload={handleFileUpload}
          analysisType={analysisType}
          uploadedFiles={uploadedFiles}
          onRemoveFile={handleRemoveFile}
        />
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar 
        onFeatureSelect={handleFeatureSelect} 
        currentView={currentView}
        conversationHistory={conversationHistory}
        clearHistory={clearHistory}
      />
      <div className="flex-1 flex flex-col">
        <Header 
          selectedIndustry={selectedIndustry} 
          setSelectedIndustry={setSelectedIndustry} 
        />
        
        {/* 銷售技巧選擇器 - 教學模式 */}
        {showTechniqueSelector && (
          <div className="bg-white border-b border-gray-200 p-4">
            <h3 className="text-lg font-semibold mb-4">選擇銷售技巧進行學習</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SALES_TECHNIQUES.map((technique) => (
                <div
                  key={technique.id}
                  onClick={() => handleTechniqueSelect(technique.id)}
                  className="p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <h4 className="font-medium text-gray-900 mb-2">{technique.name}</h4>
                  <p className="text-sm text-gray-600">{technique.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 客戶類型選擇器 - 模擬模式 */}
        {showCustomerSelector && (
          <div className="bg-white border-b border-gray-200 p-4">
            <h3 className="text-lg font-semibold mb-4">選擇客戶類型進行模擬</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CUSTOMER_TYPES.map((customer) => (
                <div
                  key={customer.id}
                  onClick={() => handleCustomerTypeSelect(customer.id)}
                  className="p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-green-500 hover:bg-green-50 transition-colors"
                >
                  <h4 className="font-medium text-gray-900 mb-2">{customer.name}</h4>
                  <p className="text-sm text-gray-600">{customer.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* 當前模式狀態顯示 */}
        {currentView === 'scripts' && selectedTechnique && !showTechniqueSelector && (
          <div className="bg-blue-50 border-b border-blue-200 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-blue-800">
                  當前教學: {SALES_TECHNIQUES.find(t => t.id === selectedTechnique)?.name}
                </span>
              </div>
              <button
                onClick={() => setShowTechniqueSelector(true)}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                切換技巧
              </button>
            </div>
          </div>
        )}

        {currentView === 'simulation' && selectedCustomerType && !showCustomerSelector && (
          <div className="bg-green-50 border-b border-green-200 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-green-800">
                  客戶類型: {CUSTOMER_TYPES.find(c => c.id === selectedCustomerType)?.name}
                </span>
              </div>
              <button
                onClick={() => setShowCustomerSelector(true)}
                className="text-sm text-green-600 hover:text-green-800"
              >
                切換客戶
              </button>
            </div>
          </div>
        )}

        {currentView === 'analysis' && !isLoading && conversationHistory.length === 0 && (
          <div className="bg-orange-50 border-b border-orange-200 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-orange-800">
                  表現分析模式 - 請輸入要分析的銷售對話或場景
                </span>
              </div>
              <button
                onClick={startAnalysisMode}
                className="text-sm text-orange-600 hover:text-orange-800"
              >
                開始分析
              </button>
            </div>
          </div>
        )}

        {currentView === 'performance' && (
          <div className="bg-purple-50 border-b border-purple-200 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-purple-800">
                  📁 檔案分析模式 - 拖拽檔案到對話區域開始分析
                </span>
              </div>
              <div className="text-sm text-purple-600">
                已上傳檔案: {uploadedFiles.length} 個
              </div>
            </div>
          </div>
        )}
        
        {renderMainContent()}
      </div>
    </div>
  );
}
