#!/usr/bin/env python3
"""
直接測試語言轉換器API
"""

import requests
import json

def test_language_converter_api():
    """測試語言轉換器API端點"""
    print("🧪 測試語言轉換器API...")
    
    # 創建一個簡單的API端點來測試語言轉換器
    test_data = {
        "action": "test_language_converter",
        "text": "price objection"
    }
    
    response = requests.post("http://localhost:3000/api/rag", json=test_data)
    print(f"狀態: {response.status_code}")
    print(f"響應: {response.text}")

if __name__ == "__main__":
    test_language_converter_api()
