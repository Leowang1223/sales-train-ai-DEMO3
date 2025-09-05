import React, { useState } from 'react';
import Button from '../custom/Button';

// API call helper functions
const callGenerateProductPortfolio = async (profession: string): Promise<string[]> => {
  const response = await fetch('/api/product-info', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      action: 'generateProductPortfolio',
      profession
    }),
  });

  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to generate product portfolio');
  }

  return data.data;
};

const callGenerateProductInfo = async (profession: string, productName: string): Promise<any> => {
  const response = await fetch('/api/product-info', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      action: 'generateProductInfo',
      profession,
      productName
    }),
  });

  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to generate product info');
  }

  return data.data;
};

// Local profession categories (this can stay client-side)
const PROFESSION_CATEGORIES = {
  'tech': {
    name: '科技業',
    products: ['企業軟體解決方案', '雲端服務', '資安防護系統', 'AI 自動化工具', '數據分析平台']
  },
  'finance': {
    name: '金融業',
    products: ['投資理財產品', '企業貸款方案', '保險服務', '金融科技解決方案', '風險管理系統']
  },
  'healthcare': {
    name: '醫療業',
    products: ['醫療設備', '健康管理系統', '醫療保險', '診所管理軟體', '遠距醫療服務']
  },
  'education': {
    name: '教育業',
    products: ['線上學習平台', '教育軟體', '學習管理系統', '數位教材', '教師培訓服務']
  },
  'retail': {
    name: '零售業',
    products: ['POS 收銀系統', '庫存管理軟體', '客戶關係管理', '電商平台', '行銷自動化工具']
  },
  'manufacturing': {
    name: '製造業',
    products: ['生產管理系統', '品質控制軟體', '供應鏈管理', '設備維護服務', '工業自動化']
  }
};

interface ProductSetupProps {
  onProductsGenerated: (products: any[], profession: string) => void;
  onClose: () => void;
}

const ProductSetup: React.FC<ProductSetupProps> = ({ onProductsGenerated, onClose }) => {
  const [profession, setProfession] = useState('');
  const [customProfession, setCustomProfession] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: 職業選擇, 2: 產品生成
  const [suggestedProducts, setSuggestedProducts] = useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);

  const handleProfessionSelect = async (selectedProfession: string) => {
    setLoading(true);
    try {
      const finalProfession = selectedProfession === 'custom' ? customProfession : selectedProfession;
      setProfession(finalProfession);
      
      // 生成產品建議
      const products = await callGenerateProductPortfolio(finalProfession);
      setSuggestedProducts(products);
      setSelectedProducts(products.slice(0, 3)); // 預設選擇前3個
      setStep(2);
    } catch (error) {
      console.error('生成產品失敗:', error);
      alert('生成產品失敗，請重試');
    }
    setLoading(false);
  };

  const handleProductGeneration = async () => {
    if (selectedProducts.length === 0) {
      alert('請至少選擇一個產品');
      return;
    }

    setLoading(true);
    try {
      // 為每個選中的產品生成詳細資訊
      const productDetails = await Promise.all(
        selectedProducts.map(product => callGenerateProductInfo(profession, product))
      );
      
      onProductsGenerated(productDetails, profession);
      onClose();
    } catch (error) {
      console.error('生成產品詳情失敗:', error);
      alert('生成產品詳情失敗，請重試');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">設定模擬情境</h2>
          <Button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </Button>
        </div>

        {step === 1 && (
          <div>
            <h3 className="text-lg font-semibold mb-4">請選擇你的職業或行業</h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {Object.entries(PROFESSION_CATEGORIES).map(([key, category]) => (
                <Button
                  key={key}
                  onClick={() => handleProfessionSelect(category.name)}
                  className="p-4 text-left border rounded-lg hover:bg-blue-50 hover:border-blue-500"
                  disabled={loading}
                >
                  <div className="font-medium">{category.name}</div>
                  <div className="text-sm text-gray-500">
                    {category.products.slice(0, 2).join('、')}等
                  </div>
                </Button>
              ))}
            </div>
            
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">或輸入自定義職業：</h4>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={customProfession}
                  onChange={(e) => setCustomProfession(e.target.value)}
                  placeholder="例如：房地產經紀人、保險業務員..."
                  className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                />
                <Button
                  onClick={() => handleProfessionSelect('custom')}
                  disabled={loading || !customProfession.trim()}
                  className="px-4 py-2 bg-black text-white rounded-lg disabled:bg-gray-400 hover:bg-gray-800"
                >
                  {loading ? '生成中...' : '確認'}
                </Button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3 className="text-lg font-semibold mb-2">為 {profession} 選擇相關產品</h3>
            <p className="text-sm text-gray-600 mb-4">
              選擇 3-5 個產品，AI 將生成詳細資訊作為客戶的產品背景知識
            </p>
            
            <div className="space-y-3 mb-6">
              {suggestedProducts.map((product, index) => (
                <label key={index} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={selectedProducts.includes(product)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedProducts([...selectedProducts, product]);
                      } else {
                        setSelectedProducts(selectedProducts.filter(p => p !== product));
                      }
                    }}
                    className="mr-3"
                  />
                  <span className="font-medium">{product}</span>
                </label>
              ))}
            </div>

            <div className="flex justify-between">
              <Button
                onClick={() => setStep(1)}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg"
                disabled={loading}
              >
                返回
              </Button>
              <Button
                onClick={handleProductGeneration}
                disabled={loading || selectedProducts.length === 0}
                className="px-6 py-2 bg-black text-white rounded-lg disabled:bg-gray-400 hover:bg-gray-800"
              >
                {loading ? '生成產品資訊中...' : `生成 ${selectedProducts.length} 個產品資訊`}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductSetup;
