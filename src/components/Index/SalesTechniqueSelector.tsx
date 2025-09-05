import React, { useState } from 'react';
import { ChevronRight, BookOpen, MessageCircle, Target } from "lucide-react";

interface SalesTechniqueMethod {
  id: string;
  name: string;
  description: string;
  icon: string;
  step                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                          question.trim()
                            ? 'bg-black text-white hover:bg-gray-800'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}ring[];
  applications: string[];
}

interface SalesTechniqueSelectorProps {
  onTechniqueSelect: (technique: SalesTechniqueMethod) => void;
  onQuestionSubmit: (question: string, technique: SalesTechniqueMethod) => void;
  onClose: () => void;
}

const salesTechniques: SalesTechniqueMethod[] = [
  {
    id: 'aida',
    name: 'AIDA (Attention, Interest, Desire, Action)',
    description: '注意-興趣-渴望-行動模型，經典的說服式銷售框架',
    icon: 'TARGET',
    steps: [
      '1. Attention - 吸引客戶注意力',
      '2. Interest - 激發客戶興趣',
      '3. Desire - 創造購買渴望',
      '4. Action - 促成購買行動'
    ],
    applications: ['廣告文案', '產品展示', '網路行銷', '零售銷售']
  },
  {
    id: 'fab',
    name: 'FAB (Feature, Advantage, Benefit)',
    description: '特色-優勢-利益分析法，系統性展示產品價值',
    icon: '💎',
    steps: [
      '1. Feature - 產品特色介紹',
      '2. Advantage - 競爭優勢說明',
      '3. Benefit - 客戶利益呈現',
      '4. 價值總結與成交引導'
    ],
    applications: ['技術產品', 'B2B銷售', '高價值商品', '複雜產品說明']
  },
  {
    id: 'spin',
    name: 'SPIN Selling',
    description: '情境-問題-暗示-需求回報式提問銷售法',
    icon: 'SPIN',
    steps: [
      '1. Situation - 了解客戶現況',
      '2. Problem - 發現客戶問題',
      '3. Implication - 暗示問題影響',
      '4. Need-payoff - 確認解決需求'
    ],
    applications: ['顧問式銷售', '大型項目', '企業客戶', '長期合作']
  },
  {
    id: 'challenger',
    name: 'Challenger Sale',
    description: '挑戰者銷售法 - 教育客戶，重塑思維，引導購買',
    icon: '⚡',
    steps: [
      '1. 教育客戶新觀點',
      '2. 客製化價值主張',
      '3. 掌控銷售流程',
      '4. 挑戰客戶現狀思維',
      '5. 建立緊迫感與行動'
    ],
    applications: ['創新產品', '市場教育', '高階決策者', '變革型銷售']
  },
  {
    id: 'consultative',
    name: 'Consultative Selling',
    description: '顧問式銷售 - 深度了解需求，提供專業解決方案',
    icon: '🤝',
    steps: [
      '1. 建立信任關係',
      '2. 深度需求分析',
      '3. 專業診斷評估',
      '4. 客製化解決方案',
      '5. 長期合作關係維護'
    ],
    applications: ['專業服務', '解決方案銷售', '長期客戶', '高信任度產品']
  }
];

export default function SalesTechniqueSelector({ 
  onTechniqueSelect, 
  onQuestionSubmit, 
  onClose 
}: SalesTechniqueSelectorProps) {
  const [selectedTechnique, setSelectedTechnique] = useState<SalesTechniqueMethod | null>(null);
  const [question, setQuestion] = useState('');

  const handleTechniqueClick = (technique: SalesTechniqueMethod) => {
    setSelectedTechnique(technique);
    onTechniqueSelect(technique);
  };

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim() && selectedTechnique) {
      onQuestionSubmit(question, selectedTechnique);
      setQuestion('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[85vh] overflow-hidden">
        {/* 頭部 */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">銷售技巧法則選擇器</h3>
              <p className="text-gray-600 text-sm">選擇適合的銷售技巧，學習專業話術框架</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        <div className="flex h-[calc(85vh-120px)]">
          {/* 左側技巧列表 */}
          <div className="w-1/2 p-6 border-r border-gray-200 overflow-y-auto">
            <h4 className="text-lg font-semibold mb-4 text-gray-800">銷售技巧法則</h4>
            <div className="space-y-3">
              {salesTechniques.map((technique) => (
                <div
                  key={technique.id}
                  onClick={() => handleTechniqueClick(technique)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md ${
                    selectedTechnique?.id === technique.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{technique.icon}</span>
                    <div className="flex-1">
                      <h5 className="font-semibold text-gray-800 mb-1">{technique.name}</h5>
                      <p className="text-sm text-gray-600 mb-2">{technique.description}</p>
                      <div className="flex items-center text-xs text-blue-600">
                        <span>查看詳情</span>
                        <ChevronRight className="h-3 w-3 ml-1" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 右側詳情與互動 */}
          <div className="w-1/2 p-6 overflow-y-auto">
            {selectedTechnique ? (
              <div className="space-y-6">
                {/* 技巧詳情 */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{selectedTechnique.icon}</span>
                    <div>
                      <h4 className="text-xl font-bold text-gray-800">{selectedTechnique.name}</h4>
                      <p className="text-gray-600">{selectedTechnique.description}</p>
                    </div>
                  </div>

                  {/* 步驟流程 */}
                  <div className="mb-6">
                    <h5 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      話術框架步驟
                    </h5>
                    <div className="space-y-2">
                      {selectedTechnique.steps.map((step, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                          <div className="w-6 h-6 bg-black text-white rounded-full flex items-center justify-center text-xs font-bold">
                            {index + 1}
                          </div>
                          <span className="text-sm text-gray-700">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 應用場景 */}
                  <div className="mb-6">
                    <h5 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      適用場景
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {selectedTechnique.applications.map((app, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium"
                        >
                          {app}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 問答區域 */}
                <div className="border-t border-gray-200 pt-6">
                  <h5 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    向 AI 教練提問
                  </h5>
                  <form onSubmit={handleQuestionSubmit} className="space-y-3">
                    <textarea
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder={`例如：「${selectedTechnique.name} 如何應用在保險產品銷售？」或「給我一個手機銷售的範例對話」`}
                      className="w-full p-3 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={!question.trim()}
                        className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                          question.trim()
                            ? 'bg-black text-white hover:bg-gray-800'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        向 AI 教練提問
                      </button>
                      <button
                        type="button"
                        onClick={() => onTechniqueSelect(selectedTechnique)}
                        className="px-4 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
                      >
                        生成話術大綱
                      </button>
                    </div>
                  </form>

                  {/* 快速問題提示 */}
                  <div className="mt-4">
                    <p className="text-xs text-gray-500 mb-2">快速提問範例：</p>
                    <div className="space-y-1">
                      {[
                        `${selectedTechnique.name} 在房地產銷售中如何應用？`,
                        `給我一個使用 ${selectedTechnique.name} 的完整對話範例`,
                        `${selectedTechnique.name} 與其他技巧的差異在哪裡？`
                      ].map((exampleQ, index) => (
                        <button
                          key={index}
                          onClick={() => setQuestion(exampleQ)}
                          className="block w-full text-left text-xs text-blue-600 hover:text-blue-800 py-1"
                        >
                          • {exampleQ}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium mb-2">選擇一個銷售技巧</p>
                  <p className="text-sm">點擊左側的技巧法則來查看詳細內容</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
