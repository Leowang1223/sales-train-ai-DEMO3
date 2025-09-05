#!/usr/bin/env python3
"""
使用更詳細的日誌來調試雙語轉換
"""

import requests
import json

def debug_bilingual_search():
    """調試雙語搜索"""
    print("🔍 調試雙語搜索過程...")
    
    # 首先添加一個簡單的測試項目
    print("\n📝 添加測試項目...")
    add_data = {
        "action": "add_knowledge",
        "content": "價格異議處理：理解客戶關切",
        "industry": "保險",
        "category": "銷售技巧",
        "tags": ["價格", "異議"]
    }
    
    response = requests.post("http://localhost:3000/api/rag", json=add_data)
    if response.status_code == 200:
        print("   ✅ 測試項目添加成功")
    else:
        print(f"   ❌ 添加失敗: {response.status_code} - {response.text}")
        return
    
    # 測試英文搜索，看看日誌
    print("\n🔍 測試英文搜索 'price objection'...")
    search_data = {
        "action": "search_knowledge", 
        "query": "price objection",
        "industry": "保險",
        "limit": 3
    }
    
    response = requests.post("http://localhost:3000/api/rag", json=search_data)
    print(f"響應狀態: {response.status_code}")
    print(f"響應內容: {response.text}")

if __name__ == "__main__":
    debug_bilingual_search()
