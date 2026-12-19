import CreateModal from "@/components/common/CreateModal";
import { useState } from "react";
import { FooterGroup } from "../types";
import EditButton from "@/components/common/EditButton";
import { t } from "i18next";
import { cn } from "@/lib/utils";
import EditText from "./EditText";
import EditSocialForm from "./EditSocialForm";
const EditSocial = ({
  facebook,
  instagram,
  youtube,
  twitter,
  follow,
  title = false,
}: //   onSuccess,
{
  facebook?: FooterGroup;
  instagram?: FooterGroup;
  youtube?: FooterGroup;
  twitter?: FooterGroup;
  follow?: FooterGroup;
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
          {t(`footerEdit.${follow?.key}`)}
        </div>
        <div
          onClick={() => setStep(2)}
          className={cn(
            "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
            step == 2 && " font-bold"
          )}
        >
          <span
            className={cn(
              "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
              step == 2 && "bg-brand-500 text-white"
            )}
          >
            2
          </span>
          {t(`footerEdit.facebook`)}
        </div>
        <div
          onClick={() => setStep(3)}
          className={cn(
            "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
            step == 3 && " font-bold"
          )}
        >
          <span
            className={cn(
              "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
              step == 3 && "bg-brand-500 text-white"
            )}
          >
            3
          </span>
          {t(`footerEdit.instagram`)}
        </div>
        <div
          onClick={() => setStep(4)}
          className={cn(
            "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
            step == 4 && " font-bold"
          )}
        >
          <span
            className={cn(
              "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
              step == 4 && "bg-brand-500 text-white"
            )}
          >
            4
          </span>
          {t(`footerEdit.youtube`)}
        </div>
        <div
          onClick={() => setStep(5)}
          className={cn(
            "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
            step == 5 && " font-bold"
          )}
        >
          <span
            className={cn(
              "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
              step == 5 && "bg-brand-500 text-white"
            )}
          >
            5
          </span>
          {t(`footerEdit.twitter`)}
        </div>
      </div>
      {follow && step === 1 && (
        <EditText
          data={follow}
          onSuccess={() => setStep(2)}
          onClose={onClose}
        />
      )}
      {facebook && step === 2 && (
        <EditSocialForm
          data={facebook}
          onSuccess={() => setStep(3)}
          onClose={onClose}
        />
      )}
      {instagram && step === 3 && (
        <EditSocialForm
          data={instagram}
          onSuccess={() => setStep(4)}
          onClose={onClose}
        />
      )}
      {youtube && step === 4 && (
        <EditSocialForm
          data={youtube}
          onSuccess={() => setStep(5)}
          onClose={onClose}
        />
      )}
      {twitter && step === 5 && (
        <EditSocialForm
          data={twitter}
          onSuccess={() => onClose()}
          onClose={onClose}
        />
      )}
    </CreateModal>
  );
};
export default EditSocial;
