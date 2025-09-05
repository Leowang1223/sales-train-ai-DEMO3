import { NextRequest, NextResponse } from 'next/server';
import { openaiClient } from '../../../libs/openai';

interface ProductInfo {
  productName: string;
  description: string;
  advantages: string[];
  valueProposition: string;
  targetCustomer: string;
  price: string;
  successCases: string[];
  competitiveEdge: string;
}

interface ProfessionData {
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
  '零售店長': '零售管理',
  '製造經理': '製造管理',
  'HR主管': '人力資源',
  '行銷經理': '市場營銷',
  '財務長': '財務管理',
  'CEO': '企業管理',
  '創業家': '創業支援'
};

export async function POST(request: NextRequest) {
  try {
    const { profession } = await request.json();

    if (!profession) {
      return NextResponse.json(
        { success: false, error: 'Profession is required' },
        { status: 400 }
      );
    }

    // 檢查是否為已知職業
    const industry = PROFESSION_MAPPING[profession] || '一般商業';

    // 生成產品的 AI 提示
    const prompt = `請為${profession}這個職業生成適合的商業產品和服務。

請分析這個職業的：
1. 常見工作需求和痛點
2. 可能需要的商業工具或服務
3. 行業特定的解決方案

請生成5個相關產品，每個產品包含：
- productName: 產品名稱
- description: 簡短描述
- advantages: 3個主要優勢
- valueProposition: 價值主張
- targetCustomer: 目標客戶描述
- price: 價格範圍
- successCases: 2個成功案例
- competitiveEdge: 競爭優勢

請以JSON格式返回，結構如下：
{
  "profession": "${profession}",
  "industry": "${industry}",
  "commonNeeds": ["需求1", "需求2", "需求3"],
  "painPoints": ["痛點1", "痛點2", "痛點3"],
  "products": [...]
}`;

    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1500
    });

    const aiResponse = response.choices[0]?.message?.content || '';

    try {
      const parsedData = JSON.parse(aiResponse);
      return NextResponse.json({
        success: true,
        data: parsedData
      });
    } catch (parseError) {
      // 如果 JSON 解析失敗，返回預設結構
      const defaultData: ProfessionData = {
        profession,
        industry,
        commonNeeds: ['提高工作效率', '降低成本', '優化流程'],
        painPoints: ['時間管理', '資源有限', '技術更新'],
        products: [
          {
            productName: `${profession}專用工具`,
            description: `專為${profession}設計的工作輔助工具`,
            advantages: ['提高效率', '降低成本', '易於使用'],
            valueProposition: `幫助${profession}提升工作效能`,
            targetCustomer: profession,
            price: '依需求報價',
            successCases: ['成功案例1', '成功案例2'],
            competitiveEdge: '專業化設計'
          }
        ]
      };

      return NextResponse.json({
        success: true,
        data: defaultData
      });
    }

  } catch (error: any) {
    console.error('Profession products API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Unknown error'
      },
      { status: 500 }
    );
  }
}
