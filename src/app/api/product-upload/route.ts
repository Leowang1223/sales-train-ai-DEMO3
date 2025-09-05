import { NextRequest, NextResponse } from 'next/server';
import { ParserFactory } from '@/lib/parsers/ParserFactory';
import { ProductAnalysisService } from '@/services/product-analysis-service';
import { ParsedDocument } from '@/types/analysis';

interface ProductData {
  id: string;
  name: string;
  price?: number;
  features: string[];
  benefits: string[];
  faqs: Array<{ question: string; answer: string }>;
  category: string;
  description: string;
  metadata: {
    source: string;
    uploadedAt: Date;
    fileName: string;
    fileType: string;
  };
}

const productAnalysisService = new ProductAnalysisService();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const category = formData.get('category') as string || 'general';

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: '沒有檔案上傳' },
        { status: 400 }
      );
    }

    // 檢查檔案大小限制 (50MB)
    const maxSize = 50 * 1024 * 1024;
    const oversizedFiles = files.filter(file => file.size > maxSize);
    if (oversizedFiles.length > 0) {
      return NextResponse.json(
        { error: `檔案過大: ${oversizedFiles.map(f => f.name).join(', ')}。最大允許 50MB。` },
        { status: 400 }
      );
    }

    // 支援的檔案格式
    const supportedFormats = ['.pdf', '.xlsx', '.xls', '.docx', '.doc', '.json', '.jpg', '.jpeg', '.png'];
    const unsupportedFiles = files.filter(file => {
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      return !supportedFormats.includes(ext);
    });

    if (unsupportedFiles.length > 0) {
      return NextResponse.json(
        {
          error: `不支援的檔案格式: ${unsupportedFiles.map(f => f.name).join(', ')}`,
          supportedFormats: supportedFormats
        },
        { status: 400 }
      );
    }

    const results: ProductData[] = [];

    for (const file of files) {
      try {
        // 解析檔案內容
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        let parsedContent = '';

        if (file.name.endsWith('.pdf')) {
          const pdfParse = await import('pdf-parse');
          const data = await pdfParse.default(buffer);
          parsedContent = data.text;
        } else if (file.name.endsWith('.docx')) {
          const mammoth = await import('mammoth');
          const result = await mammoth.extractRawText({ buffer });
          parsedContent = result.value;
        } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
          const XLSX = await import('xlsx');
          const workbook = XLSX.read(buffer, { type: 'buffer' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          parsedContent = XLSX.utils.sheet_to_csv(worksheet);
        } else if (file.name.endsWith('.json')) {
          parsedContent = buffer.toString('utf-8');
        } else if (file.name.match(/\.(jpg|jpeg|png)$/i)) {
          // 圖片檔案，使用OCR或其他處理方式
          parsedContent = `圖片檔案: ${file.name} (需要OCR處理)`;
        }

        // 使用LLM分析商品資料
        const productData = await productAnalysisService.analyzeProductContent(
          parsedContent,
          category,
          file.name,
          file.type
        );

        results.push(productData);

      } catch (error) {
        console.error(`處理檔案 ${file.name} 時發生錯誤:`, error);
        results.push({
          id: crypto.randomUUID(),
          name: file.name,
          features: [],
          benefits: [],
          faqs: [],
          category: category,
          description: `檔案處理失敗: ${error instanceof Error ? error.message : '未知錯誤'}`,
          metadata: {
            source: 'upload',
            uploadedAt: new Date(),
            fileName: file.name,
            fileType: file.type
          }
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `成功處理 ${results.length} 個檔案`,
      products: results
    });

  } catch (error) {
    console.error('商品上傳API錯誤:', error);
    return NextResponse.json(
      { error: '商品上傳處理失敗', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: '商品上傳API',
    supportedFormats: ['.pdf', '.xlsx', '.xls', '.docx', '.doc', '.json', '.jpg', '.jpeg', '.png'],
    maxFileSize: '50MB'
  });
}
