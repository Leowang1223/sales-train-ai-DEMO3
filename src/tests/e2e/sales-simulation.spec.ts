// RAG 端到端測試
import { test, expect } from '@playwright/test';

test.describe('Sales Simulation System E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/sales-simulation');
  });

  test('should complete a full simulation workflow', async ({ page }) => {
    // 1. 檢查頁面載入
    await expect(page.locator('h1')).toContainText('銷售技術情境模擬系統');

    // 2. 上傳測試文檔
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles([{
      name: 'test-product.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('這是一個測試產品文檔。產品具有高性能、易用性和良好的客戶支援。'),
    }]);

    // 等待文檔處理完成
    await expect(page.locator('text=已上傳: 1 個文檔')).toBeVisible();

    // 3. 選擇客戶檔案
    await page.selectOption('select', { label: 'CTO - Technology Industry' });
    
    // 4. 開始模擬
    await page.click('button:has-text("開始模擬")');
    
    // 確認模擬已開始
    await expect(page.locator('text=CTO')).toBeVisible();
    await expect(page.locator('button:has-text("結束模擬")')).toBeVisible();

    // 5. 選擇銷售技巧
    await page.click('input[value="SLS"]');

    // 6. 發送第一個訊息
    const messageInput = page.locator('textarea[placeholder*="銷售話術"]');
    await messageInput.fill('您好，我是ABC軟體的顧問。聽說貴公司正在快速擴張，技術團隊管理應該是個挑戰吧？');
    
    await page.click('button:has-text("發送訊息")');

    // 7. 等待客戶回應
    await expect(page.locator('text=客戶正在思考')).toBeVisible();
    await expect(page.locator('.bg-white.mr-8.border')).toBeVisible({ timeout: 10000 });

    // 8. 檢查話術分析
    await expect(page.locator('text=話術分析')).toBeVisible();
    await expect(page.locator('text=效果:')).toBeVisible();

    // 9. 檢查下一步建議
    await expect(page.locator('text=下一步建議')).toBeVisible();

    // 10. 發送第二個訊息
    await messageInput.fill('您目前的技術架構是如何設計的？在擴張過程中遇到了哪些具體的技術挑戰？');
    await page.click('button:has-text("發送訊息")');

    // 等待第二輪回應
    await expect(page.locator('.bg-white.mr-8.border').nth(1)).toBeVisible({ timeout: 10000 });

    // 11. 檢查統計信息
    await expect(page.locator('text=對話輪次: 2')).toBeVisible();

    // 12. 結束模擬
    await page.click('button:has-text("結束模擬")');
    await expect(page.locator('button:has-text("開始模擬")')).toBeVisible();
  });

  test('should handle different sales techniques', async ({ page }) => {
    // 選擇客戶並開始模擬
    await page.selectOption('select', { index: 1 });
    await page.click('button:has-text("開始模擬")');

    const techniques = [
      { value: 'AIDA', message: '您知道嗎？我們最近幫助一家類似的公司提升了30%的效率...' },
      { value: 'SPIN', message: '請問您目前的營運流程是怎樣的？' },
      { value: 'FAB', message: '我們的系統具有自動化功能，這比傳統方式節省80%時間，為您節省成本。' },
    ];

    for (const technique of techniques) {
      // 選擇技巧
      await page.click(`input[value="${technique.value}"]`);
      
      // 發送訊息
      await page.fill('textarea[placeholder*="銷售話術"]', technique.message);
      await page.click('button:has-text("發送訊息")');
      
      // 等待回應
      await page.waitForSelector('.bg-white.mr-8.border', { timeout: 10000 });
      
      // 檢查技巧標籤
      await expect(page.locator(`text=${technique.value}`)).toBeVisible();
    }
  });

  test('should handle file upload errors', async ({ page }) => {
    // 嘗試上傳不支援的文件類型
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles([{
      name: 'test.exe',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('fake executable'),
    }]);

    // 應該顯示錯誤訊息
    await expect(page.locator('text=不支援的文件類型')).toBeVisible({ timeout: 5000 });
  });

  test('should display RAG search results', async ({ page }) => {
    // 上傳文檔
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles([{
      name: 'product-info.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('產品特色：高性能處理器、雲端同步、24小時客戶支援、企業級安全、API整合功能。'),
    }]);

    // 等待上傳完成
    await expect(page.locator('text=已上傳: 1 個文檔')).toBeVisible();

    // 開始模擬
    await page.selectOption('select', { index: 0 });
    await page.click('button:has-text("開始模擬")');

    // 發送與產品相關的訊息
    await page.fill('textarea[placeholder*="銷售話術"]', '能否介紹一下您們產品的主要功能和特色？');
    await page.click('button:has-text("發送訊息")');

    // 檢查 RAG 結果
    await expect(page.locator('text=相關文檔片段')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=信心度:')).toBeVisible();
  });

  test('should reset simulation correctly', async ({ page }) => {
    // 開始模擬
    await page.selectOption('select', { index: 0 });
    await page.click('button:has-text("開始模擬")');

    // 發送一些訊息
    await page.fill('textarea[placeholder*="銷售話術"]', '測試訊息');
    await page.click('button:has-text("發送訊息")');
    
    await page.waitForSelector('.bg-white.mr-8.border');

    // 重置模擬
    await page.click('button:has-text("重置")');

    // 確認重置成功
    await expect(page.locator('button:has-text("開始模擬")')).toBeVisible();
    await expect(page.locator('text=對話輪次: 0')).toBeVisible();
    await expect(page.locator('.bg-blue-100')).not.toBeVisible();
  });

  test('should navigate to demo page', async ({ page }) => {
    await page.goto('/sales-simulation/demo');
    
    await expect(page.locator('h1')).toContainText('銷售技術情境模擬系統');
    await expect(page.locator('text=開始模擬訓練')).toBeVisible();
    await expect(page.locator('text=SLS (直線銷售)')).toBeVisible();
    await expect(page.locator('text=AIDA')).toBeVisible();
    await expect(page.locator('text=SPIN')).toBeVisible();
    
    // 點擊開始模擬按鈕
    await page.click('text=開始模擬訓練');
    await expect(page).toHaveURL('/sales-simulation');
  });

  test('should handle network errors gracefully', async ({ page }) => {
    // 攔截網路請求並模擬錯誤
    await page.route('/api/dialogue', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: '服務器錯誤' }),
      });
    });

    // 開始模擬
    await page.selectOption('select', { index: 0 });
    await page.click('button:has-text("開始模擬")');

    // 嘗試發送訊息
    await page.fill('textarea[placeholder*="銷售話術"]', '測試訊息');
    await page.click('button:has-text("發送訊息")');

    // 檢查錯誤處理
    await expect(page.locator('text=服務器錯誤')).toBeVisible({ timeout: 5000 });
  });

  test('should validate input constraints', async ({ page }) => {
    // 嘗試不選擇客戶就開始模擬
    await page.click('button:has-text("開始模擬")');
    // 按鈕應該保持禁用狀態或顯示錯誤

    // 開始正常模擬
    await page.selectOption('select', { index: 0 });
    await page.click('button:has-text("開始模擬")');

    // 嘗試發送空白訊息
    await page.click('button:has-text("發送訊息")');
    // 按鈕應該保持禁用狀態

    // 發送正常訊息
    await page.fill('textarea[placeholder*="銷售話術"]', '測試訊息');
    await expect(page.locator('button:has-text("發送訊息")')).toBeEnabled();
  });
});

// 效能測試
test.describe('Performance Tests', () => {
  test('should load main page within reasonable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/sales-simulation');
    const loadTime = Date.now() - startTime;
    
    expect(loadTime).toBeLessThan(5000); // 5秒內載入
    await expect(page.locator('h1')).toBeVisible();
  });

  test('should handle multiple file uploads efficiently', async ({ page }) => {
    await page.goto('/sales-simulation');
    
    const files = Array.from({ length: 3 }, (_, i) => ({
      name: `test-${i}.txt`,
      mimeType: 'text/plain',
      buffer: Buffer.from(`Test document ${i} content`.repeat(100)),
    }));

    const startTime = Date.now();
    await page.locator('input[type="file"]').setInputFiles(files);
    
    // 等待所有文件處理完成
    await expect(page.locator('text=已上傳: 3 個文檔')).toBeVisible({ timeout: 15000 });
    
    const uploadTime = Date.now() - startTime;
    expect(uploadTime).toBeLessThan(15000); // 15秒內完成
  });
});

// 輔助函數
test.describe('Helper Functions', () => {
  test('should export test helpers', async ({ page }) => {
    // 這裡可以測試一些輔助功能
    await page.goto('/sales-simulation');
    
    // 檢查頁面基本功能
    await expect(page.locator('input[type="radio"][value="SLS"]')).toBeVisible();
    await expect(page.locator('select')).toBeVisible();
    await expect(page.locator('input[type="file"]')).toBeVisible();
  });
});
