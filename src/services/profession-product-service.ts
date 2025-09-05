import { openaiClient } from '@/libs/openai';

export interface ProductInfo {
  productName: string;
  description: string;
  advantages: string[];
  valueProposition: string;
  targetCustomer: string;
  price: string;
  successCases: string[];
  competitiveEdge: string;
}

export interface ProfessionData {
  profession: string;
  industry: string;
  commonNeeds: string[];
  painPoints: string[];
  products: ProductInfo[];
}

// 常見職業映射
const PROFESSION_MAPPING: Record<string, string> = {
  '醫生': '醫療保健',
  '教師': '教育培訓',
  '工程師': '科技軟體',
  '銷售': '銷售工具',
  '會計師': '財務管理',
  '律師': '法律服務',
  '餐廳老闆': '餐飲管理',
  '美容師': '美容保養',
  '房仲': '房地產',
  '保險業務': '保險金融',
  '小企業主': '企業管理',
  '設計師': '設計軟體',
  '護理師': '醫療保健',
  '建築師': '建築設計',
  '行銷人員': '行銷工具'
};

export async function generateProfessionProducts(profession: string): Promise<ProfessionData> {
  try {
    console.log('正在為職業生成產品資料:', profession);
    
    const industry = PROFESSION_MAPPING[profession] || '通用服務';
    
    const prompt = `請為「${profession}」這個職業生成詳細的銷售產品資料。

職業：${profession}
相關行業：${industry}

請生成 3-5 個適合這個職業的產品，每個產品都要包含以下詳細資訊：

1. 產品名稱和描述
2. 核心優勢（3-4個重點）
3. 價值主張（為什麼需要這個產品）
4. 目標客戶特徵
5. 價格範圍
6. 成功案例（2-3個具體例子）
7. 競爭優勢

請用 JSON 格式回應，結構如下：
{
  "profession": "${profession}",
  "industry": "${industry}",
  "commonNeeds": ["需求1", "需求2", "需求3"],
  "painPoints": ["痛點1", "痛點2", "痛點3"],
  "products": [
    {
      "productName": "產品名稱",
      "description": "詳細描述",
      "advantages": ["優勢1", "優勢2", "優勢3"],
      "valueProposition": "價值主張",
      "targetCustomer": "目標客戶",
      "price": "價格範圍",
      "successCases": ["案例1", "案例2"],
      "competitiveEdge": "競爭優勢"
    }
  ]
}

要求：
- 產品要實際存在且合理
- 價格要符合市場行情
- 成功案例要具體可信
- 考慮該職業的實際需求和預算`;

    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: '你是專業的市場調研分析師，熟悉各行各業的產品需求。請根據職業特點生成準確的產品資料，確保所有資訊都實用且可信。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 2000
    });

    const content = response.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('無法生成產品資料');
    }

    // 清理 JSON 回應（移除可能的 markdown 格式）
    const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    try {
      const professionData: ProfessionData = JSON.parse(cleanContent);
      console.log('產品資料生成成功:', professionData.products.length, '個產品');
      return professionData;
    } catch (parseError) {
      console.error('JSON 解析失敗:', parseError);
      console.log('原始回應:', cleanContent);
      
      // 如果 JSON 解析失敗，返回默認結構
      return {
        profession,
        industry,
        commonNeeds: ['提高效率', '降低成本', '增加收入'],
        painPoints: ['時間不足', '競爭激烈', '客戶需求多變'],
        products: [
          {
            productName: `${profession}專業管理系統`,
            description: `專為${profession}設計的綜合管理解決方案`,
            advantages: ['提高工作效率', '降低管理成本', '增強專業形象'],
            valueProposition: `幫助${profession}更好地管理業務和客戶關係`,
            targetCustomer: `有一定經驗的${profession}`,
            price: 'NT$ 10,000 - 50,000',
            successCases: ['提升工作效率30%', '客戶滿意度提高40%'],
            competitiveEdge: '專業定制化功能'
          }
        ]
      };
    }
    
  } catch (error) {
    console.error('產品生成服務錯誤:', error);
    throw new Error(`產品資料生成失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
  }
}

export function createProductContext(professionData: ProfessionData): string {
  const { profession, industry, commonNeeds, painPoints, products } = professionData;
  
  return `🎯 客戶背景資訊：
職業：${profession}
所屬行業：${industry}
常見需求：${commonNeeds.join('、')}
主要痛點：${painPoints.join('、')}

💼 可銷售產品清單：
${products.map((product, index) => `
${index + 1}. ${product.productName}
   - 描述：${product.description}
   - 優勢：${product.advantages.join('、')}
   - 價值：${product.valueProposition}
   - 目標客戶：${product.targetCustomer}
   - 價格：${product.price}
   - 成功案例：${product.successCases.join('、')}
   - 競爭優勢：${product.competitiveEdge}
`).join('')}

注意：你作為客戶了解這些產品的基本資訊，但不會主動展現專業知識，需要銷售員來引導和說服。`;
}
