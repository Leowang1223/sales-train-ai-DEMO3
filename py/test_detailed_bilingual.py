#!/usr/bin/env python3
"""
詳細的雙語RAG系統測試
測試中英文轉換功能是否正常運作
"""

import requests
import json
import time

API_BASE = "http://localhost:3000/api/rag"

def test_language_conversion():
    """測試語言轉換功能"""
    print("🔄 測試語言轉換功能...")
    
    # 測試1: 添加中文知識並用英文搜索
    print("\n📝 測試1: 添加中文知識")
    chinese_data = {
        "action": "add_knowledge",
        "content": "客戶對價格有異議時，說：「我理解您的關切，讓我為您分析一下投資回報率...」",
        "industry": "保險",
        "category": "價格異議處理", 
        "tags": ["價格", "異議", "客戶溝通"]
    }
    
    response = requests.post(API_BASE, json=chinese_data)
    if response.status_code == 200:
        chinese_id = response.json().get('id')
        print(f"   ✅ 中文知識添加成功: {chinese_id}")
    else:
        print(f"   ❌ 添加失敗: {response.status_code}")
        return
    
    # 測試2: 添加英文知識
    print("\n📝 測試2: 添加英文知識")
    english_data = {
        "action": "add_knowledge", 
        "content": "When customer objects to price, say: 'I understand your concern. Let me show you the ROI analysis...'",
        "industry": "insurance",
        "category": "price objection handling",
        "tags": ["price", "objection", "customer communication"]
    }
    
    response = requests.post(API_BASE, json=english_data)
    if response.status_code == 200:
        english_id = response.json().get('id')
        print(f"   ✅ 英文知識添加成功: {english_id}")
    else:
        print(f"   ❌ 添加失敗: {response.status_code}")
        return
    
    time.sleep(1)  # 讓索引更新
    
    # 測試3: 中文搜索（應該找到兩個項目）
    print("\n🔍 測試3: 中文搜索 'price objection' in '保險'")
    search_data = {
        "action": "search_knowledge",
        "query": "price objection",
        "industry": "保險",
        "limit": 5
    }
    
    response = requests.post(API_BASE, json=search_data)
    if response.status_code == 200:
        result = response.json()
        if result['success']:
            data = result['data']
            print(f"   找到 {data['total_count']} 個結果 (用時 {data['search_time_ms']}ms)")
            for i, item in enumerate(data['items'][:3]):
                print(f"   結果 {i+1}: 行業={item['metadata']['industry']}, 分數={item['similarity_score']:.3f}")
                print(f"   內容: {item['content'][:50]}...")
        else:
            print(f"   ❌ 搜索失敗: {result['message']}")
    else:
        print(f"   ❌ 搜索失敗: {response.status_code}")
    
    # 測試4: 英文搜索（應該找到兩個項目）
    print("\n🔍 測試4: 英文搜索 '價格異議' in 'insurance'")
    search_data = {
        "action": "search_knowledge",
        "query": "價格異議",
        "industry": "insurance", 
        "limit": 5
    }
    
    response = requests.post(API_BASE, json=search_data)
    if response.status_code == 200:
        result = response.json()
        if result['success']:
            data = result['data']
            print(f"   找到 {data['total_count']} 個結果 (用時 {data['search_time_ms']}ms)")
            for i, item in enumerate(data['items'][:3]):
                print(f"   結果 {i+1}: 行業={item['metadata']['industry']}, 分數={item['similarity_score']:.3f}")
                print(f"   內容: {item['content'][:50]}...")
        else:
            print(f"   ❌ 搜索失敗: {result['message']}")
    else:
        print(f"   ❌ 搜索失敗: {response.status_code}")
    
    # 測試5: 混合語言搜索
    print("\n🔍 測試5: 混合語言搜索 'customer 價格 ROI'")
    search_data = {
        "action": "search_knowledge",
        "query": "customer 價格 ROI",
        "industry": "保險",
        "limit": 5
    }
    
    response = requests.post(API_BASE, json=search_data)
    if response.status_code == 200:
        result = response.json()
        if result['success']:
            data = result['data']
            print(f"   找到 {data['total_count']} 個結果 (用時 {data['search_time_ms']}ms)")
            for i, item in enumerate(data['items'][:3]):
                print(f"   結果 {i+1}: 行業={item['metadata']['industry']}, 分數={item['similarity_score']:.3f}")
                print(f"   內容: {item['content'][:50]}...")
        else:
            print(f"   ❌ 搜索失敗: {result['message']}")
    else:
        print(f"   ❌ 搜索失敗: {response.status_code}")

def test_industry_conversion():
    """測試行業轉換功能"""
    print("\n🏢 測試行業轉換功能...")
    
    industries_to_test = [
        ("保險", "insurance"),
        ("銀行", "banking"), 
        ("房地產", "real estate"),
        ("零售", "retail")
    ]
    
    for zh_industry, en_industry in industries_to_test:
        print(f"\n   測試: {zh_industry} ↔ {en_industry}")
        
        # 添加中文行業知識
        data = {
            "action": "add_knowledge",
            "content": f"{zh_industry}行業的專業知識內容",
            "industry": zh_industry,
            "category": "專業知識",
            "tags": ["專業", "知識"]
        }
        
        response = requests.post(API_BASE, json=data)
        if response.status_code == 200:
            print(f"     ✅ {zh_industry} 知識添加成功")
        else:
            print(f"     ❌ {zh_industry} 添加失敗")
            continue
            
        # 用英文行業名稱搜索
        search_data = {
            "action": "search_knowledge",
            "query": "專業知識",
            "industry": en_industry,
            "limit": 3
        }
        
        response = requests.post(API_BASE, json=search_data)
        if response.status_code == 200:
            result = response.json()
            if result['success']:
                data = result['data']
                if data['total_count'] > 0:
                    print(f"     ✅ 跨語言搜索成功: 找到 {data['total_count']} 個結果")
                else:
                    print(f"     ⚠️  跨語言搜索無結果")
            else:
                print(f"     ❌ 搜索失敗: {result['message']}")
        else:
            print(f"     ❌ 搜索失敗: {response.status_code}")

if __name__ == "__main__":
    print("🌍 開始詳細的雙語RAG系統測試...")
    test_language_conversion()
    test_industry_conversion()
    print("\n🎉 測試完成！")
