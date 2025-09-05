#!/usr/bin/env python3
"""
RAG 知識庫批量導入工具
用於測試和演示 RAG 系統功能
"""

import requests
import json
import time
from typing import List, Dict, Any

# API 配置
FASTAPI_BASE_URL = "http://localhost:8000"
NEXTJS_BASE_URL = "http://localhost:3000"

# 測試知識庫數據
KNOWLEDGE_DATA = [
    {
        "content": "客戶說「我已經有保險了」時，要先認同客戶的保險意識，然後引導分析現有保障的完整性。話術：「很好，您很有保險意識！不過我想請教一下，您現在的保險主要保障哪些風險？醫療、意外、還是壽險？」",
        "metadata": {
            "industry": "insurance",
            "category": "objection",
            "tags": ["已有保險", "異議處理", "探索需求"],
            "source": "system",
            "effectiveness_score": 0.85
        }
    },
    {
        "content": "保險銷售開場黃金30秒：建立專業形象 → 說明拜訪目的 → 創造價值期待。範例：「王先生您好，我是XX保險的資深顧問張專員。今天來是想為您做一個完整的風險評估，很多客戶都發現原來自己的保障有盲點，只需要15分鐘就能幫您檢查...」",
        "metadata": {
            "industry": "insurance",
            "category": "script",
            "tags": ["開場白", "建立信任", "價值陳述"],
            "source": "real_case",
            "effectiveness_score": 0.92
        }
    },
    {
        "content": "當客戶說「太貴了」時，不要立即降價，而要先了解客戶的價值認知。話術：「我理解您的考慮。能否請您告訴我，您認為什麼樣的價格比較合理？另外，如果這個保障能幫您避免50萬的風險，您覺得值得投資多少錢？」",
        "metadata": {
            "industry": "insurance",
            "category": "objection",
            "tags": ["價格異議", "價值重塑", "探索預算"],
            "source": "system",
            "effectiveness_score": 0.88
        }
    },
    {
        "content": "SaaS產品演示的DEMO法則：Discover(發現需求) → Explain(解釋方案) → Measure(量化價值) → Optimize(優化決策)。客戶最關心ROI，要先算出時間成本節省，再展示功能。",
        "metadata": {
            "industry": "technology",
            "category": "scenario",
            "tags": ["產品演示", "ROI計算", "SaaS銷售"],
            "source": "system",
            "effectiveness_score": 0.88
        }
    },
    {
        "content": "製造業客戶重視品質穩定性和供應鏈可靠性。成功案例：某汽車零件廠通過我們的品質管理系統，不良率從3%降到0.5%，每年節省成本200萬。關鍵是要用具體數據和同行案例說話。",
        "metadata": {
            "industry": "manufacturing",
            "category": "success_case",
            "tags": ["品質管理", "成本節省", "同行案例"],
            "source": "real_case",
            "effectiveness_score": 0.90
        }
    },
    {
        "content": "房地產銷售中的緊迫感創造技巧：「這個戶型在我們這個案子裡只有3戶，已經有2戶被預訂了。而且根據市場趨勢，明年這個區域的房價預計會上漲15-20%。您覺得現在是個好時機嗎？」",
        "metadata": {
            "industry": "real_estate",
            "category": "script",
            "tags": ["緊迫感", "稀缺性", "市場趨勢"],
            "source": "system",
            "effectiveness_score": 0.86
        }
    }
]

def test_fastapi_status():
    """測試 FastAPI 後端狀態"""
    try:
        response = requests.get(f"{FASTAPI_BASE_URL}/status")
        response.raise_for_status()
        data = response.json()
        print("✅ FastAPI 後端連接成功")
        print(f"   - 知識庫項目: {data.get('kb_items', 0)}")
        print(f"   - 檢索器狀態: {'就緒' if data.get('retriever_ready') else '未就緒'}")
        print(f"   - LLM 可用性: {'可用' if data.get('llm_available') else '不可用'}")
        return True
    except Exception as e:
        print(f"❌ FastAPI 後端連接失敗: {e}")
        return False

def test_nextjs_api():
    """測試 Next.js RAG API"""
    try:
        response = requests.get(f"{NEXTJS_BASE_URL}/api/rag-system?action=status")
        response.raise_for_status()
        print("✅ Next.js RAG API 連接成功")
        return True
    except Exception as e:
        print(f"❌ Next.js RAG API 連接失敗: {e}")
        return False

def add_knowledge_to_nextjs(knowledge_item: Dict[str, Any]):
    """通過 Next.js API 添加知識"""
    try:
        payload = {
            "action": "add_knowledge",
            "content": knowledge_item["content"],
            "metadata": knowledge_item["metadata"]
        }
        
        response = requests.post(
            f"{NEXTJS_BASE_URL}/api/rag-system",
            json=payload,
            headers={"Content-Type": "application/json"}
        )
        response.raise_for_status()
        data = response.json()
        
        if data.get("success"):
            print(f"✅ 知識添加成功: {knowledge_item['content'][:50]}...")
            return True
        else:
            print(f"❌ 知識添加失敗: {data.get('error', '未知錯誤')}")
            return False
    except Exception as e:
        print(f"❌ 添加知識時發生錯誤: {e}")
        return False

def search_knowledge(query: str, industry: str = "insurance"):
    """搜索知識庫"""
    try:
        payload = {
            "action": "search",
            "query": query,
            "industry": industry,
            "limit": 5,
            "similarity_threshold": 0.7
        }
        
        response = requests.post(
            f"{NEXTJS_BASE_URL}/api/rag-system",
            json=payload,
            headers={"Content-Type": "application/json"}
        )
        response.raise_for_status()
        data = response.json()
        
        if data.get("success"):
            result = data["result"]
            print(f"🔍 搜索「{query}」結果:")
            print(f"   找到 {result['total_count']} 個結果（耗時 {result['search_time_ms']}ms）")
            
            for i, item in enumerate(result["items"], 1):
                print(f"   {i}. [{item['metadata']['industry']}] {item['metadata']['category']}")
                print(f"      {item['content'][:100]}...")
                print(f"      相似度: {item['metadata'].get('effectiveness_score', 0) * 100:.1f}%")
                print()
            return True
        else:
            print(f"❌ 搜索失敗: {data.get('error', '未知錯誤')}")
            return False
    except Exception as e:
        print(f"❌ 搜索時發生錯誤: {e}")
        return False

def main():
    """主要測試流程"""
    print("🏗️ RAG 系統功能測試開始")
    print("=" * 50)
    
    # 1. 測試後端連接
    print("\n1. 測試系統連接")
    fastapi_ok = test_fastapi_status()
    nextjs_ok = test_nextjs_api()
    
    if not (fastapi_ok and nextjs_ok):
        print("\n❌ 系統連接失敗，請確保服務已啟動")
        print("   - Next.js: npm run dev")
        print("   - FastAPI: python run.py")
        return
    
    # 2. 批量添加知識
    print("\n2. 批量添加測試知識")
    success_count = 0
    for i, knowledge in enumerate(KNOWLEDGE_DATA, 1):
        print(f"添加第 {i}/{len(KNOWLEDGE_DATA)} 條知識...")
        if add_knowledge_to_nextjs(knowledge):
            success_count += 1
        time.sleep(0.5)  # 避免請求過快
    
    print(f"\n📊 知識添加完成: {success_count}/{len(KNOWLEDGE_DATA)} 成功")
    
    # 3. 測試搜索功能
    print("\n3. 測試搜索功能")
    test_queries = [
        ("保險異議處理", "insurance"),
        ("產品演示", "technology"),
        ("成本節省", "manufacturing"),
        ("房地產銷售", "real_estate")
    ]
    
    for query, industry in test_queries:
        print(f"\n搜索測試: {query} (行業: {industry})")
        search_knowledge(query, industry)
        time.sleep(1)
    
    print("\n🎉 RAG 系統測試完成！")
    print("\n📝 下一步可以:")
    print("   1. 打開 http://localhost:3005/rag-system 使用完整界面")
    print("   2. 打開 http://localhost:3005/test-rag.html 使用測試界面")
    print("   3. 添加更多知識內容進行測試")

if __name__ == "__main__":
    main()
