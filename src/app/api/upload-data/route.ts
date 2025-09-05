import { NextRequest, NextResponse } from 'next/server';
import { openaiClient } from '../../../libs/openai';

// 簡單的CSV解析器
function parseCSV(csvText: string): any[] {
  const lines = csvText.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  const rows = lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
    const row: any = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    return row;
  });

  return rows;
}

// 簡單的Excel解析器 (基於CSV)
function parseExcel(buffer: ArrayBuffer): any[] {
  // 這裡使用簡單的處理，實際項目中應該使用專門的Excel解析庫
  const text = new TextDecoder('utf-8').decode(buffer);
  return parseCSV(text);
}

// JSON解析器
function parseJSON(jsonText: string): any {
  try {
    return JSON.parse(jsonText);
  } catch (error) {
    throw new Error('無效的JSON格式');
  }
}

// 分析上傳資料並生成銷售洞察
async function analyzeUploadedData(data: any[]): Promise<any> {
  if (!data || data.length === 0) {
    throw new Error('沒有可分析的資料');
  }

  // 分析資料結構
  const sampleRow = data[0];
  const columns = Object.keys(sampleRow);

  // 生成分析提示
  const analysisPrompt = `
請分析以下銷售資料並提供洞察：

資料樣本：
${JSON.stringify(data.slice(0, 5), null, 2)}

資料欄位：${columns.join(', ')}

請提供：
1. 資料概覽（總筆數、主要欄位）
2. 銷售趨勢分析
3. 客戶行為洞察
4. 建議的銷售話術重點
5. 績效分析指標

請用中文回答，並提供具體的銷售建議。`;

  const response = await openaiClient.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: analysisPrompt }],
    temperature: 0.7,
    max_tokens: 1000
  });

  return {
    data: data,
    columns: columns,
    rowCount: data.length,
    analysis: response.choices[0]?.message?.content || '無法生成分析報告',
    insights: {
      totalRecords: data.length,
      dataTypes: columns,
      sampleData: data.slice(0, 3)
    }
  };
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: '沒有選擇檔案' },
        { status: 400 }
      );
    }

    // 檢查檔案大小 (最大10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: '檔案大小超過10MB限制' },
        { status: 400 }
      );
    }

    const fileName = file.name.toLowerCase();
    let parsedData: any[] = [];
    let dataType = 'unknown';

    try {
      if (fileName.endsWith('.csv')) {
        const text = await file.text();
        parsedData = parseCSV(text);
        dataType = 'csv';
      } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        const buffer = await file.arrayBuffer();
        parsedData = parseExcel(buffer);
        dataType = 'excel';
      } else if (fileName.endsWith('.json')) {
        const text = await file.text();
        const jsonData = parseJSON(text);
        parsedData = Array.isArray(jsonData) ? jsonData : [jsonData];
        dataType = 'json';
      } else if (fileName.endsWith('.txt')) {
        const text = await file.text();
        // 將文本按行分割，每行作為一個記錄
        parsedData = text.split('\n')
          .filter(line => line.trim())
          .map((line, index) => ({ id: index + 1, content: line }));
        dataType = 'text';
      } else {
        return NextResponse.json(
          { success: false, error: '不支援的檔案格式。支援：CSV, Excel, JSON, TXT' },
          { status: 400 }
        );
      }

      if (parsedData.length === 0) {
        return NextResponse.json(
          { success: false, error: '檔案中沒有可用的資料' },
          { status: 400 }
        );
      }

      // 分析資料
      const analysisResult = await analyzeUploadedData(parsedData);

      return NextResponse.json({
        success: true,
        data: {
          ...analysisResult,
          fileName: file.name,
          fileSize: file.size,
          dataType: dataType,
          uploadTime: new Date().toISOString()
        }
      });

    } catch (parseError: any) {
      console.error('檔案解析錯誤:', parseError);
      return NextResponse.json(
        {
          success: false,
          error: `檔案解析失敗：${parseError.message}`
        },
        { status: 400 }
      );
    }

  } catch (error: any) {
    console.error('檔案上傳處理錯誤:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || '檔案處理過程中發生錯誤'
      },
      { status: 500 }
    );
  }
}
