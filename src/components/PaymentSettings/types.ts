import { IFile } from "../Auctions/types";

export interface paySetting {
  id: string;
  name: string;
  media_files: {
    logo: IFile;
  };
  payment_methods: PaymentMethod[];
}

export interface PaymentMethod {
  id: string;
  key: "wallet" | "online_payment" | "bank_transfer" | "stcp";
  name: string;
  status: boolean;
  media_files: {
    logo: IFile;
  };
}
