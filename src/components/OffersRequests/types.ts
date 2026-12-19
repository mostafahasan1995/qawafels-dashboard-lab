import { IFile } from "../Auctions/types";
import { Buyer } from "../MarketTransactions/types";

export interface IOfferRequest {
  id: string;
  unique_id: string;
  status: "pending" | "canceled" | "accepted" | "rejected";
  animal_type: "camel" | "horse";
  deposit_amount: string;
  auction_price: string;
  full_amount: string;
  created_at: string;
  auction: {
    id: string;
    type_auction:
      | "horse"
      | "camel"
      | "camel_group"
      | "stable_camel"
      | "stable_horse";
    auction_group_id?: string;
    group_auction_id?: string;
  };
  buyer: Buyer;
  seller: Buyer;
  animal: StableCamel | CamelGroup | Horse | null;
}

export interface StableCamel {
  type_animal: "stable_camel";
  unique_id: string;
  main_image: IFile;
  name: string;
  group_order: string;
}

export interface CamelGroup {
  type_animal: "camel_group";
  unique_id: string;
  title: string;
  count: string;
  breed: string;
  main_image: IFile;
}
export interface Horse {
  type_animal: "stable_horse" | "horse" | "camel";
  unique_id: string;
  name: string;
  father_name: string;
  mother_name: string;
  mother_father_name: string;
  date_of_birth: string | null;
  main_image: IFile;
}
