import { IFile } from "../Auctions/types";
import { AnimalGroup } from "../GroupAuctions/types";

export interface Offer {
  id: string;
  unique_id: string;
  animal_type: "horse" | "camel";
  is_group: boolean;
  price: string;
  deposit: string;
  title: string;
  description: string;
  status: "active" | "inactive" | "sold" | "rejected";
  expired_at: Date | null;
  main_image: {
    id: string | null;
    url: string;
  };
  latitude?: string | number | null;
  longitude?: string | number | null;
  lat?: string | number | null;
  lng?: string | number | null;
}
export interface OfferDetails {
  id: string;
  unique_id: string;
  is_owner: boolean;
  title: string;
  description: string;
  price: string;
  deposit: string;
  animal_type: "camel" | "horse";
  is_group: false;
  status: "active" | "inactive" | "sold" | "rejected";
  expired_at: Date;
  created_by: {
    name: string;
    phone: string;
  };
  state: string;
  country: string;
  /** Location for map (field names depend on API; optional until backend sends them). */
  latitude?: string | number | null;
  longitude?: string | number | null;
  lat?: string | number | null;
  lng?: string | number | null;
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

export interface Animal {
  id: string;
  animal_color: string;
  animal_age?: string | null;
  animal_age_id?: string | null;
  name: string;
  father_name: string;
  mother_name: string;
  mother_father_name: string;
  gender: "male" | "female";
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
