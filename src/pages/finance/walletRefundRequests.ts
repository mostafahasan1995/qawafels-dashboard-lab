export type WalletRefundRequest = {
  id: string;
  client: string;
  currentBalance: string;
  requestedAmount: string;
  refundMethod: string;
};

export const walletRefundRequests: WalletRefundRequest[] = [
  {
    id: "WTR0015",
    client: "عبدالمجيد السبيعي",
    currentBalance: "SAR 1,200",
    requestedAmount: "SAR 800",
    refundMethod: "تحويل بنكي",
  },
  {
    id: "WTR0080",
    client: "مزعـل الحربي",
    currentBalance: "SAR 600",
    requestedAmount: "SAR 600",
    refundMethod: "STC Pay",
  },
];
