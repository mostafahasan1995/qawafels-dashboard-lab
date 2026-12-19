import CreateModal from "@/components/common/CreateModal";
import { useState } from "react";
import { GroupAuctionDetails } from "../../types";
import { Button } from "@/components/ui/button";
import { Clock, Loader2 } from "lucide-react";
import EditDateFormStep2 from "./EditDateFormStep2";
import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import EditDateFormStep1 from "./EditDateFormStep1";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

const EditAuctionDate = ({
  id,
  type = "public",
}: {
  id: string;
  type?: "private" | "public";
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["auctions", type, id],
    queryFn: () => request<GroupAuctionDetails>(`/admin/group-auctions/${id}`),
  });
  const [step, setStep] = useState(1);
  const { t } = useTranslation();
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant="ghost"
          className="bg-dawn-pink text-brand-700 text-sm  py-1 px-2 rounded-sm flex justify-between"
          size={"sm"}
        >
          {t("settingsButton.schedule")}
          <Clock className="size-4" />
        </Button>
      }
    >
      {isLoading && (
        <div className="w-full flex items-center justify-center my-3">
          <Loader2 className={"h-4 w-4 animate-spin"} />
        </div>
      )}
      {data?.data &&
        (type === "private" ? (
          <EditDateFormStep2 data={data?.data} setIsOpen={setIsOpen} />
        ) : (
          <>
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
                {t("editDate.title")}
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
                {t("editDate.ATitle")}
              </div>
            </div>
            {step === 1 && (
              <EditDateFormStep1
                data={data?.data}
                setIsOpen={setIsOpen}
                step={step}
                setStep={setStep}
              />
            )}
            {step === 2 && (
              <EditDateFormStep2
                data={data?.data}
                setIsOpen={setIsOpen}
                step={step}
                setStep={setStep}
              />
            )}
          </>
        ))}
    </CreateModal>
  );
};
export default EditAuctionDate;
