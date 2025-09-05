# 即時銷售話術生成系統

## 功能概述

這是一個完整的AI驅動銷售訓練系統，專注於即時銷售話術生成。系統支援商品資料上傳、AI分析、向量資料庫儲存，以及即時銷售對話模擬。

## 主要功能

### 1. 商品資料上傳
- **支援格式**: PDF、Excel、Word、JSON、圖片檔案
- **AI分析**: 使用GPT-4自動提取商品資訊
- **結構化資料**: 自動生成商品名稱、功能、賣點、常見問題等

### 2. 商品分析與儲存
- **知識提取**: LLM分析商品內容，提取關鍵資訊
- **向量資料庫**: 使用Pinecone儲存商品向量，支援語意搜索
- **查詢API**: 提供即時商品資訊檢索

### 3. AI銷售模擬
- **角色扮演**: 用戶扮演消費者，AI扮演專業業務員
- **銷售框架**: 自動套用AIDA、SLS、FAB等銷售技巧
- **智慧回覆**: 根據消費者反應生成適當話術

### 4. 即時輔助功能
- **建議回覆**: AI提供多個話術建議選項
- **語音功能**: 支援語音輸入輸出 (Web Speech API)
- **對話標記**: 可標記成交/失敗/待跟進狀態

## 技術架構

### 前端
- **框架**: Next.js 15 + React 19
- **UI**: TailwindCSS
- **狀態管理**: React Hooks
- **語音功能**: Web Speech API

### 後端
- **API**: Next.js API Routes
- **AI模型**: OpenAI GPT-4o
- **向量資料庫**: Pinecone
- **關聯式資料庫**: PostgreSQL

### 開發工具
- **語言**: TypeScript
- **測試**: Jest + Playwright
- **代碼品質**: ESLint

## 快速開始

### 1. 環境準備

```bash
# 安裝依賴
npm install

# 複製環境變數
cp .env.example .env.local
```

### 2. 配置環境變數

編輯 `.env.local` 檔案：

```env
# OpenAI API
OPENAI_API_KEY=your_openai_api_key_here

# Pinecone 向量資料庫
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX_NAME=product-knowledge

# PostgreSQL 資料庫
DATABASE_URL=postgresql://username:password@localhost:5432/sales_training
```

### 3. 設定Pinecone

1. 註冊 [Pinecone](https://www.pinecone.io/) 帳號
2. 創建新的索引，名稱為 `product-knowledge`
3. 將API Key填入環境變數

### 4. 啟動應用

```bash
# 開發模式
npm run dev

# 生產模式
npm run build
npm start
```

### 5. 訪問功能

開啟瀏覽器訪問：
- 主頁面: http://localhost:3000
- 即時銷售話術生成: http://localhost:3000/realtime-sales

## 使用指南

### 上傳商品資料

1. 進入「即時銷售話術生成」功能
2. 選擇商品分類
3. 上傳商品檔案（PDF、Excel等）
4. 等待AI分析完成
5. 查看分析結果

### 開始銷售模擬

1. 選擇已上傳的商品
2. 開始與AI業務員對話
3. 查看智慧建議回覆
4. 使用語音功能（可選）
5. 標記對話結果

## API 端點

### 商品上傳
```
POST /api/product-upload
```
上傳商品檔案並進行AI分析。

### 商品搜索
```
POST /api/product-search
```
搜索相關商品資訊。

### RAG 檢索
```
POST /api/rag
```
進行向量檢索和知識問答。

## 支援的銷售框架

系統內建支援以下銷售框架：

- **SLS (直線銷售)**: 建立信任 → 探索需求 → 產品介紹 → 處理異議 → 促成交易
- **AIDA**: 注意 → 興趣 → 慾望 → 行動
- **FAB**: 特徵 → 優勢 → 利益
- **SPIN**: 情況 → 問題 → 暗示 → 需求滿足

## 語音功能

系統支援以下語音功能：

- **語音輸入**: 使用瀏覽器語音識別API
- **語音輸出**: 使用Web Speech API播放AI回覆
- **語言支援**: 主要支援中文（普通話）

## 資料庫設計

### 商品資料表
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  features JSONB,
  benefits JSONB,
  faqs JSONB,
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 對話記錄表
```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY,
  product_id UUID REFERENCES products(id),
  user_message TEXT,
  ai_response TEXT,
  suggestions JSONB,
  status VARCHAR(50), -- 'active', 'completed', 'failed'
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 開發與部署

### 本地開發
```bash
npm run dev          # 啟動開發伺服器
npm run build        # 建置生產版本
npm run start        # 啟動生產伺服器
npm run lint         # 代碼檢查
```

### Docker 部署
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 常見問題

### Q: 支援哪些檔案格式？
A: 支援 PDF、Excel (.xlsx/.xls)、Word (.docx/.doc)、JSON、圖片檔案 (.jpg/.jpeg/.png)。

### Q: 如何改善AI回覆品質？
A: 確保上傳的商品資料詳細完整，包含具體的功能、賣點和使用場景。

### Q: 語音功能不工作？
A: 確認瀏覽器支援 Web Speech API，且已授權麥克風權限。

### Q: 如何自訂銷售框架？
A: 可以在 `src/services/sales-analysis-service.ts` 中修改或新增銷售框架。

## 貢獻指南

歡迎提交 Issue 和 Pull Request！

1. Fork 此專案
2. 建立功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

## 授權

此專案採用 MIT 授權 - 詳見 [LICENSE](LICENSE) 檔案

## 聯絡資訊

如有問題或建議，請透過以下方式聯絡：
- 建立 GitHub Issue
- 發送郵件至開發團隊
