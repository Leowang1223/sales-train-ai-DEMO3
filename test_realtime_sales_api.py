#!/usr/bin/env python3
"""
即時銷售話術生成系統 - API測試腳本
測試商品上傳、分析和搜索功能
"""

import requests
import json
import os
from pathlib import Path

# API 基礎 URL
BASE_URL = "http://localhost:3000"

def test_product_upload():
    """測試商品上傳功能"""
    print("🔄 測試商品上傳功能...")

    # 創建測試檔案
    test_content = """
    商品名稱：AI智慧銷售助手
    價格：NT$ 9,999
    主要功能：
    1. 自動生成銷售話術
    2. 智慧客戶分析
    3. 即時對話模擬
    4. 銷售數據統計

    賣點：
    - 提升銷售效率80%
    - 減少訓練成本50%
    - 24小時可用
    - 多行業適用

    常見問題：
    Q: 支援哪些語言？
    A: 支援中文、英文等多種語言。

    Q: 如何部署？
    A: 支援雲端和本地部署。
    """

    # 將測試內容寫入檔案
    test_file_path = "test_product.txt"
    with open(test_file_path, "w", encoding="utf-8") as f:
        f.write(test_content)

    try:
        # 上傳檔案
        with open(test_file_path, "rb") as f:
            files = {"files": ("test_product.txt", f, "text/plain")}
            data = {"category": "technology"}

            response = requests.post(
                f"{BASE_URL}/api/product-upload",
                files=files,
                data=data
            )

        if response.status_code == 200:
            result = response.json()
            print("✅ 商品上傳成功!")
            print(f"處理了 {result.get('message', '未知數量')} 個檔案")

            if result.get('products'):
                product = result['products'][0]
                print(f"📦 商品資訊: {product.get('name', '未知')}")
                print(f"🏷️ 分類: {product.get('category', '未知')}")
                print(f"✨ 功能數量: {len(product.get('features', []))}")
                print(f"💎 賣點數量: {len(product.get('benefits', []))}")

                return product.get('id')
        else:
            print(f"❌ 上傳失敗: {response.status_code}")
            print(f"錯誤訊息: {response.text}")

    except Exception as e:
        print(f"❌ 請求錯誤: {str(e)}")
    finally:
        # 清理測試檔案
        if os.path.exists(test_file_path):
            os.remove(test_file_path)

    return None

def test_product_search(product_id=None):
    """測試商品搜索功能"""
    print("\n🔍 測試商品搜索功能...")

    test_queries = [
        "銷售助手",
        "AI智慧",
        "自動生成話術"
    ]

    for query in test_queries:
        try:
            response = requests.post(
                f"{BASE_URL}/api/product-search",
                json={
                    "query": query,
                    "limit": 3
                }
            )

            if response.status_code == 200:
                result = response.json()
                print(f"✅ 搜索 '{query}' 成功!")
                print(f"找到 {result.get('total', 0)} 個相關商品")

                if result.get('results'):
                    for i, product in enumerate(result['results'][:2]):
                        print(f"  {i+1}. {product.get('name', '未知')} (分數: {product.get('score', 0):.3f})")
            else:
                print(f"❌ 搜索 '{query}' 失敗: {response.status_code}")

        except Exception as e:
            print(f"❌ 搜索請求錯誤: {str(e)}")

def test_health_check():
    """測試系統健康狀態"""
    print("\n🏥 測試系統健康狀態...")

    try:
        response = requests.get(f"{BASE_URL}/api/product-upload")

        if response.status_code == 200:
            info = response.json()
            print("✅ API 健康檢查通過!")
            print(f"支援格式: {', '.join(info.get('supportedFormats', []))}")
            print(f"最大檔案大小: {info.get('maxFileSize', '未知')}")
        else:
            print(f"❌ 健康檢查失敗: {response.status_code}")

    except Exception as e:
        print(f"❌ 健康檢查請求錯誤: {str(e)}")

def main():
    """主測試函數"""
    print("🚀 即時銷售話術生成系統 - API測試")
    print("=" * 50)

    # 檢查開發伺服器是否運行
    try:
        response = requests.get(BASE_URL, timeout=5)
        if response.status_code != 200:
            print("❌ 開發伺服器未運行，請先執行: npm run dev")
            return
    except:
        print("❌ 無法連接到開發伺服器，請先執行: npm run dev")
        return

    # 執行測試
    test_health_check()
    product_id = test_product_upload()
    test_product_search(product_id)

    print("\n" + "=" * 50)
    print("🎉 API測試完成!")
    print("\n📝 使用說明:")
    print("1. 訪問 http://localhost:3000 查看主頁面")
    print("2. 訪問 http://localhost:3000/realtime-sales 體驗即時銷售話術生成")
    print("3. 在頁面中上傳商品檔案並開始銷售模擬")

if __name__ == "__main__":
    main()
