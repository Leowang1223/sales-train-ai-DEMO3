#!/usr/bin/env python3
"""
測試增強版情境模擬API
"""

import requests
import json

def test_enhanced_simulation():
    """測試增強版情境模擬"""
    print("🎭 測試增強版情境模擬...")
    
    API_BASE = "http://localhost:3000/api/structured-ai"
    
    # 測試不同客戶類型的模擬
    customer_types = [
        {
            "type": "resistant", 
            "description": "抗拒型客戶",
            "scenario": "推銷保險產品給對銷售有防備心的客戶"
        },
        {
            "type": "busy",
            "description": "忙碌型客戶", 
            "scenario": "向時間有限的企業主推銷商業保險"
        },
        {
            "type": "social",
            "description": "社交型客戶",
            "scenario": "與喜歡聊天的客戶建立關係並推銷產品"
        }
    ]
    
    for customer in customer_types:
        print(f"\n🎯 測試 {customer['description']} 模擬...")
        
        test_data = {
            "message": f"開始銷售情境模擬：{customer['scenario']}",
            "industry": "insurance",
            "slsFunction": "simulation",
            "conversationId": f"test_{customer['type']}_simulation"
        }
        
        try:
            response = requests.post(API_BASE, json=test_data, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                print(f"   ✅ {customer['description']} 模擬啟動成功")
                
                # 檢查響應是否包含真實客戶行為的描述
                content = result.get('content', '').lower()
                behavior_keywords = ['偏題', '拒絕', '不配合', '抗拒', '急躁', '懷疑']
                found_behaviors = [kw for kw in behavior_keywords if kw in content]
                
                if found_behaviors:
                    print(f"   🎭 檢測到真實行為特徵: {', '.join(found_behaviors)}")
                else:
                    print(f"   ⚠️  未檢測到明顯的真實行為特徵")
                
                # 顯示部分響應內容
                preview = result.get('content', '')[:200] + '...' if len(result.get('content', '')) > 200 else result.get('content', '')
                print(f"   📝 響應預覽: {preview}")
                
            else:
                print(f"   ❌ {customer['description']} 模擬失敗: {response.status_code}")
                print(f"   錯誤: {response.text}")
                
        except requests.exceptions.RequestException as e:
            print(f"   ❌ 請求失敗: {e}")
        except Exception as e:
            print(f"   ❌ 未知錯誤: {e}")

if __name__ == "__main__":
    test_enhanced_simulation()
