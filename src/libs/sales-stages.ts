// 銷售階段定義
export type SalesStage = 
  | 'prospect'     // 開發潛在客戶
  | 'qualify'      // 資格確認
  | 'present'      // 產品展示
  | 'handle'       // 異議處理
  | 'close'        // 成交
  | 'follow_up';   // 追蹤

// 銷售階段描述
export const SALES_STAGE_DESCRIPTIONS: Record<SalesStage, string> = {
  prospect: '開發潛在客戶，建立初步聯繫',
  qualify: '確認客戶需求、預算和決策權',
  present: '展示產品價值和解決方案',
  handle: '處理客戶疑慮和異議',
  close: '要求承諾，完成成交',
  follow_up: '後續跟進和維護關係'
};

// 銷售階段流程
export const SALES_STAGE_FLOW: SalesStage[] = [
  'prospect',
  'qualify', 
  'present',
  'handle',
  'close',
  'follow_up'
];

// 獲取下一個銷售階段
export function getNextStage(currentStage: SalesStage): SalesStage | null {
  const currentIndex = SALES_STAGE_FLOW.indexOf(currentStage);
  if (currentIndex === -1 || currentIndex === SALES_STAGE_FLOW.length - 1) {
    return null;
  }
  return SALES_STAGE_FLOW[currentIndex + 1];
}

// 獲取前一個銷售階段
export function getPreviousStage(currentStage: SalesStage): SalesStage | null {
  const currentIndex = SALES_STAGE_FLOW.indexOf(currentStage);
  if (currentIndex <= 0) {
    return null;
  }
  return SALES_STAGE_FLOW[currentIndex - 1];
}
