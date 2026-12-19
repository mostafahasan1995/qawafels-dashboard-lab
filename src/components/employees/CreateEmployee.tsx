import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, Plus } from "lucide-react";
import { Employee } from "./types";
import CreateEmployeeForm from "./CreateEmployeeForm";
import CreateModal from "../common/CreateModal";
import { t } from "i18next";

const CreateEmployee = ({
  edit,
  data,
  onSuccess,
}: {
  edit?: boolean;
  data?: Employee;
  onSuccess?: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      contentProps={{
        className:
          "max-w-full w-full md:max-w-2xl max-h-[90vh] overflow-y-auto  rounded-2xl",
      }}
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
            {t("employees.add")}
          </Button>
        )
      }
    >
      <CreateEmployeeForm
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
export default CreateEmployee;
