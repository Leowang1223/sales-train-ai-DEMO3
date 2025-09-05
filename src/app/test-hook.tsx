'use client';

import React from 'react';
import useOpenAI from '@/hooks/useOpenAI-optimized';

export default function TestHookPage() {
  const {
    isLoading,
    error,
    generateContent,
    clearHistory
  } = useOpenAI();

  return (
    <div className="p-4">
      <h1>Test Hook Page</h1>
      <p>Testing useOpenAI-optimized hook.</p>
      <div>
        <p>Loading: {isLoading ? 'Yes' : 'No'}</p>
        <p>Error: {error || 'None'}</p>
      </div>
      <button 
        onClick={() => generateContent({
          prompt: 'Test prompt',
          industry: 'insurance',
          functionType: 'general'
        })}
        className="mt-4 px-4 py-2 bg-black text-white rounded hover:bg-gray-800"
      >
        Test Generate Content
      </button>
    </div>
  );
}
