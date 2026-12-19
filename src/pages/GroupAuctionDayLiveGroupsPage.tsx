import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { useParams, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import Loading from "@/components/common/Loading";
import { YearlyAuctionSocketProvider } from "@/lib/socket";
import { useSortGroupStore } from "@/components/GroupAuctions/commmen/details/SortingDetailsStore";
import type { GroupAuctionDetails } from "@/components/GroupAuctions/types";
import GroupsTable from "@/components/GroupAuctions/commmen/details/GroupsSection/GroupsTable";
import HorseGroupsTable from "@/components/GroupAuctions/commmen/details/GroupsSection/HorsesGroupTable";
import { RadioTower } from "lucide-react";

/**
 * Full-day auction groups monitor in a new tab: same table as group details,
 * wired to YearlyAuctionSocketProvider so live row + cache updates work; skipped → rebid via GroupSettings.
 */
export default function GroupAuctionDayLiveGroupsPage() {
  const { id, dayNumber } = useParams<{ id: string; dayNumber: string }>();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const { setGroupDetails, reset } = useSortGroupStore();
  const token = localStorage.getItem("access_token") ?? undefined;

  const { data, isLoading } = useQuery({
    queryKey: ["auctions", id],
    queryFn: () => request<GroupAuctionDetails>(`/admin/group-auctions/${id}`),
    enabled: Boolean(id),
  });

  useEffect(() => {
    if (data?.data?.id && data?.data?.max_allowed_day !== undefined) {
      setGroupDetails(data.data.id, data.data.max_allowed_day);
    }
    return () => reset();
  }, [data, setGroupDetails, reset]);

  const animalTypeFromQuery = searchParams.get("animalType") as
    | "horse"
    | "camel"
    | null;
  const animalType: "horse" | "camel" =
    data?.data?.animal_type ??
    (animalTypeFromQuery === "horse" || animalTypeFromQuery === "camel"
      ? animalTypeFromQuery
      : "camel");

  const day = dayNumber ?? "1";

  if (!id) {
    return <Loading />;
  }

  if (isLoading) {
    return <Loading />;
  }

  return (
    <>
      <title>{`${t("titles.ataya")}${t("groupAuctionDetails.live_groups_title", { day })}`}</title>
      <div className="mx-auto max-w-7xl space-y-4 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success-100 bg-success-50/40 px-4 py-3">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-gray-900 md:text-2xl">
              {data?.data?.title ?? t("groupAuctionDetails.live_groups_heading")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("groupAuctionDetails.live_groups_subtitle", { day })}{" "}
              <span className="font-semibold text-success-800">
                ({t(`animal.${animalType}`)})
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-success-800 shadow-sm ring-1 ring-success-200">
            <RadioTower className="size-4 shrink-0" />
            {t("groupAuctionDetails.live_groups_socket_hint")}
          </div>
        </div>

        {data?.data?.id ? (
          <YearlyAuctionSocketProvider
            groupAuctionId={data.data.id}
            token={token}
          >
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
              {animalType === "camel" ? (
                <GroupsTable
                  day={String(day)}
                  canEdit={false}
                  animalType="camel"
                  showAllRowsInitially
                />
              ) : (
                <HorseGroupsTable
                  day={String(day)}
                  canEdit={false}
                  animalType="horse"
                  showAllRowsInitially
                />
              )}
            </div>
          </YearlyAuctionSocketProvider>
        ) : (
          <p className="text-sm text-muted-foreground">
            {t("groupAuctionDetails.live_groups_unavailable")}
          </p>
        )}
      </div>
    </>
  );
}
