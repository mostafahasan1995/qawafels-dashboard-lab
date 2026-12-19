export interface Transactions {
  id: string;
  unique_id: string | null;
  title: string;
  buyer: Buyer;
  seller: Seller;
  type: "offer" | "auction";
  payment_type: "full_payment" | "deposit";
  process_status:
    | "completed"
    | "pending_payment"
    | "pending_inspection"
    | "pending_transfer"
    | "cancelled";
  can_paid_price?: boolean;
  payment_method?: "cash" | "stcp" | "bank_transfer" | "wallet" | null;
  payment_method_details?: any;
  paid_amount: string;
  remaining_amount: string | null;
  total_amount: string;
  created_at: string;
}
export interface Buyer {
  id: string;
  name: string;
  phone: string;
  /** From market transaction resource when buyer is loaded */
  paddle_number?: string | number | null;
}
export interface Seller {
  id: string;
  name: string;
  phone: string;
}
