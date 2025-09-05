#!/usr/bin/env python3
"""
快速測試 RAG 搜索功能
"""

import requests
import json

def test_search_with_different_thresholds():
    """測試不同相似度閾值的搜索效果"""
    
    base_url = "http://localhost:3000"
    queries = [
        ("保險", "insurance"),
        ("產品演示", "technology"),
        ("成本", "manufacturing"),
        ("房地產", "real_estate")
    ]
    
    thresholds = [0.1, 0.3, 0.5, 0.7, 0.9]
    
    for query, industry in queries:
        print(f"\n🔍 測試查詢: '{query}' (行業: {industry})")
        print("-" * 50)
        
        for threshold in thresholds:
            try:
                payload = {
                    "action": "search",
                    "query": query,
                    "industry": industry,
                    "limit": 3,
                    "similarity_threshold": threshold
                }
                
                response = requests.post(
                    f"{base_url}/api/rag-system",
                    json=payload,
                    headers={"Content-Type": "application/json"}
                )
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get("success"):
                        result = data["result"]
                        print(f"  閾值 {threshold}: 找到 {result['total_count']} 個結果")
                        
                        for i, item in enumerate(result["items"][:1], 1):  # 只顯示第一個結果
                            score = item['metadata'].get('effectiveness_score', 0)
                            print(f"    {i}. {item['content'][:60]}... (分數: {score:.3f})")
                    else:
                        print(f"  閾值 {threshold}: 搜索失敗 - {data.get('error', '未知錯誤')}")
                else:
                    print(f"  閾值 {threshold}: HTTP錯誤 {response.status_code}")
                    
            except Exception as e:
                print(f"  閾值 {threshold}: 異常 - {e}")

def test_direct_content_search():
    """測試直接內容搜索"""
    print("\n🎯 直接內容搜索測試")
    print("=" * 50)
    
    base_url = "http://localhost:3000"
    
    # 先獲取當前所有知識
    try:
        response = requests.get(f"{base_url}/api/rag-system?action=status")
        if response.status_code == 200:
            data = response.json()
            print(f"系統狀態: {data}")
    except Exception as e:
        print(f"獲取狀態失敗: {e}")
    
    # 測試簡單關鍵詞
    simple_queries = ["保險", "客戶", "銷售", "話術", "開場"]
    
    for query in simple_queries:
        try:
            payload = {
                "action": "search",
                "query": query,
                "industry": "insurance",
                "limit": 2,
                "similarity_threshold": 0.1  # 使用很低的閾值
            }
            
            response = requests.post(
                f"{base_url}/api/rag-system",
                json=payload,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    result = data["result"]
                    print(f"\n查詢 '{query}': 找到 {result['total_count']} 個結果")
                    for item in result["items"]:
                        score = item['metadata'].get('effectiveness_score', 0)
                        print(f"  - {item['content'][:80]}... (分數: {score:.3f})")
                else:
                    print(f"查詢 '{query}' 失敗: {data.get('error', '未知錯誤')}")
            else:
                print(f"查詢 '{query}' HTTP錯誤: {response.status_code}")
                
        except Exception as e:
            print(f"查詢 '{query}' 異常: {e}")

if __name__ == "__main__":
    print("🧪 RAG 搜索功能調試測試")
    print("=" * 60)
    
    test_search_with_different_thresholds()
    test_direct_content_search()
