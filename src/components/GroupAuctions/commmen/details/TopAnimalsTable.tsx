import { Meta } from "@/components/common/Pagination/types";
import TableSkeleton from "@/components/common/TableSkeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { request } from "@/CubeFetcher";
import DataTable from "@/modules/dataTable";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import SingleAuctionSettings from "../../SingleAuctions/singleAuctionSettings";
import { SingleAuctionIndex } from "../../types";
import { useTranslation } from "react-i18next";
import { useMemo, useState } from "react";
import { Check, X, MapPin, Calendar, User, ImageIcon } from "lucide-react";
import { Row } from "@tanstack/react-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateOfBirthDisplay } from "@/utils/animalDateOfBirth";

interface ParticipatingAnimalsTableProps {
  groupId: string;
  animalType: "camel" | "horse";
  status?: string;
  auctionStatus?: string;
  visibleCount?: number;
  showAll?: boolean;
  onToggleShowAll?: () => void;
  hideToggle?: boolean;
  inGroup?: boolean;
}
export default function TopAnimalsTable({
  groupId,
  animalType = "horse",
  status,
  auctionStatus,
  visibleCount,
  showAll,
  onToggleShowAll,
  hideToggle,
  inGroup,
}: ParticipatingAnimalsTableProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["auctions", "single", status, auctionStatus, inGroup],
    queryFn: () => {
      const params = new URLSearchParams({
        per_page: String(visibleCount ?? 50),
      });
      if (auctionStatus) {
        params.append("auction_state", auctionStatus);
      }
      if (status) {
        params.append("status", status);
      }
      if (inGroup) params.append("in_auction_group", "1");
      if (!inGroup) params.append("in_auction_group", "0");
      console.log(
        `/admin/group-auctions/${groupId}/single-auctions?${params.toString()}`,
      );
      return request<{ data: SingleAuctionIndex[]; meta: Meta }>(
        `/admin/group-auctions/${groupId}/single-auctions?${params.toString()}`,
      );
    },
    placeholderData: keepPreviousData,
  });

  const { t } = useTranslation();

  const [internalShowAll, setInternalShowAll] = useState(false);
  const isShowAllControlled = typeof showAll === "boolean";
  const effectiveShowAll = isShowAllControlled ? showAll : internalShowAll;
  const toggleShowAll = onToggleShowAll
    ? onToggleShowAll
    : () => setInternalShowAll((v) => !v);

  const rows = useMemo(() => data?.data?.data || [], [data?.data?.data]);
  const displayedRows = useMemo(() => {
    if (!visibleCount) return rows;
    return effectiveShowAll ? rows : rows.slice(0, visibleCount);
  }, [effectiveShowAll, rows, visibleCount]);

  const shouldShowToggle = !!visibleCount && rows.length > visibleCount;

  return (
    <>
      {isLoading ? (
        <TableSkeleton
          cols={[
            "#",
            animalType === "camel" ? t("animal.camel") : t("animal.horse"),
            t("auctionDetails.address"),
            animalType === "horse"
              ? t("animal.horseOwner")
              : t("animal.camelOwner"),
            ...(status === "sold" ? [t("singleAuction.winner")] : []),
            ...(auctionStatus !== "upcoming"
              ? [
                  animalType === "camel"
                    ? t("singleAuction.camelStatus")
                    : t("singleAuction.horseStatus"),
                ]
              : []),
            t("actions.title"),
          ]}
        />
      ) : (
        <>
          <div className="mt-4">
            <DataTable
              columns={[
                {
                  header: t("animal.id") || "رقم ",
                  accessorKey: "unique_id",
                  cell: ({ row }) => (
                    <div className="flex items-center justify-start gap-2">
                      <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-linear-to-r from-brand-500 to-apache text-white font-bold text-sm shadow-lg shadow-brand-500/20">
                        {row.original.unique_id}
                      </span>
                    </div>
                  ),
                },
                {
                  accessorKey: "animal",
                  header:
                    animalType === "camel"
                      ? t("animal.camel")
                      : t("animal.horse"),
                  cell: ({ row }) => (
                    <div className="flex gap-4 items-center justify-start">
                      <Avatar className="size-16 rounded-xl ring-2 ring-gray-100 shadow-lg overflow-hidden order-1">
                        <AvatarImage
                          src={row.original.main_image?.url}
                          alt={row.original.animal.name}
                          className="object-cover size-16"
                        />
                        <AvatarFallback className="bg-linear-to-br from-gin to-dawn-pink">
                          <ImageIcon className="size-6 text-brand-500" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col items-start gap-0.5 order-2">
                        <span className="font-bold text-gray-900 text-base">
                          {row.original.animal.name}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-sm">
                            {t("horseGroup.father")}:
                            <span className="font-semibold ms-1">
                              {row.original.animal.father_name || "-"}
                            </span>
                          </span>
                          <span className="text-sm">
                            {t("horseGroup.mother")}:
                            <span className="font-semibold ms-1">
                              {row.original.animal.mother_name || "-"}
                            </span>
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-1 rounded-full border-2 border-gray-200 bg-gray-50 text-gray-600 text-xs font-medium">
                          <Calendar className="size-3.5 text-gray-500" />
                          <span>
                            {formatDateOfBirthDisplay(row.original.animal.date_of_birth)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ),
                },
                {
                  accessorKey: "country",
                  header: t("auctionDetails.address"),
                  cell: ({ row }) => (
                    <div className="flex items-center justify-start gap-2">
                      <div className="p-2 rounded-full bg-azure/10">
                        <MapPin className="size-4 text-azure" />
                      </div>
                      <div className="flex flex-col items-start">
                        <span className="font-medium text-gray-800">
                          {row.original.country}
                        </span>
                        <span className="text-sm text-gray-500">
                          {row.original.state}
                        </span>
                      </div>
                    </div>
                  ),
                },
                {
                  accessorKey: "owner_name",
                  header:
                    animalType === "horse"
                      ? t("animal.horseOwner")
                      : t("animal.camelOwner"),
                  cell: ({ row }) => (
                    <div className="flex items-center justify-start gap-2">
                      <div className="p-2 rounded-full bg-dawn-pink">
                        <User className="size-4 text-camel" />
                      </div>{" "}
                      <span className="font-medium text-gray-800">
                        {row.original.owner_name || "_"}
                      </span>
                    </div>
                  ),
                },
                {
                  accessorKey: "status",
                  header:
                    animalType === "camel"
                      ? t("singleAuction.camelStatus")
                      : t("singleAuction.horseStatus"),
                  cell: ({ row }: { row: Row<SingleAuctionIndex> }) => {
                    // If auction is active/live, show "مباشر" (live) instead of animal status
                    const displayStatus =
                      row.original.auction_state === "active"
                        ? "live"
                        : row.original.status;
                    return (
                      <div className="flex justify-start">
                        <StatusBadge
                          status={displayStatus}
                          label={t(`status.${displayStatus}`)}
                        />
                      </div>
                    );
                  },
                },
                ...(status && status === "pending"
                  ? []
                  : [
                      {
                        accessorKey: "auction_group_id",
                        header: t("all.sortState"),
                        cell: ({ row }: { row: Row<SingleAuctionIndex> }) => (
                          <div className="flex items-center justify-center">
                            {row.original.auction_group_id ? (
                              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-linear-to-r from-brand-500 to-pine-green text-white shadow-lg shadow-brand-500/20">
                                <Check className="size-4" />
                                <span className="text-xs font-semibold">
                                  {t("all.true")}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-linear-to-r from-red-500 to-rose-500 text-white shadow-lg shadow-red-500/20">
                                <X className="size-4" />
                                <span className="text-xs font-semibold">
                                  {t("all.false")}
                                </span>
                              </div>
                            )}
                          </div>
                        ),
                      },
                    ]),
                {
                  accessorKey: "actions",
                  header: t("actions.title"),
                  cell: ({ row }) => (
                    <div className="flex justify-start">
                      <SingleAuctionSettings
                        animal_type={animalType}
                        id={row.original.id}
                        status={row.original.status}
                        canEdit={row.original.can_edit_status}
                        auction_group_id={
                          row.original.auction_group_id || undefined
                        }
                        canDelete={row.original.can_delete}
                      />
                    </div>
                  ),
                },
              ]}
              data={displayedRows}
            />
          </div>
          {!hideToggle && shouldShowToggle && (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={toggleShowAll}
                className="group flex items-center gap-2 px-6 py-2.5 rounded-full bg-linear-to-r from-brand-500 to-apache text-white font-semibold shadow-lg shadow-brand-500/30 hover:shadow-xl hover:shadow-brand-500/40 transition-all duration-300 hover:scale-105"
              >
                {effectiveShowAll
                  ? t("actions.showLess")
                  : t("actions.showAll")}
                <svg
                  className={`size-4 transition-transform duration-300 ${effectiveShowAll ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
