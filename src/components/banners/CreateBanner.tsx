import { useState } from "react";
import CreateModal from "../common/CreateModal";
import { Button } from "../ui/button";
import CreateBannerForm from "./CreateBannerForm";
import { Banner } from "./Banner";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { BannerCategory } from "@/lib/banners";

const CreateBanner = ({
  section,
  edit,
  data,
  onSuccess,
}: {
  section: BannerCategory;
  edit?: boolean;
  data?: Banner;
  onSuccess?: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        edit ? (
          <Button
            variant={"secondary"}
            className="bg-gray-100 text-base px-3 py-2"
            isLoading={isLoading}
          >
            {t("actions.edit")}
          </Button>
        ) : (
          <Button
            variant={"secondary"}
            className="bg-brand-500 text-white text-base px-3 py-2 hover:bg-brand-600 rounded-xl"
            isLoading={isLoading}
          >
            <Plus className="w-4 h-4" />
            {t("banners.add")}
          </Button>
        )
      }
      contentProps={{
        className: "max-w-3xl w-full sm:max-w-4xl overflow-y-auto max-h-[90vh]",
      }}
    >
      <CreateBannerForm
        bannerCategory={section}
        edit={edit}
        data={data}
        onClose={() => {
          setIsOpen(false);
        }}
        onSuccess={onSuccess}
        setIsLoading={setIsLoading}
      />
    </CreateModal>
  );
};
export default CreateBanner;
