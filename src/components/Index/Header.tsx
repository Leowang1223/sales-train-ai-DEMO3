import React from 'react';
import { Bot, ChevronDown, Settings, Sparkles } from "lucide-react";
import { Industry } from '@/types';

interface HeaderProps {
  selectedIndustry: Industry;
  setSelectedIndustry: (industry: Industry) => void;
}

export default function Header({ selectedIndustry, setSelectedIndustry }: HeaderProps) {
  const industries = [
    { value: 'insurance', label: '保險業' },
    { value: 'real_estate', label: '房地產' },
    { value: 'finance', label: '金融業' },
    { value: 'technology', label: '科技業' },
    { value: 'healthcare', label: '醫療保健' },
    { value: 'automotive', label: '汽車業' }
  ] as const;

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-gray-200 bg-white/70 px-4 backdrop-blur-md">
      <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
        <Bot className="h-5 w-5" />
        <span className="select-none">SLS AI 銷售教練</span>
        <ChevronDown className="h-4 w-4 text-gray-500" />
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center space-x-2">
          <label className="text-xs font-medium text-gray-700">產業:</label>
          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value as Industry)}
            className="border border-gray-200 rounded-md px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
          >
            {industries.map((industry) => (
              <option key={industry.value} value={industry.value}>
                {industry.label}
              </option>
            ))}
          </select>
        </div>
        <button className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-600 hover:bg-gray-50">
          <Sparkles className="h-4 w-4" />
          <span>AI 助手</span>
        </button>
        <button className="rounded-full p-2 hover:bg-gray-100">
          <Settings className="h-5 w-5 text-gray-600" />
        </button>
      </div>
    </header>
  );
}
