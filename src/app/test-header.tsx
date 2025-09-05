'use client';

import React, { useState } from 'react';
import Header from '@/components/Index/Header';
import { Industry } from '@/types';

export default function TestHeaderPage() {
  const [selectedIndustry, setSelectedIndustry] = useState<Industry>('insurance');

  return (
    <div>
      <Header 
        selectedIndustry={selectedIndustry} 
        setSelectedIndustry={setSelectedIndustry} 
      />
      <div className="p-4">
        <h1>Header Test Page</h1>
        <p>Testing Header component only.</p>
      </div>
    </div>
  );
}
