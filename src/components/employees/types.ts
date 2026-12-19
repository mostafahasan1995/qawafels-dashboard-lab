import { Profile } from "@/components/UserProfile/types";

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "employee";
  permission_ids: string[];
  created_at: Date;
  media_files: {
    profile: Profile;
  };
}
export interface Permission {
  id: string;
  key: string;
  name: string;
}
