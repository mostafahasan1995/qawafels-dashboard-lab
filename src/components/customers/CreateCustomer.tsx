import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, Plus } from "lucide-react";
import CreateSheet from "../common/CreateSheet";
import { t } from "i18next";
import { Customer } from "./types";
import CreateCustomerForm from "./CreateCustomerFrom";

const CreateCustomer = ({
  edit,
  data,
  onSuccess,
  disabled = false,
}: {
  edit?: boolean;
  data?: Customer;
  disabled?: boolean;
  onSuccess?: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <CreateSheet
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        edit ? (
          <Button
            variant="ghost"
            className="bg-azure/10 text-azure-deep hover:bg-azure/15 hover:text-azure-deep  text-sm py-1 px-2 rounded-sm flex justify-between"
            size={"sm"}
            disabled={disabled}
          >
            {t("actions.edit")}
            <Pencil className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            variant={"secondary"}
            className="bg-brand-500 text-white text-base px-3 py-2 hover:bg-brand-600 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            {t("users.add")}
          </Button>
        )
      }
    >
      <CreateCustomerForm
        edit={edit}
        data={data}
        onClose={() => {
          setIsOpen(false);
        }}
        onSuccess={onSuccess}
      />
    </CreateSheet>
  );
};
export default CreateCustomer;
