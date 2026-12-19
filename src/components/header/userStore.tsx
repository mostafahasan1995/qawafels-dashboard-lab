import { create } from "zustand";
import { UserProfile } from "../UserProfile/types";
import { persist } from "zustand/middleware";

interface UserProfileStore {
  profile: UserProfile | null;
  setProfile: (_profile: UserProfile) => void;
  clearProfile: () => void;
}

export const useUserStore = create<UserProfileStore>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (_profile) => set({ profile: _profile }),
      clearProfile: () => {
        localStorage.removeItem("user-profile");
        set({ profile: null });
      },
    }),
    { name: "user-profile" },
  ),
);
