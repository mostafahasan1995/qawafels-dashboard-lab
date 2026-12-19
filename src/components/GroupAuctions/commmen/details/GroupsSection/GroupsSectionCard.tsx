import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSortGroupStore } from "../SortingDetailsStore";
import GroupsTable from "./GroupsTable";
import HorseGroupsTable from "./HorsesGroupTable";
import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";

export default function GroupSectionCard({
  canEdit,
  animalType,
}: {
  canEdit?: boolean;
  animalType: "horse" | "camel";
}) {
  const [step, setStep] = useState(1);
  const { maxAllowedDay, groupId } = useSortGroupStore();
  const { id: routeGroupAuctionId } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const daysCount = Math.max(0, Number(maxAllowedDay) || 1);
  const days = Array.from({ length: daysCount }, (_, i) => i + 1);

  const openDayLiveMonitor = () => {
    const gid = groupId || routeGroupAuctionId;
    if (!gid) return;
    const qs = new URLSearchParams();
    const type = searchParams.get("type");
    if (type) qs.set("type", type);
    qs.set("animalType", animalType);
    const path = `/group-auctions/${gid}/day/${step}/live-groups`;
    const url = `${window.location.origin}${path}?${qs.toString()}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center justify-start gap-3">
          {days.map((item) => (
            <Button
              key={item}
              className={` ring-1 rounded-full bg-transparent p-2 cursor-pointer text-md hover:ring-success-800 hover:text-success-800 hover:bg-success-50 h-8 transition-all duration-300 ${
                step === item
                  ? "text-success-900 ring-success-900 dark:text-white font-bold bg-success-50"
                  : "text-gray-400 border-gray-200 dark:text-gray-400 font-semibold"
              }`}
              onClick={() => setStep(item)}
            >
              {t("all.day")} {item}
            </Button>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openDayLiveMonitor}
          className="shrink-0 gap-2 rounded-full border-success-200 bg-success-50/60 px-4 py-2 text-success-900 hover:bg-success-100 hover:text-success-950"
        >
          <ExternalLink className="size-4" />
          {t("groupAuctionDetails.open_live_groups_tab")}
        </Button>
      </div>

      {animalType === "camel" ? (
        <GroupsTable
          day={String(step)}
          canEdit={canEdit}
          animalType="camel"
        />
      ) : (
        <HorseGroupsTable
          day={String(step)}
          canEdit={canEdit}
          animalType="horse"
        />
      )}
    </div>
  );
}
