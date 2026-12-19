export interface RechargeRequests {
  id: string;
  unique_id: string;
  payment_method: "e-payment" | "cash" | "network" | "bank_transfer";
  amount: string;
  top_up_date: Date;
  status: "pending" | "approved" | "rejected";
}

export interface IRechargeRequestDetails {
  id: string;
  unique_id: string;
  user: User;
  payment_method: "e-payment" | "cash" | "network" | "bank_transfer";
  payment_method_details: PaymentMethodDetails;
  amount: string;
  top_up_date: Date;
  status: "pending" | "approved" | "rejected";
  media_file: [
    {
      id: string;
      uuid: string;
    }
  ];
}

interface User {
  id: string;
  unique_id: string;
  name: string;
  email: string;
  phone: string;
  gender: "male" | "female";
  country_id: string;
  email_verified_at: Date | null;
  deleted_at: Date | null;
  updated_at: Date | null;
}

export interface PaymentMethodDetails {
  id: string;
  name: string;
  account_holder_name: string;
  account_number: string;
  iban: string;
}
