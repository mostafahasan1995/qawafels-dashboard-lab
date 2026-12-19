import CreateModal from "@/components/common/CreateModal";
import { useState } from "react";
import { FooterGroup } from "../types";
import EditButton from "@/components/common/EditButton";
import EditText from "./EditText";
import { t } from "i18next";
import { cn } from "@/lib/utils";
import EditEmail from "./EditEmail";
const InfoCardEdit = ({
  location,
  email,
  title = false,
}: {
  location?: FooterGroup;
  email?: FooterGroup;
  title?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const onClose = () => {
    setStep(1);
    setIsOpen(false);
  };
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <EditButton
          onClick={() => setIsOpen(true)}
          title={title ? t("actions.edit") : ""}
        />
      }
    >
      <div className="flex gap-2 overflow-x-auto pb-2 flex-wrap">
        <div
          onClick={() => setStep(1)}
          className={cn(
            "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
            step == 1 && " font-bold"
          )}
        >
          <span
            className={cn(
              "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
              step == 1 && "bg-brand-500 text-white"
            )}
          >
            1
          </span>
          {t(`footerEdit.${location?.key}`)}
        </div>

        <div
          onClick={() => setStep(2)}
          className={cn(
            "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
            step == 4 && " font-bold"
          )}
        >
          <span
            className={cn(
              "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
              step == 2 && "bg-brand-500 text-white"
            )}
          >
            4
          </span>
          {t(`footerEdit.${email?.key}`)}
        </div>
      </div>
      {location && step === 1 && (
        <EditText
          data={location}
          onSuccess={() => setStep(2)}
          onClose={() => onClose()}
        />
      )}
      {email && step === 2 && (
        <EditEmail
          data={email}
          onSuccess={() => onClose()}
          onClose={() => onClose()}
        />
      )}
    </CreateModal>
  );
};
export default InfoCardEdit;
