import requests
import json

# 測試Next.js RAG系統API
base_url = "http://localhost:3000"

def test_nextjs_rag_system():
    print("🔍 測試Next.js RAG系統...")
    
    # 測試添加知識項目
    add_data = {
        "action": "add_knowledge",
        "content": "當客戶說「我已經有保險了」時，應該詢問現有保險的覆蓋範圍和保額",
        "industry": "保險",
        "category": "客戶異議處理",
        "tags": ["保險", "異議", "銷售技巧"]
    }
    
    try:
        print("📝 添加知識項目...")
        response = requests.post(f"{base_url}/api/rag", json=add_data)
        print(f"添加響應狀態: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ 知識添加成功: {result}")
        else:
            print(f"❌ 添加失敗: {response.text}")
    
    except Exception as e:
        print(f"💥 添加錯誤: {e}")
    
    # 測試搜索知識庫
    search_data = {
        "action": "search_knowledge", 
        "query": "保險",
        "industry": "保險",
        "limit": 5
    }
    
    try:
        print("\n🔍 搜索知識庫...")
        response = requests.post(f"{base_url}/api/rag", json=search_data)
        print(f"搜索響應狀態: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            
            # 檢查正確的響應格式
            if 'data' in result and 'items' in result['data']:
                items = result['data']['items']
                total_count = result['data'].get('total_count', len(items))
                search_time = result['data'].get('search_time_ms', 0)
                
                print(f"✅ 搜索成功！找到 {total_count} 個結果 (用時 {search_time}ms)")
                
                # 顯示前3個結果
                for i, item in enumerate(items[:3]):
                    print(f"\n📋 結果 {i+1}:")
                    print(f"  🎯 相似度: {item.get('similarity_score', 0):.4f}")
                    print(f"  📝 內容: {item.get('content', '')[:100]}...")
                    print(f"  🏢 行業: {item.get('metadata', {}).get('industry', '')}")
                    print(f"  📂 分類: {item.get('metadata', {}).get('category', '')}")
                    print(f"  🏷️ 標籤: {item.get('metadata', {}).get('tags', [])}")
            else:
                print("❌ 響應格式不正確")
                print(f"完整響應: {result}")
        else:
            print(f"❌ 搜索失敗: {response.text}")
    
    except Exception as e:
        print(f"💥 搜索錯誤: {e}")

    # 測試獲取統計信息
    stats_data = {
        "action": "get_stats"
    }
    
    try:
        print("\n📊 獲取RAG統計...")
        response = requests.post(f"{base_url}/api/rag", json=stats_data)
        print(f"統計響應狀態: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"📈 RAG統計信息: {result}")
        else:
            print(f"❌ 獲取統計失敗: {response.text}")
    
    except Exception as e:
        print(f"💥 統計錯誤: {e}")

if __name__ == "__main__":
    print("🚀 開始測試Next.js RAG系統...")
    test_nextjs_rag_system()
    print("\n✅ 測試完成！")
