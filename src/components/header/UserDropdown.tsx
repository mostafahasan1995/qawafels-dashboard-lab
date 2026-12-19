import { useState, useEffect, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { request } from "@/CubeFetcher";
import { UserProfile } from "../UserProfile/types";
import { LogOut, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { AuthContext } from "@/context/AuthContext";
import { useUserStore } from "./userStore";

export default function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const auth = useContext(AuthContext);
  const { profile, setProfile, clearProfile } = useUserStore();
  const lastTokenRef = useRef<string | undefined>(undefined);

  const toggleDropdown = () => setIsOpen(!isOpen);
  const closeDropdown = () => setIsOpen(false);
  const handleLogOut = () => {
    clearProfile();
    navigate("/signout");
  };

  useEffect(() => {
    const token = auth?.access_token;
    if (!token) return;

    // If token changes (switch account), clear cached profile and refetch.
    if (lastTokenRef.current && lastTokenRef.current !== token) {
      clearProfile();
    }
    lastTokenRef.current = token;

    if (!profile) {
      request<UserProfile>("/admin/profile").then((res) => {
        if (res?.data) setProfile(res.data);
      });
      return;
    }

    // If auth user differs from cached profile, refetch.
    if (
      auth?.user?.id &&
      profile?.id &&
      String(auth.user.id) !== String(profile.id)
    ) {
      clearProfile();
      request<UserProfile>("/admin/profile").then((res) => {
        if (res?.data) setProfile(res.data);
      });
    }
  }, [auth?.access_token, auth?.user?.id, clearProfile, profile, setProfile]);

  if (!profile) return null;
  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        className="flex items-center text-gray-700 dark:text-gray-400"
      >
        <span className="me-3 overflow-hidden rounded-full h-11 w-11">
          <img src={profile.media_files.profile.url} alt="User" />
        </span>
        <span className="block me-1 font-medium text-theme-sm">
          {profile.name}
        </span>
        <svg
          className={`stroke-gray-500 dark:stroke-gray-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          width="18"
          height="20"
          viewBox="0 0 18 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.3125 8.65625L9 13.3437L13.6875 8.65625"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute end-0 mt-[17px] flex w-[260px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark"
      >
        <div>
          <span className="block font-medium text-gray-700 text-theme-sm dark:text-gray-400">
            {profile.name}
          </span>
          <span className="mt-0.5 block text-theme-xs text-gray-500 dark:text-gray-400">
            {profile.email}
          </span>
        </div>

        <ul className="flex flex-col gap-1 pt-4 pb-3 border-b border-gray-200 dark:border-gray-800">
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              to="/profile"
              className="flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              <User className="size-5" />
              {t("userDropDown.editProfile")}
            </DropdownItem>
          </li>
          {/* <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              to="/settings"
              className="flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              <Settings className="size-5" />
              {t("userDropDown.profileSettings")}
            </DropdownItem>
          </li>
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              to="/help"
              className="flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              <HelpCircle className="size-5" />
              {t("userDropDown.help")}
            </DropdownItem>
          </li> */}
        </ul>

        <Button
          className="flex items-center bg-transparent gap-3 px-3 py-2 mt-3 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
          onClick={handleLogOut}
        >
          <LogOut className="size-4" />
          {t("userDropDown.logOut")}
        </Button>
      </Dropdown>
    </div>
  );
}
