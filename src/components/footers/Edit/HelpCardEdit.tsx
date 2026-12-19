import CreateModal from "@/components/common/CreateModal";
import { useState } from "react";
import { FooterGroup } from "../types";
import EditButton from "@/components/common/EditButton";
import EditText from "./EditText";
import { t } from "i18next";
import { cn } from "@/lib/utils";
const HelpCardEdit = ({
  help,
  constactUs,
  faq,
  privacy,
  terms,
  title = false,
}: //   onSuccess,
{
  help?: FooterGroup;
  constactUs?: FooterGroup;
  faq?: FooterGroup;
  privacy?: FooterGroup;
  terms?: FooterGroup;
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
          {t(`footerEdit.${help?.key}`)}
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
          {t(`footerEdit.${constactUs?.key}`)}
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
          {t(`footerEdit.${faq?.key}`)}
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
          {t(`footerEdit.${privacy?.key}`)}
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
          {t(`footerEdit.${terms?.key}`)}
        </div>
      </div>
      {help && step === 1 && (
        <EditText
          data={help}
          onSuccess={() => setStep(2)}
          onClose={() => onClose()}
        />
      )}
      {constactUs && step === 2 && (
        <EditText
          data={constactUs}
          onSuccess={() => setStep(3)}
          onClose={() => onClose()}
        />
      )}
      {faq && step === 3 && (
        <EditText
          data={faq}
          onSuccess={() => setStep(4)}
          onClose={() => onClose()}
        />
      )}
      {privacy && step === 4 && (
        <EditText
          data={privacy}
          onSuccess={() => setStep(5)}
          onClose={() => onClose()}
        />
      )}
      {terms && step === 5 && (
        <EditText
          data={terms}
          onSuccess={() => onClose()}
          onClose={() => onClose()}
        />
      )}
    </CreateModal>
  );
};
export default HelpCardEdit;
