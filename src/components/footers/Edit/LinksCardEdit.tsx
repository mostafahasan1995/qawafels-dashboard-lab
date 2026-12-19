import CreateModal from "@/components/common/CreateModal";
import { useState } from "react";
import { FooterGroup, LinkIndex } from "../types";
import EditButton from "@/components/common/EditButton";
import EditText from "./EditText";
import { t } from "i18next";
import { cn } from "@/lib/utils";
import CreateLinkForm from "./links/CreateLinkForm";

const LinkCardEdit = ({
  important,
  copyRight,
  title = false,
  links = [],
}: {
  important?: FooterGroup;
  copyRight?: FooterGroup;
  title?: boolean;
  links?: LinkIndex[];
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const lan = localStorage.getItem("language");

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
        {important && (
          <div
            onClick={() => setStep(1)}
            className={cn(
              "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
              step === 1 && "font-bold",
            )}
          >
            <span
              className={cn(
                "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
                step === 1 && "bg-brand-500 text-white",
              )}
            >
              1
            </span>
            {t(`footerEdit.${important.key}`)}
          </div>
        )}

        {copyRight && (
          <div
            onClick={() => setStep(2)}
            className={cn(
              "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
              step === 2 && "font-bold",
            )}
          >
            <span
              className={cn(
                "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
                step === 2 && "bg-brand-500 text-white",
              )}
            >
              2
            </span>
            {t(`footerEdit.${copyRight.key}`)}
          </div>
        )}

        {links.map((item, i) => (
          <div
            key={i}
            onClick={() => {
              setStep(i + 3);
            }}
            className={cn(
              "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
              step === i + 3 && "font-bold",
            )}
          >
            <span
              className={cn(
                "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
                step === i + 3 && "bg-brand-500 text-white",
              )}
            >
              {i + 3}
            </span>
            {lan === "ar" ? item.name_ar : item.name_en}
          </div>
        ))}
        <div
          onClick={() => setStep(links.length + 3)}
          className={cn(
            "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
            step === links.length + 3 && "font-bold",
          )}
        >
          <span
            className={cn(
              "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
              step === links.length + 3 && "bg-brand-500 text-white",
            )}
          >
            {links.length + 3}
          </span>
          انشاء رابط
        </div>
      </div>

      {important && step === 1 && (
        <EditText
          data={important}
          onSuccess={() => setStep(2)}
          onClose={onClose}
        />
      )}

      {copyRight && step === 2 && (
        <EditText
          data={copyRight}
          onSuccess={() => {
            if (links.length > 0) {
              setStep(3);
            } else {
              onClose();
            }
          }}
          onClose={onClose}
        />
      )}

      {links.length > 0 && step >= 3 && step <= links.length + 2 && (
        <CreateLinkForm
          key={links[step - 3]?.id || step}
          data={links[step - 3]}
          onSuccess={() => {
            if (step < links.length + 2) {
              setStep(step + 1);
            } else {
              onClose();
            }
          }}
          onClose={onClose}
          edit
        />
      )}

      {step === links.length + 3 && (
        <CreateLinkForm onSuccess={onClose} onClose={onClose} />
      )}
    </CreateModal>
  );
};

export default LinkCardEdit;
