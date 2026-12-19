import { useState } from "react";
import CreateModal from "../common/CreateModal";
import { Button } from "../ui/button";
import { Partner } from "./types";
import CreatePartnerForm from "./CreatePartnerForm";
import { Pencil, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

const CreatePartner = ({
  edit,
  data,
  onSuccess,
}: {
  edit?: boolean;
  data?: Partner;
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
            className="bg-dawn-pink text-brand-600 text-base px-3 py-2 hover:bg-pearl-bush hover:text-brand-700 rounded-xl"
            isLoading={isLoading}
          >
            <Pencil className="size-4" />
          </Button>
        ) : (
          <Button
            variant={"secondary"}
            className="bg-brand-500 text-white text-base px-3 py-2 hover:bg-brand-600 rounded-xl"
            isLoading={isLoading}
          >
            <Plus className="w-4 h-4" />
            {t("home.addPartner")}
          </Button>
        )
      }
    >
      <CreatePartnerForm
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
export default CreatePartner;
