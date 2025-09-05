# 銷售技術情境模擬 + RAG 協作系統

## 📊 架構圖

```
┌─────────────────────────────────────────────────────────────────┐
│                    前端 React 應用                              │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   話術選擇器     │  │   對話界面       │  │   RAG 檢索      │ │
│  │ SLS/AIDA/SPIN   │  │  角色扮演引擎    │  │   結果顯示       │ │
│  │ Challenger/FAB  │  │                 │  │                 │ │
│  │ GPCT           │  │                 │  │                 │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API 層 (Next.js)                           │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ 對話控制器       │  │ RAG 控制器      │  │ 產品數據控制器   │ │
│  │ /api/dialogue   │  │ /api/rag        │  │ /api/products   │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    服務層 (Business Logic)                     │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ 對話引擎服務     │  │ RAG 核心服務    │  │ 向量化服務       │ │
│  │ DialogueEngine  │  │ RAGService      │  │ VectorService   │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ 話術分析服務     │  │ 客戶角色服務     │  │ 產品數據服務     │ │
│  │ TechniqueAnalyze│  │ CustomerRole    │  │ ProductProvider │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    數據層 (Data & Storage)                     │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ 本地向量庫       │  │ 檔案儲存        │  │ 外部數據源       │ │
│  │ LocalVector     │  │ FileStorage     │  │ WebScraper      │ │
│  │ + Cosine        │  │                 │  │ (Mock)          │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## 📁 檔案樹結構

```
src/
├── config/
│   ├── sales-sim.ts                 # 全局配置參數
│   └── technique-templates.ts       # 話術模板配置
├── types/
│   ├── dialogue.ts                  # 對話相關類型定義
│   ├── rag.ts                      # RAG 相關類型定義
│   └── sales-technique.ts          # 銷售技巧類型定義
├── services/
│   ├── dialogue/
│   │   ├── dialogue-engine.ts      # 對話引擎核心
│   │   ├── customer-role.ts        # 客戶角色服務
│   │   └── technique-analyzer.ts   # 話術分析服務
│   ├── rag/
│   │   ├── rag-core.ts             # RAG 核心服務
│   │   ├── vector-service.ts       # 向量化服務
│   │   ├── local-vector-store.ts   # 本地向量庫
│   │   └── hallucination-guard.ts  # 幻覺防護
│   ├── products/
│   │   ├── product-provider.ts     # 產品數據提供者
│   │   ├── file-processor.ts       # 檔案處理器
│   │   └── web-scraper.ts          # 網路爬蟲 (Mock)
│   └── shared/
│       ├── openai-client.ts        # OpenAI 客戶端
│       └── utils.ts                # 工具函數
├── components/
│   ├── sales-simulation/
│   │   ├── TechniqueSelector.tsx   # 話術選擇器
│   │   ├── DialogueInterface.tsx   # 對話界面
│   │   ├── RAGResultPanel.tsx      # RAG 結果面板
│   │   └── SimulationDashboard.tsx # 模擬控制台
│   └── shared/
│       ├── FileUploader.tsx        # 檔案上傳組件
│       └── LoadingSpinner.tsx      # 載入動畫
├── hooks/
│   ├── useSalesSimulation.ts       # 銷售模擬 Hook
│   ├── useRAG.ts                   # RAG Hook
│   └── useDialogue.ts              # 對話 Hook
├── app/
│   ├── api/
│   │   ├── dialogue/
│   │   │   ├── route.ts            # 對話 API
│   │   │   └── stream/route.ts     # 流式對話 API
│   │   ├── rag/
│   │   │   ├── route.ts            # RAG API
│   │   │   └── upload/route.ts     # 文檔上傳 API
│   │   └── products/
│   │       ├── route.ts            # 產品數據 API
│   │       └── scrape/route.ts     # 網路爬取 API
│   ├── sales-simulation/
│   │   ├── page.tsx                # 模擬主頁面
│   │   └── demo/page.tsx           # 示範頁面
│   └── layout.tsx
├── tests/
│   ├── unit/
│   │   ├── services/               # 服務層單元測試
│   │   └── components/             # 組件單元測試
│   ├── integration/
│   │   ├── dialogue-flow.test.ts   # 對話流程測試
│   │   └── rag-pipeline.test.ts    # RAG 管道測試
│   └── e2e/
│       ├── sales-simulation.spec.ts # 端到端測試
│       └── helpers/                # 測試輔助工具
└── scripts/
    ├── setup-dev.sh               # 開發環境設置
    ├── build-prod.sh              # 生產環境構建
    └── test-all.sh                # 完整測試腳本
```

## 🔧 開發命令

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "jest",
    "test:unit": "jest tests/unit",
    "test:integration": "jest tests/integration", 
    "test:e2e": "playwright test",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint . --ext .ts,.tsx",
    "type-check": "tsc --noEmit",
    "sim:setup": "node scripts/setup-simulation.js",
    "sim:demo": "npm run dev -- --port 3001"
  }
}
```
