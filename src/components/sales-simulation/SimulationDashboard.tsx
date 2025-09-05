// 銷售模擬控制台 - 主要界面組件
'use client';

import React, { useState, useEffect } from 'react';
import { useSalesSimulation, useCustomerProfiles } from '@/hooks/useSalesSimulation';
import { useRAG } from '@/hooks/useRAG';
import { SalesTechnique } from '@/types/sales-technique';
import { CustomerProfile } from '@/types/dialogue';
import { CustomerRolePresets } from '@/config/sales-sim';

// 簡化的 UI 組件
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' }> = 
  ({ children, variant = 'primary', className = '', ...props }) => (
    <button
      className={`px-4 py-2 rounded-md font-medium transition-colors ${
        variant === 'primary' 
          ? 'bg-black text-white hover:bg-gray-800' 
          : 'bg-white text-black hover:bg-gray-100 border border-gray-300'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
    {children}
  </div>
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className = '', ...props }) => (
  <input
    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
    {...props}
  />
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ children, className = '', ...props }) => (
  <select
    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black ${className}`}
    {...props}
  >
    {children}
  </select>
);

const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className = '', ...props }) => (
  <textarea
    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-black ${className}`}
    {...props}
  />
);

export default function SalesSimulationDashboard() {
  const simulation = useSalesSimulation();
  const { profiles, createProfile } = useCustomerProfiles();
  const rag = useRAG();
  
  const [selectedTechnique, setSelectedTechnique] = useState<SalesTechnique>('AIDA');
  const [currentMessage, setCurrentMessage] = useState('');
  const [showCustomerSetup, setShowCustomerSetup] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');

  // 預設客戶檔案
  useEffect(() => {
    const setupDefaultProfiles = async () => {
      for (const [key, preset] of Object.entries(CustomerRolePresets)) {
        await createProfile({
          name: `${preset.role} (${preset.industry})`,
          industry: preset.industry,
          role: preset.role,
          painPoints: [...preset.painPoints],
          budget: preset.budget as any,
          decisionMakingStyle: preset.decisionStyle as any,
          communicationStyle: preset.communicationStyle as any,
          objections: [...preset.objections],
        });
      }
    };

    if (profiles.length === 0) {
      setupDefaultProfiles();
    }
  }, [profiles.length, createProfile]);

  const handleStartSimulation = async () => {
    const customer = profiles.find(p => p.id === selectedCustomer);
    if (customer) {
      await simulation.startSimulation(customer);
      setShowCustomerSetup(false);
    }
  };

  const handleSendMessage = async () => {
    if (currentMessage.trim() && simulation.canSendMessage) {
      await simulation.sendMessage(currentMessage.trim(), selectedTechnique);
      setCurrentMessage('');
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      await rag.uploadDocuments(files);
    }
  };

  const techniques: { value: SalesTechnique; label: string; description: string }[] = [
    { value: 'AIDA', label: 'AIDA', description: '注意、興趣、欲望、行動' },
    { value: 'SPIN', label: 'SPIN', description: '情況、問題、暗示、需求確認問題' },
    { value: 'Challenger', label: 'Challenger', description: '教育、客製化、控制討論' },
    { value: 'FAB', label: 'FAB', description: '功能、優勢、利益說明' },
    { value: 'GPCT', label: 'GPCT', description: '目標、計畫、挑戰、時間線' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">銷售技術情境模擬系統</h1>
        
        {/* 控制面板 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* 話術選擇器 */}
          <Card>
            <h2 className="text-xl font-semibold mb-4">銷售技巧選擇</h2>
            <div className="space-y-3">
              {techniques.map((technique) => (
                <label key={technique.value} className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="technique"
                    value={technique.value}
                    checked={selectedTechnique === technique.value}
                    onChange={(e) => setSelectedTechnique(e.target.value as SalesTechnique)}
                    className="mt-1"
                  />
                  <div>
                    <div className="font-medium">{technique.label}</div>
                    <div className="text-sm text-gray-600">{technique.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </Card>

          {/* 客戶檔案 */}
          <Card>
            <h2 className="text-xl font-semibold mb-4">客戶檔案</h2>
            {simulation.currentCustomer ? (
              <div className="space-y-2">
                <div><strong>姓名:</strong> {simulation.currentCustomer.name}</div>
                <div><strong>行業:</strong> {simulation.currentCustomer.industry}</div>
                <div><strong>職位:</strong> {simulation.currentCustomer.role}</div>
                <div><strong>決策風格:</strong> {simulation.currentCustomer.decisionMakingStyle}</div>
                <div><strong>溝通風格:</strong> {simulation.currentCustomer.communicationStyle}</div>
                <div><strong>預算:</strong> {simulation.currentCustomer.budget}</div>
                <Button
                  variant="secondary"
                  onClick={() => simulation.endSimulation()}
                  className="mt-3"
                >
                  結束模擬
                </Button>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 mb-4">選擇客戶檔案開始模擬</p>
                <Select
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                  className="mb-3"
                >
                  <option value="">選擇客戶...</option>
                  {profiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.name}
                    </option>
                  ))}
                </Select>
                <Button
                  onClick={handleStartSimulation}
                  disabled={!selectedCustomer}
                  className="w-full"
                >
                  開始模擬
                </Button>
              </div>
            )}
          </Card>

          {/* 模擬統計 */}
          <Card>
            <h2 className="text-xl font-semibold mb-4">模擬統計</h2>
            <div className="space-y-2">
              <div><strong>對話輪次:</strong> {simulation.currentTurn}</div>
              <div><strong>平均效果:</strong> {(simulation.stats.averageEffectiveness * 100).toFixed(1)}%</div>
              <div><strong>使用技巧:</strong> {simulation.stats.techniquesUsed.join(', ') || '無'}</div>
              {simulation.lastResponse && (
                <div className="mt-4 p-3 bg-blue-50 rounded-md">
                  <div className="text-sm font-medium text-blue-900">話術效果</div>
                  <div className="text-blue-700">
                    {(simulation.lastResponse.techniqueNode.effectiveness * 100).toFixed(1)}%
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* 對話界面 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 對話區域 */}
          <Card className="lg:col-span-1">
            <h2 className="text-xl font-semibold mb-4">對話模擬</h2>
            
            {/* 對話歷史 */}
            <div className="h-96 overflow-y-auto bg-gray-50 rounded-md p-4 mb-4">
              {simulation.conversationHistory.length === 0 ? (
                <p className="text-gray-500 text-center">開始模擬後對話將顯示在這裡</p>
              ) : (
                simulation.conversationHistory.map((turn) => (
                  <div
                    key={turn.id}
                    className={`mb-3 p-3 rounded-md ${
                      turn.type === 'user' 
                        ? 'bg-blue-100 ml-8' 
                        : 'bg-white mr-8 border'
                    }`}
                  >
                    <div className="font-medium text-sm mb-1">
                      {turn.type === 'user' ? '銷售員' : '客戶'}
                      {turn.techniqueUsed && (
                        <span className="ml-2 text-xs bg-blue-200 px-2 py-1 rounded">
                          {turn.techniqueUsed}
                        </span>
                      )}
                    </div>
                    <div>{turn.message}</div>
                    {turn.ragSources && turn.ragSources.length > 0 && (
                      <div className="text-xs text-gray-500 mt-1">
                        來源: {turn.ragSources.join(', ')}
                      </div>
                    )}
                  </div>
                ))
              )}
              
              {simulation.isLoading && (
                <div className="text-center text-gray-500">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <div className="mt-2">客戶正在思考...</div>
                </div>
              )}
            </div>

            {/* 輸入區域 */}
            <div className="space-y-3">
              <TextArea
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                placeholder="輸入您的銷售話術..."
                rows={3}
                disabled={!simulation.canSendMessage}
              />
              <div className="flex space-x-2">
                <Button
                  onClick={handleSendMessage}
                  disabled={!simulation.canSendMessage || !currentMessage.trim()}
                  className="flex-1"
                >
                  發送訊息
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => simulation.resetSimulation()}
                >
                  重置
                </Button>
              </div>
            </div>

            {simulation.error && (
              <div className="mt-3 p-3 bg-red-100 border border-red-300 rounded-md text-red-700">
                {simulation.error}
              </div>
            )}
          </Card>

          {/* RAG 和分析面板 */}
          <Card>
            <h2 className="text-xl font-semibold mb-4">知識庫與分析</h2>
            
            {/* 文檔上傳 */}
            <div className="mb-6">
              <h3 className="font-medium mb-2">產品文檔上傳</h3>
              <input
                type="file"
                multiple
                accept=".pdf,.docx,.txt,.csv,.xlsx"
                onChange={handleFileUpload}
                disabled={!rag.canUpload}
                className="w-full"
              />
              <div className="text-sm text-gray-600 mt-1">
                已上傳: {rag.documents.length} 個文檔
              </div>
            </div>

            {/* RAG 搜索結果 */}
            {rag.hasResults && (
              <div className="mb-6">
                <h3 className="font-medium mb-2">相關文檔片段</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {rag.searchResults.slice(0, 3).map((result, index) => (
                    <div key={result.id} className="p-2 bg-gray-50 rounded text-sm">
                      <div className="font-medium">{result.source.filename}</div>
                      <div className="text-gray-600">{result.content.substring(0, 100)}...</div>
                      <div className="text-xs text-blue-600">信心度: {(result.score * 100).toFixed(1)}%</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 話術分析 */}
            {simulation.lastResponse && (
              <div className="mb-6">
                <h3 className="font-medium mb-2">話術分析</h3>
                <div className="bg-gray-50 p-3 rounded text-sm">
                  <div className="mb-2">
                    <strong>技巧:</strong> {simulation.lastResponse.techniqueNode.technique}
                  </div>
                  <div className="mb-2">
                    <strong>效果:</strong> {(simulation.lastResponse.techniqueNode.effectiveness * 100).toFixed(1)}%
                  </div>
                  <div className="mb-2">
                    <strong>關鍵點:</strong> {simulation.lastResponse.techniqueNode.keyPoints.join(', ')}
                  </div>
                  <div>
                    <strong>說明:</strong> {simulation.lastResponse.techniqueNode.description}
                  </div>
                </div>
              </div>
            )}

            {/* 下一步建議 */}
            {simulation.getNextSuggestions().length > 0 && (
              <div>
                <h3 className="font-medium mb-2">下一步建議</h3>
                <ul className="text-sm space-y-1">
                  {simulation.getNextSuggestions().map((suggestion, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-blue-600 mr-2">•</span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
