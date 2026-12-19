import { IFile } from "../Auctions/types";

export interface Customer {
  id: string;
  unique_id: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  email: string | null;
  phone: string;
  id_number?: string | null;
  gender: "female" | "male" | null;
  country: {
    id: string;
    name: string;
  };
  state: {
    id: string;
    name: string;
  };
  user_refund_method: string | null;
  is_archived?: boolean;
}
export interface CustomerDetails {
  id: string;
  unique_id: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  email: string | null;
  phone: string;
  id_number?: string | null;
  gender: "female" | "male" | null;
  country_id: string | null;
  email_verified_at: Date | null;
  deleted_at: Date | null;
  updated_at: Date | null;
  country: {
    id: string;
    name: string;
  };
  state: {
    id: string;
    name: string;
  };
  balance: Balance;
  files: IFile;
}

export interface Balance {
  current_balance: string;
  available_balance: string;
  pending_balance: string;
  amount_due: string;
  company_commission: string;
}

export interface userFinances {
  unique_id: string;
  source_type: string;
  source_id: string;
  transaction_date: string;
  balance_type: string;
  amount: string;
  operation_type: boolean;
  payment_method: string;
  detail: string;
}
