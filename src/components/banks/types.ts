import { Profile } from "@/components/UserProfile/types";

export interface Bank {
  id: string;
  name: string;
  account_holder_name: string;
  account_number: string;
  iban: string;
  media_files: {
    logo: Profile;
  };
}
