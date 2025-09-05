#!/usr/bin/env python3
"""
RAG 搜索算法調試工具
直接測試向量相似度計算
"""

import requests
import json

def debug_search_algorithm():
    """調試搜索算法"""
    
    # 先測試一個更全面的搜索請求
    base_url = "http://localhost:3000"
    
    try:
        # 1. 獲取系統統計
        response = requests.get(f"{base_url}/api/rag-system?action=status")
        if response.status_code == 200:
            data = response.json()
            print("📊 系統統計:")
            if 'status' in data and 'stats' in data['status']:
                stats = data['status']['stats']
                print(f"   總項目數: {stats.get('total_items', 0)}")
                print(f"   行業數量: {stats.get('industries', 0)}")
                print(f"   向量快取: {stats.get('vector_cache_size', 0)}")
                print(f"   行業分佈: {stats.get('industry_breakdown', {})}")
        
        # 2. 嘗試健康檢查
        print("\n🔍 健康檢查:")
        response = requests.get(f"{base_url}/api/rag-system?action=health")
        if response.status_code == 200:
            data = response.json()
            print(f"   健康狀態: {data}")
        
        # 3. 測試搜索，先用最寬鬆的條件
        print("\n🎯 寬鬆搜索測試:")
        test_queries = [
            {"query": "保險", "industry": "insurance", "threshold": 0.0},
            {"query": "客戶", "industry": "insurance", "threshold": 0.0},
            {"query": "a", "industry": "insurance", "threshold": 0.0},  # 單字符
            {"query": "的", "industry": "insurance", "threshold": 0.0},  # 常見字
        ]
        
        for test in test_queries:
            payload = {
                "action": "search",
                "query": test["query"],
                "industry": test["industry"],
                "limit": 5,
                "similarity_threshold": test["threshold"]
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
                    print(f"   查詢 '{test['query']}': {result['total_count']} 個結果 (耗時: {result['search_time_ms']}ms)")
                    
                    for i, item in enumerate(result["items"][:2], 1):
                        score = item['metadata'].get('effectiveness_score', 0)
                        print(f"     {i}. {item['content'][:50]}... (分數: {score:.6f})")
                else:
                    print(f"   查詢 '{test['query']}' 失敗: {data.get('error', '未知錯誤')}")
            else:
                print(f"   查詢 '{test['query']}' HTTP錯誤: {response.status_code}")
                print(f"   回應: {response.text}")
        
        # 4. 嘗試不指定行業的搜索
        print("\n🌐 跨行業搜索測試:")
        for industry in ["insurance", "technology", "manufacturing", "real_estate"]:
            payload = {
                "action": "search",
                "query": "客戶",
                "industry": industry,
                "limit": 2,
                "similarity_threshold": 0.0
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
                    print(f"   {industry}: {result['total_count']} 個結果")
                else:
                    print(f"   {industry}: 搜索失敗")
            else:
                print(f"   {industry}: HTTP錯誤 {response.status_code}")
                
    except Exception as e:
        print(f"調試過程中發生錯誤: {e}")

def test_add_and_immediate_search():
    """測試添加後立即搜索"""
    print("\n🧪 添加並立即搜索測試:")
    
    base_url = "http://localhost:3000"
    
    # 添加一個簡單的測試項目
    test_knowledge = {
        "action": "add_knowledge",
        "content": "這是一個測試用的保險銷售話術範例，包含客戶服務和產品介紹。",
        "metadata": {
            "industry": "insurance",
            "category": "script",
            "tags": ["測試", "保險", "話術"],
            "source": "test_data",
            "effectiveness_score": 0.95
        }
    }
    
    try:
        # 添加測試知識
        response = requests.post(
            f"{base_url}/api/rag-system",
            json=test_knowledge,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get("success"):
                print("✅ 測試知識添加成功")
                
                # 立即搜索
                search_payload = {
                    "action": "search",
                    "query": "測試",
                    "industry": "insurance",
                    "limit": 3,
                    "similarity_threshold": 0.0
                }
                
                search_response = requests.post(
                    f"{base_url}/api/rag-system",
                    json=search_payload,
                    headers={"Content-Type": "application/json"}
                )
                
                if search_response.status_code == 200:
                    search_data = search_response.json()
                    if search_data.get("success"):
                        result = search_data["result"]
                        print(f"🔍 搜索結果: {result['total_count']} 個項目")
                        for item in result["items"]:
                            print(f"   - {item['content'][:60]}...")
                    else:
                        print(f"❌ 搜索失敗: {search_data.get('error')}")
                else:
                    print(f"❌ 搜索HTTP錯誤: {search_response.status_code}")
            else:
                print(f"❌ 添加失敗: {data.get('error')}")
        else:
            print(f"❌ 添加HTTP錯誤: {response.status_code}")
            
    except Exception as e:
        print(f"❌ 測試過程中發生錯誤: {e}")

if __name__ == "__main__":
    print("🔧 RAG 搜索算法深度調試")
    print("=" * 60)
    
    debug_search_algorithm()
    test_add_and_immediate_search()
