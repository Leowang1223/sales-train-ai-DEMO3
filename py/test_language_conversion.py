#!/usr/bin/env python3
"""
測試語言轉換器的分詞和匹配過程
"""

import requests
import json

def test_language_converter():
    """測試語言轉換器API"""
    print("🧪 測試語言轉換器...")
    
    # 測試數據
    test_queries = [
        "price objection",
        "價格異議", 
        "customer service",
        "客戶服務",
        "insurance ROI",
        "保險投資回報"
    ]
    
    for query in test_queries:
        print(f"\n🔍 測試查詢: '{query}'")
        
        # 測試搜索，看看內部處理邏輯
        search_data = {
            "action": "search_knowledge",
            "query": query,
            "industry": "保險",
            "limit": 3
        }
        
        response = requests.post("http://localhost:3000/api/rag", json=search_data)
        if response.status_code == 200:
            result = response.json()
            if result['success']:
                data = result['data']
                print(f"   ✅ 找到 {data['total_count']} 個結果")
                # 顯示第一個結果的詳細信息
                if data['items']:
                    item = data['items'][0]
                    print(f"   📄 最佳匹配: {item['content'][:60]}...")
                    print(f"   🏷️  標籤: {item['metadata']['tags']}")
                    print(f"   📊 相似度: {item['similarity_score']:.3f}")
            else:
                print(f"   ❌ 搜索失敗: {result['message']}")
        else:
            print(f"   ❌ 請求失敗: {response.status_code}")

if __name__ == "__main__":
    test_language_converter()
