import requests
import json

# 測試雙語轉換功能的RAG系統
base_url = "http://localhost:3000"

def test_bilingual_rag_system():
    print("🌐 測試雙語RAG系統...")
    
    # 測試添加中文知識項目
    add_data_zh = {
        "action": "add_knowledge",
        "content": "當客戶提出價格異議時，應該轉移焦點到價值和收益上，而不是直接降價。話術：「我理解您對價格的考慮，讓我們來看看這項投資能為您帶來什麼價值...」",
        "industry": "保險",
        "category": "客戶異議處理",
        "tags": ["價格異議", "價值主張", "銷售技巧"]
    }
    
    # 測試添加英文知識項目
    add_data_en = {
        "action": "add_knowledge",
        "content": "When customers raise price objections, shift focus to value and benefits rather than immediate discounting. Script: 'I understand your pricing concerns, let me show you the value this investment brings...'",
        "industry": "insurance",
        "category": "objection",
        "tags": ["price_objection", "value_proposition", "sales_skill"]
    }
    
    try:
        print("📝 添加中文知識項目...")
        response = requests.post(f"{base_url}/api/rag", json=add_data_zh)
        if response.status_code == 200:
            result = response.json()
            print(f"✅ 中文知識添加成功: {result['data']['id']}")
        else:
            print(f"❌ 中文添加失敗: {response.text}")
    
        print("\n📝 添加英文知識項目...")
        response = requests.post(f"{base_url}/api/rag", json=add_data_en)
        if response.status_code == 200:
            result = response.json()
            print(f"✅ 英文知識添加成功: {result['data']['id']}")
        else:
            print(f"❌ 英文添加失敗: {response.text}")
    
    except Exception as e:
        print(f"💥 添加錯誤: {e}")
    
    # 測試雙語搜索
    search_tests = [
        {
            "name": "中文查詢中文行業",
            "query": "價格異議",
            "industry": "保險"
        },
        {
            "name": "英文查詢英文行業",
            "query": "price objection",
            "industry": "insurance"
        },
        {
            "name": "中文查詢英文行業",
            "query": "價格異議",
            "industry": "insurance"
        },
        {
            "name": "英文查詢中文行業",
            "query": "price objection",
            "industry": "保險"
        },
        {
            "name": "混合查詢",
            "query": "customer 價格 objection",
            "industry": "保險"
        }
    ]
    
    for test in search_tests:
        try:
            print(f"\n🔍 {test['name']}: '{test['query']}' in '{test['industry']}'")
            search_data = {
                "action": "search_knowledge", 
                "query": test['query'],
                "industry": test['industry'],
                "limit": 3
            }
            
            response = requests.post(f"{base_url}/api/rag", json=search_data)
            if response.status_code == 200:
                result = response.json()
                count = result['data']['total_count']
                search_time = result['data']['search_time_ms']
                print(f"   找到 {count} 個結果 (用時 {search_time}ms)")
                
                if count > 0:
                    top_result = result['data']['items'][0]
                    print(f"   最高分: {top_result['similarity_score']:.4f}")
                    print(f"   內容預覽: {top_result['content'][:60]}...")
            else:
                print(f"   搜索失敗: {response.status_code}")
        except Exception as e:
            print(f"   錯誤: {e}")

    # 測試語言自動檢測
    print("\n🧠 測試語言自動檢測...")
    test_texts = [
        "客戶異議處理技巧",
        "customer objection handling",
        "保險 insurance 銷售",
        "價格 price negotiation 談判"
    ]
    
    # 這個測試需要直接調用語言轉換服務的函數
    # 在實際應用中會在前端或API中實現

if __name__ == "__main__":
    print("🚀 開始測試雙語RAG系統...")
    test_bilingual_rag_system()
    print("\n✅ 測試完成！")
