import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, Plus } from "lucide-react";
import CreateSheet from "@/components/common/CreateSheet";
import { t } from "i18next";
import { Bank } from "./types";
import CreateBankForm from "./CreateBankForm";

const CreateBank = ({
  edit,
  data,
  onSuccess,
}: {
  edit?: boolean;
  data?: Bank;
  onSuccess?: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <CreateSheet
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        edit ? (
          <Button
            variant="ghost"
            className="bg-brand-500 hover:bg-brand-600 text-sm hover:text-white text-white py-1 px-2 rounded-sm"
            size={"sm"}
          >
            {t("actions.edit")}
            <Pencil className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            variant={"secondary"}
            className="bg-brand-500 text-white text-base px-3 py-2 hover:bg-brand-600 rounded-xl"
            isLoading={isLoading}
          >
            <Plus className="w-4 h-4" />
            {t("banks.add")}
          </Button>
        )
      }
    >
      <CreateBankForm
        edit={edit}
        data={data}
        onClose={() => setIsOpen(false)}
        onSuccess={onSuccess}
        setIsLoading={setIsLoading}
      />
    </CreateSheet>
  );
};

export default CreateBank;
