#!/usr/bin/env python3
"""
直接測試語言轉換器的分詞效果
"""

import requests
import json

def test_bilingual_vector_generation():
    """測試雙語向量生成"""
    print("🔬 測試雙語向量生成...")
    
    # 添加一個測試項目，並立即搜索它
    print("\n📝 添加測試項目...")
    add_data = {
        "action": "add_knowledge",
        "content": "當客戶對價格提出異議時，應該說：我理解您的考慮，讓我為您分析投資回報。",
        "industry": "保險",
        "category": "價格異議處理",
        "tags": ["價格", "異議", "客戶溝通"]
    }
    
    response = requests.post("http://localhost:3000/api/rag", json=add_data)
    if response.status_code == 200:
        result = response.json()
        print(f"   ✅ 添加成功: {result}")
    else:
        print(f"   ❌ 添加失敗: {response.status_code}")
        return
    
    # 現在用不同的搜索詞測試
    test_queries = [
        "價格異議",
        "price objection",
        "異議處理",
        "objection handling",
        "客戶溝通",
        "customer communication",
        "投資回報",
        "investment return"
    ]
    
    for query in test_queries:
        print(f"\n🔍 搜索: '{query}'")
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
                if data['total_count'] > 0:
                    print(f"   ✅ 找到 {data['total_count']} 個結果，最高分: {data['items'][0]['similarity_score']:.3f}")
                else:
                    print(f"   ❌ 無結果")
            else:
                print(f"   ❌ 搜索失敗: {result['message']}")
        else:
            print(f"   ❌ 請求失敗: {response.status_code}")

if __name__ == "__main__":
    test_bilingual_vector_generation()
