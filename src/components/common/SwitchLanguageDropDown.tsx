import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { ChevronDownIcon } from "../../icons";
import { useNavigate } from "react-router-dom";

interface SwitchLanguageProps {
  className?: string;
}

export default function SwitchLanguageDropDown({
  className,
}: SwitchLanguageProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const handleLangChange = (value: string) => {
    i18n.changeLanguage(value);
    localStorage.setItem("language", value);
    navigate(0);
    setIsOpen(false);
  };
  const lan = localStorage.getItem("language");

  return (
    <div className="relative inline-block">
      <button
        className={`dropdown-toggle flex items-center gap-2 
           text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-800 rounded-full p-2 dark:hover:bg-gray-800 dark:hover:text-white hover:text-gray-700 hover:bg-gray-100 dark:hover:border-gray-800 hover:border-gray-100 transition-colors  px-3
            ${className || ""} 
            `}
        onClick={() => setIsOpen(!isOpen)}
      >
        {lan === "ar" ? (
          <>
            <img
              src="/images/country/saudi-arabia.svg"
              alt="arabic"
              className="w-5 h-5 rounded-full"
            />
            <span>العربية</span>
          </>
        ) : (
          <>
            <img
              src="/images/country/country-01.svg"
              alt="english"
              className="w-5 h-5 rounded-full"
            />
            <span>English</span>
          </>
        )}
        <ChevronDownIcon
          className={`w-4 h-4 ml-1 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-brand-500" : ""
          }`}
        />
      </button>
      <Dropdown
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        className="mt-2 min-w-[130px] right-0"
      >
        <DropdownItem
          onClick={() => {
            handleLangChange("en");
          }}
          className="hover:rounded-xl  dark:hover:bg-gray-400 dark:text-gray-400 dark:hover:text-white"
        >
          <div className="flex items-center gap-2">
            <img
              src="/images/country/country-01.svg"
              alt="english"
              className="w-5 h-5 rounded-full"
            />
            English
          </div>
        </DropdownItem>

        <DropdownItem
          onClick={() => {
            handleLangChange("ar");
          }}
          className="hover:rounded-xl  dark:hover:bg-gray-400 dark:text-gray-400 dark:hover:text-white"
        >
          <div className="flex items-center gap-2">
            <img
              src="/images/country/saudi-arabia.svg"
              alt="arabic"
              className="w-5 h-5 rounded-full"
            />
            العربية
          </div>
        </DropdownItem>
      </Dropdown>
    </div>
  );
}
