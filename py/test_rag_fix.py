import requests
import json

# 測試修復後的RAG系統API
base_url = "http://localhost:3000"

def test_fixed_rag_system():
    print("🔧 測試修復後的RAG系統...")
    
    # 1. 測試添加知識項目 (使用中文行業和分類)
    add_data = {
        "action": "add_knowledge",
        "content": "客戶如果提到價格太高，應該強調保險的價值和保障範圍，而不是立即降價",
        "industry": "保險",
        "category": "客戶異議處理",
        "tags": ["價格", "異議", "價值主張"]
    }
    
    try:
        print("📝 添加新知識項目...")
        response = requests.post(f"{base_url}/api/rag", json=add_data)
        print(f"添加響應狀態: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ 知識添加成功")
            print(f"   - ID: {result['data']['id']}")
            print(f"   - 訊息: {result['message']}")
        else:
            print(f"❌ 添加失敗: {response.text}")
    
    except Exception as e:
        print(f"💥 添加錯誤: {e}")
    
    # 2. 測試搜索知識庫 (使用中文行業)
    search_data = {
        "action": "search_knowledge", 
        "query": "價格異議",
        "industry": "保險",
        "limit": 5
    }
    
    try:
        print("\n🔍 搜索知識庫...")
        response = requests.post(f"{base_url}/api/rag", json=search_data)
        print(f"搜索響應狀態: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            items = result['data']['items']
            total_count = result['data']['total_count']
            search_time = result['data']['search_time_ms']
            
            print(f"✅ 搜索成功！找到 {total_count} 個結果 (用時 {search_time}ms)")
            
            # 顯示所有結果
            for i, item in enumerate(items):
                print(f"\n📋 結果 {i+1}:")
                print(f"   🎯 相似度: {item['similarity_score']:.4f}")
                print(f"   📝 內容: {item['content'][:80]}...")
                print(f"   🏢 行業: {item['metadata']['industry']}")
                print(f"   📂 分類: {item['metadata']['category']}")
                print(f"   🏷️ 標籤: {item['metadata']['tags']}")
        else:
            print(f"❌ 搜索失敗: {response.text}")
    
    except Exception as e:
        print(f"💥 搜索錯誤: {e}")

    # 3. 測試不同的搜索詞
    search_terms = ["保險", "客戶", "異議", "價格"]
    
    for term in search_terms:
        try:
            print(f"\n🔍 搜索關鍵詞: '{term}'")
            search_data = {
                "action": "search_knowledge", 
                "query": term,
                "industry": "保險",
                "limit": 3
            }
            
            response = requests.post(f"{base_url}/api/rag", json=search_data)
            if response.status_code == 200:
                result = response.json()
                count = result['data']['total_count']
                print(f"   找到 {count} 個相關結果")
            else:
                print(f"   搜索失敗: {response.status_code}")
        except Exception as e:
            print(f"   錯誤: {e}")

if __name__ == "__main__":
    print("🚀 開始測試修復後的RAG系統...")
    test_fixed_rag_system()
    print("\n✅ 測試完成！")
