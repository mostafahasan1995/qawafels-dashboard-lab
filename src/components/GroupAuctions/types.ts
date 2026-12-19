import { Animal, IFile } from "../Auctions/types";

export interface AnnualAuction {
  id: string;
  unique_id: string;
  state: string;
  country: string;
  auction_type: "private" | "public";
  auction_state: "live" | "upcoming" | "ended";
  availability_status: string;
  animal_type: "camel" | "horse";
  subscription_start_date: Date | null;
  subscription_end_date: Date | null;
  auction_start_date: Date;
  auction_end_date: Date | null;
  work_start_time?: string | null;
  work_end_time?: string | null;
  total_participating_animals: number;
  sponsor: string;
  title: string;
  description: string;
  timer: number | null;
  logo: {
    id: string | null;
    url: string;
  };
  catalog: IFile;
  videos: Video[];
  max_allowed_day: string;
  can_delete: boolean;
}
export interface GroupAuctionDetails {
  id: string;
  unique_id: string;
  state: string;
  country: string;
  auction_type: "public" | "private";
  auction_state: "live" | "upcoming" | "ended";
  availability_status: string;
  animal_type: "horse" | "camel";
  subscription_start_date: Date | null;
  subscription_end_date: Date | null;
  auction_start_date: Date;
  auction_end_date: Date | null;
  total_participating_animals: number;
  sponsor_en: string;
  sponsor_ar: string;
  title: string;
  description: string;
  /** API may return a formatted string or number */
  participation_fee: number | string;
  work_start_time: string;
  work_end_time: string;
  video_url: string;
  timer: number | null;
  max_allowed_day: number;
  normal_paddle_price: string;
  premium_paddle_price: string;
  premium_use_times: string;
  logo: {
    id: string | null;
    url: string;
  };
  statistics: {
    auction_groups: {
      total: string;
      sold: string;
      unsold: string;
      withdrawn: string;
    };
    paddles_count: string;
  };
  /** Rich HTML; optional per group auction */
  auction_terms_ar?: string | null;
  auction_terms_en?: string | null;
  /** Realtime voice stream JWT when auction is live and admin may publish/subscribe; otherwise null */
  stream_token?: string | null;
  /** API stores coordinates as lat / lng */
  lat?: number | string | null;
  lng?: number | string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
}
export interface SingleAuction {
  id: string;
  unique_id: string;
  title: string;
  description: string;
  status: "accepted" | "rejected" | "withdrawn" | "sold" | "pending" | "unsold";
  auction_state: "active" | "upcoming" | "ended";
  state: string;
  country: string;
  starting_price: string;
  market_entry_price: string;
  videos: string[] | [];
  media_files: {
    main_image: IFile;
    additional_images: IFile[] | [];
    medical_exam_certificate: IFile;
    info_certificate: IFile;
    owner_document: IFile;
    video: IFile | null;
  };
  horse_group?: AnimalGroup;
  camel_group?: AnimalGroup;
  horse?: Animal;
  camel?: Animal;
  owner: {
    name: string;
    phone: string;
    country: string;
    state: string;
  };
  can_edit_status: boolean;
  can_edit_details: boolean;
  auction_group_id: string | null;
  has_purchase_offer?: boolean;
}
export interface AnimalGroup {
  id: string;
  animal_color: string;
  breed: string;
  count: string | number;
  additional_service: [
    {
      id: string;
      name: string;
    },
  ];
  custom_service: [
    {
      id: string;
      name: string;
    },
  ];
}
export interface SingleAuctionIndex {
  id: string;
  unique_id: string;
  animal: {
    name: string;
    father_name: string;
    mother_name: string;
    mother_father_name: string;
    date_of_birth: string | null;
  };
  status: "accepted" | "rejected" | "withdrawn" | "sold" | "pending" | "unsold";
  auction_state: "upcoming" | "active" | "ended";
  description: string;
  country: string;
  state: string;
  owner_name: string;
  main_image: {
    id: string | null;
    url: string;
  };
  can_edit_status: boolean;
  auction_group_id: string | null;
  can_delete: boolean;
}
export interface Video {
  url: string;
  position: string;
}
