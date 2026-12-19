import { useState } from "react";
import { Button } from "../ui/button";
import { UserProfile } from "./types";
import EditProfileForm from "./EditProfileForm";
import { Pencil } from "lucide-react";
import CreateSheet from "../common/CreateSheet";
import { useTranslation } from "react-i18next";

const EditProfile = ({
  data,
  onSuccess,
}: {
  data?: UserProfile;
  onSuccess?: () => void;
}) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  return (
    <CreateSheet
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant={"secondary"}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/3 dark:hover:text-gray-200 lg:inline-flex lg:w-auto"
          isLoading={isLoading}
        >
          {t("actions.edit")}
          <Pencil className="w-4 h-4" />
        </Button>
      }
      contentProps={{
        className: "overflow-y-auto",
      }}
    >
      <EditProfileForm
        data={data}
        onClose={() => {
          setIsOpen(false);
        }}
        onSuccess={onSuccess}
        setIsLoading={setIsLoading}
      />
    </CreateSheet>
  );
};
export default EditProfile;
