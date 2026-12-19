export interface DayGroup {
  id: string;
  first_single_auction_id: string;
  animal_type: "camel" | "horse";
  name: string;
  day_order: string;
  starting_price: string;
  market_entry_price: string | null;
  status: "pending" | "withdrawn" | "sold" | "unsold" | "skipped" | "rebid_requested";
  single_auctions_count: string;
  main_image: {
    id: number | null;
    url: string;
  };
}
