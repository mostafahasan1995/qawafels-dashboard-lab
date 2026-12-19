import CreateModal from "@/components/common/CreateModal";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import CreateUserForm from "./CreateUserForm";
import { Plus } from "lucide-react";
import { t } from "i18next";
export function CreateUser() {
  // { edit }: { edit?: boolean }
  const [isOpen, setIsOpen] = useState(false);

  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant={"secondary"}
          className="bg-brand-500 text-white text-base px-3 py-2 hover:bg-brand-600 rounded-xl"
        >
          <Plus className="w-4 h-4" />
          {t("user.create")}
        </Button>
      }
    >
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {t("user.createTitle")}
        </h1>
        <CreateUserForm onClose={() => setIsOpen(false)} />
      </div>
    </CreateModal>
  );
}
