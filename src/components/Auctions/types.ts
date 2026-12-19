import { AnimalGroup } from "../GroupAuctions/types";

export interface IAuction {
  id: string;
  unique_id: string;
  animal_type: "horse" | "camel";
  status: "accepted" | "rejected" | "pending" | "sold" | "withdrawn" | "unsold";
  is_group: boolean;
  auction_start_time: Date;
  auction_end_time: Date;
  title: string;
  description: string;
  main_image: { id: string | null; url: string };
  auction_state: "active" | "upcoming" | "ended";
  has_purchase_offers?: boolean;
  starting_price?: string;
  last_bid?: {
    amount: string;
    user: {
      id: string;
      name: string;
    };
  };
}

export interface IAuctionDetails {
  id: string;
  unique_id: string;
  is_owner: boolean;
  can_edit_status: boolean;
  can_edit_details: boolean;
  title: string;
  description: string;
  auction_start_time: Date;
  auction_end_time: Date;
  animal_type: "camel" | "horse";
  is_group: false;
  status: string;
  starting_price: string;
  market_entry_price: string;
  auction_state: "active" | "upcoming" | "ended";
  auction_type: "electronic" | "live";
  country: string;
  state: string;
  latitude?: string | number | null;
  longitude?: string | number | null;
  lat?: string | number | null;
  lng?: string | number | null;
  created_by: {
    name: string;
    phone: string;
    country: string;
    state: string;
  };
  last_bid?: {
    amount: string;
    user: {
      id: string;
      name: string;
    };
  };
  media_files: {
    main_image: IFile;
    additional_images: [] | IFile[];
    medical_exam_certificate: null | IFile;
    info_certificate: null | IFile;
    owner_document: null | IFile;
    video: IFile | null;
  };
  camel?: Animal;
  horse?: Animal;
  horse_group?: AnimalGroup;
  camel_group?: AnimalGroup;
}
export interface IFile {
  id?: string | null;
  url: string;
}
export interface Animal {
  id: string;
  animal_color: string;
  /** Localized label when API eager-loads the relation (camel). */
  animal_age?: string | null;
  /** FK for forms and payloads (camel). */
  animal_age_id?: string | null;
  name: string;
  father_name: string;
  mother_name: string;
  mother_father_name: string;
  gender: "male" | "female";
  /** Present for many animals; may be null for camels per API. */
  date_of_birth: string | Date | null;
  breed: string;
  height: string;
  type: string;
  vaccination_status?:
    | "vaccinated"
    | "unvaccinated"
    | "unsure"
    | "unknown"
    | string
    | null;
  /** @deprecated Legacy rollout; prefer `vaccination_status`. */
  is_pregnant?: boolean | null;
}
