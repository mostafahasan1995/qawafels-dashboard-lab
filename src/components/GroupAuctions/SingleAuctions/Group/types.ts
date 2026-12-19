import { IFile } from "@/components/Auctions/types";

export interface AvailableGroup {
  id: string;
  day_number: string;
  auction_groups: AuctionGroup[];
}
export interface AuctionGroup {
  id: string;
  unique_id: string;
  first_single_auction_id: string;
  animal_type: "camel" | "horse";
  name: string;
  auction_day_id: string;
  day_order: number;
  starting_price: string;
  market_entry_price: string;
  single_auctions_count: number;
  status:
    | "accepted"
    | "rejected"
    | "withdrawn"
    | "sold"
    | "pending"
    | "not_sold";
  main_image: IFile;
}
export interface Group {
  id: string;
  first_single_auction_id: string;
  owner: {
    name: string;
    phone: string;
    country: string;
    state: string;
  };
  animal_type: "camel" | "horse";
  animal: {
    unique_id: string;
    name: string;
    father_name: string;
    mother_name: string;
    mother_father_name: string;
    date_of_birth: string | null;
    breed: string;
  };
  name: string;
  day_order: string;
  group_order: string;
  starting_price: string;
  market_entry_price: string | null;
  // Optional: final highest bid when auction ends (set from socket)
  last_price?: string;
  /** Paddle number of highest bidder (from API highest_bidder_paddle_number) */
  highest_bidder_paddle_number?: string | null;
  /** Winner when auction ends (from API or socket when auction closes) */
  winner_user?: {
    id: string;
    name: string;
    phone?: string;
    paddle_number?: string;
  } | null;
  /** Winning bid when auction ends (from API when winningBid relation loaded) */
  winning_bid?: {
    id: string;
    amount: string;
    status: string;
    source: string;
  } | null;
  status:
    | "accepted"
    | "rejected"
    | "withdrawn"
    | "unsold"
    | "skipped"
    | "sold"
    | "pending"
    | "not_sold"
    | "rebid_requested";
  single_auctions_count: string;
  main_image: IFile;
}
