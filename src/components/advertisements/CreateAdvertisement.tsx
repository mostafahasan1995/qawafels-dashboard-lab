import { useState } from "react";
import CreateModal from "@/components/common/CreateModal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { t } from "i18next";
import CreateAdvertisementForm from "./CreateAdvertisementForm";
import type { Advertisement } from "@/pages/webContent/Advertisements";

interface CreateAdvertisementProps {
  edit?: boolean;
  data?: Advertisement;
  onSuccess?: () => void;
}

const CreateAdvertisement = ({
  edit,
  data,
  onSuccess,
}: CreateAdvertisementProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        edit ? (
          <Button
            variant="secondary"
            className="bg-gray-100 text-base px-3 py-2"
            isLoading={isLoading}
          >
            {t("actions.edit")}
          </Button>
        ) : (
          <Button
            variant="secondary"
            className="bg-brand-500 text-white text-base px-3 py-2 hover:bg-brand-600 rounded-xl"
            isLoading={isLoading}
          >
            <Plus className="w-4 h-4" />
            {t("advertisements.create")}
          </Button>
        )
      }
      contentProps={{
        className: "max-w-xl w-full sm:max-w-2xl overflow-y-auto max-h-[90vh]",
      }}
    >
      <CreateAdvertisementForm
        edit={edit}
        data={data}
        onClose={() => setIsOpen(false)}
        onSuccess={onSuccess}
        setIsLoading={setIsLoading}
      />
    </CreateModal>
  );
};

export default CreateAdvertisement;
