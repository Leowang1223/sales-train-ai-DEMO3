#!/usr/bin/env python3
"""
即時銷售話術生成系統 - API測試腳本
測試商品上傳、搜索和銷售模擬功能
"""

import requests
import json
import time
from typing import Dict, Any

class RealtimeSalesTester:
    def __init__(self, base_url: str = "http://localhost:3000"):
        self.base_url = base_url
        self.session = requests.Session()

    def test_product_upload(self) -> Dict[str, Any]:
        """測試商品上傳API"""
        print("🔄 測試商品上傳API...")

        # 模擬商品資料
        test_product = {
            "name": "AI智能銷售助手",
            "description": "一款革命性的AI驅動銷售工具，能夠實時生成個性化銷售話術，提升銷售轉換率",
            "features": [
                "實時銷售話術生成",
                "客戶需求智能分析",
                "多語言支援",
                "銷售數據追蹤",
                "個性化推薦系統"
            ],
            "benefits": [
                "提升銷售效率300%",
                "降低新人培訓時間80%",
                "增加客戶滿意度95%",
                "支援24/7自動化銷售",
                "降低銷售成本50%"
            ],
            "price": 999,
            "category": "AI工具"
        }

        try:
            response = self.session.post(
                f"{self.base_url}/api/product-upload",
                json=test_product,
                headers={"Content-Type": "application/json"}
            )

            if response.status_code == 200:
                result = response.json()
                print("✅ 商品上傳成功")
                print(f"   商品ID: {result.get('productId', 'N/A')}")
                return result
            else:
                print(f"❌ 商品上傳失敗: {response.status_code}")
                print(f"   錯誤: {response.text}")
                return {}

        except Exception as e:
            print(f"❌ 商品上傳異常: {str(e)}")
            return {}

    def test_product_search(self, query: str = "AI銷售工具") -> Dict[str, Any]:
        """測試商品搜索API"""
        print(f"🔄 測試商品搜索API (查詢: {query})...")

        try:
            response = self.session.post(
                f"{self.base_url}/api/product-search",
                json={"query": query, "limit": 5},
                headers={"Content-Type": "application/json"}
            )

            if response.status_code == 200:
                result = response.json()
                print("✅ 商品搜索成功")
                if result.get("success") and result.get("results"):
                    print(f"   找到 {len(result['results'])} 個相關商品")
                    for i, product in enumerate(result["results"][:3]):
                        print(f"   {i+1}. {product.get('name', '未知商品')}")
                else:
                    print("   未找到相關商品")
                return result
            else:
                print(f"❌ 商品搜索失敗: {response.status_code}")
                print(f"   錯誤: {response.text}")
                return {}

        except Exception as e:
            print(f"❌ 商品搜索異常: {str(e)}")
            return {}

    def test_sales_simulation(self) -> Dict[str, Any]:
        """測試銷售模擬API"""
        print("🔄 測試銷售模擬API...")

        # 模擬銷售對話
        simulation_data = {
            "productId": "test-product-001",
            "customerMessage": "我想了解一下這個AI銷售工具的具體功能",
            "conversationHistory": [
                {
                    "role": "assistant",
                    "content": "您好！我是AI銷售助理，很高興為您介紹我們的產品。",
                    "timestamp": "2024-01-01T10:00:00Z"
                }
            ]
        }

        try:
            response = self.session.post(
                f"{self.base_url}/api/sales-simulation",
                json=simulation_data,
                headers={"Content-Type": "application/json"}
            )

            if response.status_code == 200:
                result = response.json()
                print("✅ 銷售模擬成功")
                if result.get("response"):
                    print(f"   AI回覆: {result['response'][:100]}...")
                if result.get("suggestions"):
                    print(f"   生成 {len(result['suggestions'])} 個建議")
                return result
            else:
                print(f"❌ 銷售模擬失敗: {response.status_code}")
                print(f"   錯誤: {response.text}")
                return {}

        except Exception as e:
            print(f"❌ 銷售模擬異常: {str(e)}")
            return {}

    def run_full_test(self) -> bool:
        """運行完整測試流程"""
        print("🚀 開始即時銷售話術生成系統測試")
        print("=" * 50)

        # 測試1: 商品上傳
        upload_result = self.test_product_upload()
        if not upload_result.get("success"):
            print("❌ 商品上傳測試失敗，跳過後續測試")
            return False

        time.sleep(2)  # 等待數據處理

        # 測試2: 商品搜索
        search_result = self.test_product_search()
        if not search_result.get("success"):
            print("⚠️ 商品搜索測試失敗，但繼續測試")

        time.sleep(1)

        # 測試3: 銷售模擬
        simulation_result = self.test_sales_simulation()
        if not simulation_result.get("success"):
            print("⚠️ 銷售模擬測試失敗")

        print("=" * 50)
        print("✅ 測試完成")

        # 總結
        success_count = sum([
            1 if upload_result.get("success") else 0,
            1 if search_result.get("success") else 0,
            1 if simulation_result.get("success") else 0
        ])

        print(f"測試結果: {success_count}/3 通過")

        return success_count >= 2  # 至少2個測試通過

def main():
    """主函數"""
    tester = RealtimeSalesTester()

    # 檢查服務器是否運行
    try:
        response = requests.get("http://localhost:3000", timeout=5)
        if response.status_code != 200:
            print("❌ Next.js服務器未運行，請先執行: npm run dev")
            return
    except:
        print("❌ 無法連接到Next.js服務器，請確保服務器正在運行")
        return

    # 運行測試
    success = tester.run_full_test()

    if success:
        print("\n🎉 即時銷售話術生成系統測試通過！")
        print("您現在可以通過以下方式使用系統:")
        print("1. 訪問 http://localhost:3000")
        print("2. 點擊「即時銷售話術生成」按鈕")
        print("3. 上傳商品資料或搜索現有商品")
        print("4. 開始銷售模擬對話")
    else:
        print("\n⚠️ 部分測試失敗，請檢查API端點和配置")

if __name__ == "__main__":
    main()
