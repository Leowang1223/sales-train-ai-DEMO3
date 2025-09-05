import requests
import json

# 測試RAG系統的向量計算修復
base_url = "http://localhost:8000"

def test_rag_search():
    print("🔍 測試RAG搜索功能...")
    
    # 執行搜索測試
    search_data = {
        "query": "保險",
        "industry": "保險",
        "limit": 5
    }
    
    try:
        response = requests.post(f"{base_url}/search-rag", json=search_data)
        print(f"搜索響應狀態: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"搜索結果數量: {len(result.get('results', []))}")
            
            # 顯示前3個結果
            for i, item in enumerate(result.get('results', [])[:3]):
                print(f"\n結果 {i+1}:")
                print(f"  相似度: {item.get('similarity', 0):.4f}")
                print(f"  內容: {item.get('content', '')[:100]}...")
                print(f"  行業: {item.get('industry', '')}")
        else:
            print(f"搜索失敗: {response.text}")
    
    except Exception as e:
        print(f"搜索錯誤: {e}")

def test_vector_calculation():
    print("\n🧮 測試向量計算...")
    
    # 測試添加知識項目
    knowledge_data = {
        "content": "當客戶說「我已經有保險了」時，應該詢問現有保險的覆蓋範圍和保額",
        "industry": "保險",
        "category": "客戶異議處理",
        "tags": ["保險", "異議", "銷售技巧"]
    }
    
    try:
        response = requests.post(f"{base_url}/add-knowledge-rag", json=knowledge_data)
        print(f"添加知識狀態: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"知識添加成功，ID: {result.get('id')}")
        else:
            print(f"添加失敗: {response.text}")
    
    except Exception as e:
        print(f"添加錯誤: {e}")

if __name__ == "__main__":
    print("🚀 開始測試修復後的RAG系統...")
    test_vector_calculation()
    test_rag_search()
    print("\n✅ 測試完成！")
