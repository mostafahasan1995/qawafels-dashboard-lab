export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "employee" | "admin";
  created_at: Date;
  media_files: {
    profile: Profile;
  };
}

export interface Profile {
  id: string | null;
  url: string;
}
