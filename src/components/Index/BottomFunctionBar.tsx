import React from 'react';

interface BottomFunctionBarProps {
  onSelect: (key: 'scripts' | 'simulation' | 'analysis') => void;
  current: 'scripts' | 'simulation' | 'analysis';
}

const items = [
  { key: 'scripts', label: '銷售話術', icon: 'SCRIPT' },
  { key: 'simulation', label: '情境模擬', icon: 'SIM' },
  { key: 'analysis', label: '銷售分析', icon: 'ANALYSIS' },
];

export default function BottomFunctionBar({ onSelect, current }: BottomFunctionBarProps) {
  return (
    <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 flex z-50">
      {items.map(item => (
        <button
          key={item.key}
          className={`flex-1 py-3 flex flex-col items-center justify-center text-sm font-medium transition-colors ${
            current === item.key ? 'text-blue-600' : 'text-gray-600 hover:text-blue-500'
          }`}
          onClick={() => onSelect(item.key as any)}
        >
          <span className="text-xl mb-1">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </div>
  );
}
