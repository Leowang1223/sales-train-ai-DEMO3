#!/usr/bin/env python3
"""
檢查 RAG API 響應格式
"""

import requests
import json

API_BASE = "http://localhost:3000/api/rag"

def check_api_response():
    """檢查API響應格式"""
    print("🔍 檢查RAG API響應格式...")
    
    # 添加測試數據
    print("\n📝 添加測試數據...")
    add_data = {
        "action": "add_knowledge",
        "content": "測試內容：客戶價格異議處理技巧",
        "industry": "保險",
        "category": "客戶異議處理",
        "tags": ["價格", "異議"]
    }
    
    response = requests.post(API_BASE, json=add_data)
    print(f"添加響應狀態: {response.status_code}")
    print(f"添加響應內容: {response.text}")
    
    # 搜索測試
    print("\n🔍 搜索測試...")
    search_data = {
        "action": "search_knowledge",
        "query": "價格異議",
        "industry": "保險",
        "limit": 3
    }
    
    response = requests.post(API_BASE, json=search_data)
    print(f"搜索響應狀態: {response.status_code}")
    print(f"搜索響應內容: {response.text}")
    
    if response.status_code == 200:
        try:
            results = response.json()
            print("\n📊 解析後的結果:")
            print(json.dumps(results, indent=2, ensure_ascii=False))
        except Exception as e:
            print(f"JSON解析錯誤: {e}")

if __name__ == "__main__":
    check_api_response()
