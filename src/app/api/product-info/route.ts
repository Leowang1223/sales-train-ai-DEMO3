import { NextRequest, NextResponse } from 'next/server';
import { openaiClient } from '../../../libs/openai';

// 職業分類和對應的常見產品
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

export async function POST(request: NextRequest) {
  try {
    const { action, profession, productName, products } = await request.json();

    switch (action) {
      case 'generateProductInfo':
        return await handleGenerateProductInfo(profession, productName);
      case 'generateProductPortfolio':
        return await handleGenerateProductPortfolio(profession);
      case 'createProductContext':
        return handleCreateProductContext(products);
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }

  } catch (error: any) {
    console.error('Product info API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Unknown error'
      },
      { status: 500 }
    );
  }
}

async function handleGenerateProductInfo(profession: string, productName: string) {
  const prompt = `請為以下產品生成詳細的銷售資料：

產品名稱：${productName}
目標客戶職業：${profession}

請提供以下資訊（JSON格式）：
{
  "productName": "${productName}",
  "description": "產品簡介（50字內）",
  "advantages": ["優勢1", "優勢2", "優勢3"],
  "valueProposition": "增值潛力說明（100字內）",
  "successCases": ["成交案例1", "成交案例2"],
  "pricing": "價格範圍",
  "targetPain": "解決的主要痛點",
  "competitors": ["競爭對手1", "競爭對手2"]
}

請確保內容符合${profession}行業的實際需求。`;

  try {
    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 800
    });

    const aiResponse = response.choices[0]?.message?.content || '';

    // 嘗試解析 JSON，如果失敗則返回結構化的文字
    try {
      const parsed = JSON.parse(aiResponse);
      return NextResponse.json({
        success: true,
        data: parsed
      });
    } catch {
      // 如果 JSON 解析失敗，返回預設結構
      const defaultResponse = {
        productName,
        description: `專為${profession}設計的${productName}`,
        advantages: ['提高效率', '降低成本', '優化流程'],
        valueProposition: `幫助${profession}提升競爭力`,
        successCases: ['案例生成中...'],
        pricing: '需求報價',
        targetPain: '解決行業常見問題',
        competitors: ['市場主要競品']
      };

      return NextResponse.json({
        success: true,
        data: defaultResponse
      });
    }
  } catch (error) {
    console.error('生成產品資訊失敗:', error);
    throw error;
  }
}

async function handleGenerateProductPortfolio(profession: string) {
  const category = Object.values(PROFESSION_CATEGORIES).find(cat =>
    cat.name === profession || profession.includes(cat.name.replace('業', ''))
  );

  if (!category) {
    // 如果沒有匹配的分類，使用 AI 生成
    const prompt = `請為${profession}這個職業推薦 3-5 個常見的商業產品或服務，格式為簡潔的產品名稱列表。`;
    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 200
    });

    const aiResponse = response.choices[0]?.message?.content || '';
    const products = aiResponse.split('\n').filter(line => line.trim()).slice(0, 5);

    return NextResponse.json({
      success: true,
      data: products
    });
  }

  return NextResponse.json({
    success: true,
    data: category.products
  });
}

function handleCreateProductContext(products: any[]) {
  const context = `
【產品背景資訊】
以下是你作為客戶應該了解的產品資訊：

${products.map((product, index) => `
${index + 1}. ${product.productName}
   - 產品介紹：${product.description}
   - 主要優勢：${product.advantages?.join('、') || '暫無'}
   - 價值主張：${product.valueProposition}
   - 成功案例：${product.successCases?.join('、') || '暫無'}
   - 價格範圍：${product.pricing}
   - 解決痛點：${product.targetPain}
`).join('')}

作為客戶，你可以：
- 對這些產品有基本了解
- 提出相關的專業問題
- 根據你的職業背景給出反應
- 比較不同產品的優劣
`;

  return NextResponse.json({
    success: true,
    data: context
  });
}
