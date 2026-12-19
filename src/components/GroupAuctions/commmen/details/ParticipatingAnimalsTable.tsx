import TablePagination from "@/components/common/Pagination/TablePagination";
import { Meta } from "@/components/common/Pagination/types";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { request } from "@/CubeFetcher";
import DataTable from "@/modules/dataTable";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import CreateSingleAuction from "../../SingleAuctions/CreateSingleAuction";
import { SingleAuctionIndex } from "../../types";
import SingleAuctionSettings from "../../SingleAuctions/singleAuctionSettings";
import { useTranslation } from "react-i18next";
import {
  Check,
  RotateCcw,
  X,
  MapPin,
  Calendar,
  User,
  ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusBadge, AuctionStateBadge } from "@/components/ui/status-badge";
import { formatDateOfBirthDisplay } from "@/utils/animalDateOfBirth";
import { Row } from "@tanstack/react-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Button from "@/components/ui/button/Button";
import { RangeDatePicker } from "@/components/common/RangeDatePicker";
import { DayGroup } from "./GroupsSection/types";
import SelectWithSearch from "@/components/common/SelectWithSearch";
import BackButton from "@/components/common/BackButton";
import { canManageGroupAuctionAnimals } from "../../utils/invalidateGroupAuctionQueries";

export default function ParticipatingAnimalsTable() {
  const { groupId, animalType, state, type } = useParams<{
    groupId?: string;
    animalType?: "horse" | "camel";
    state?: string;
    type?: string;
  }>();

  const [searchParams] = useSearchParams();
  const status = searchParams.get("status");
  const auction_state = searchParams.get("auction_state");
  const [cursor, setCursor] = useState("");

  // FILTERS
  const [dateRange, setDateRange] = useState<{ from?: string; to?: string }>();
  const [auctionState, setState] = useState<string>(auction_state || "");
  const [animalStatus, setAnimalStatus] = useState<string>(status || "");
  const [auctionGroup, setAuctionGroup] = useState<string>("");

  function resetFilter() {
    setDateRange({ from: undefined, to: undefined });
    setState(auction_state ?? "");
    setAnimalStatus(status ?? "");
    setAuctionGroup("");
  }
  useEffect(() => {
    setCursor("");
  }, [dateRange, state, animalStatus, auctionGroup]);

  const { data, isLoading } = useQuery({
    queryKey: [
      "auctions",
      "single",
      groupId,
      cursor,
      animalStatus,
      auctionState,
      auctionGroup,
    ],
    queryFn: () => {
      const params = new URLSearchParams({
        per_page: "7",
        cursor,
      });

      if (animalStatus) {
        params.append("status", animalStatus);
      }

      if (auctionState) {
        params.append("auction_state", auctionState);
      }
      if (auctionGroup) params.append("auction_group_id", auctionGroup);
      console.log(params.toString());
      return request<{ data: SingleAuctionIndex[]; meta: Meta }>(
        `/admin/group-auctions/${groupId}/single-auctions?${params.toString()}`,
      );
    },
    placeholderData: keepPreviousData,
    enabled: !!groupId,
  });
  const groups = useQuery({
    queryKey: ["group"],
    queryFn: () =>
      request<{ data: DayGroup[]; meta: Meta }>(
        `/admin/auction-groups/group-auctions/${groupId}`,
      ),
  });
  const { t } = useTranslation();
  const title = auction_state
    ? auction_state === "upcoming"
      ? animalType === "horse"
        ? "horsesIn"
        : "camelsIn"
      : auction_state === "ended"
        ? animalType === "horse"
          ? "horsesSold"
          : "camelsSold"
        : undefined
    : animalType === "horse"
      ? "horse"
      : "camel";

  const lan = localStorage.getItem("language");
  return (
    <>
      <title>
        {`${t("titles.ataya")}${t(`groupAuctionDetails.${title}`)}`}
      </title>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex justify-between items-center">
          <h2
            className={cn(
              "text-lg font-semibold dark:text-white/90",
              auction_state === "upcoming" && "text-amber-700",
            )}
          >
            {t(`groupAuctionDetails.${title}`)}
          </h2>
          <div className="flex items-center gap-2">
            {canManageGroupAuctionAnimals(state) && (
              <CreateSingleAuction
                animalType={animalType || "horse"}
                groupId={groupId}
                withSort
              />
            )}
            <BackButton />
          </div>
        </div>
        {/* FILTERS */}
        <div className="flex flex-wrap items-start sm:items-center gap-4 pt-5 sm:px-6 px-2 my-2 w-full">
          {/* Date Range */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:w-auto w-full">
            <span className="font-semibold whitespace-nowrap">
              {t("all.dataRange")}
            </span>
            <RangeDatePicker
              value={dateRange}
              onChange={setDateRange}
              className="w-full sm:w-[180px]"
            />
          </div>

          {/* Auction State */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:w-auto w-full">
            <span className="font-semibold whitespace-nowrap">
              {t("auctionDetails.auctionStatus")}
            </span>
            <Select
              dir={lan === "ar" ? "rtl" : "ltr"}
              value={auctionState}
              onValueChange={setState}
              disabled={!!auction_state}
            >
              <SelectTrigger
                className={cn(
                  "w-full sm:w-[180px]",
                  auctionState === "active"
                    ? "bg-success-50 text-success-900 focus:bg-success-50 focus:text-success-900 ring-2 ring-success-100"
                    : auctionState === "upcoming"
                      ? "bg-yellow-50 text-yellow-900 focus:bg-yellow-50 focus:text-yellow-900 ring-2 ring-yellow-100"
                      : "bg-gray-50 text-gray-900 focus:bg-gray-50 focus:text-gray-900 ring-2 ring-gray-100",
                )}
              >
                <SelectValue placeholder={t("status.selectStatus")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="upcoming">{t("status.upcoming")}</SelectItem>
                <SelectItem value="active">{t("status.active")}</SelectItem>
                <SelectItem value="ended">{t("status.ended")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Animal Status */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:w-auto w-full">
            <span className="font-semibold whitespace-nowrap">
              {animalType === "horse"
                ? t("singleAuction.horseStatus")
                : t("singleAuction.camelStatus")}
            </span>
            <Select
              dir={lan === "ar" ? "rtl" : "ltr"}
              value={animalStatus}
              onValueChange={setAnimalStatus}
              disabled={!!status}
            >
              <SelectTrigger
                className={cn(
                  "w-full sm:w-[180px]",
                  animalStatus === "rejected"
                    ? "bg-red-50 text-red-900 focus:bg-red-50 focus:text-red-900 ring-2 ring-red-100"
                    : animalStatus === "pending"
                      ? "bg-yellow-50 text-yellow-900 focus:bg-yellow-50 focus:text-yellow-900 ring-2 ring-yellow-100"
                      : animalStatus === "sold"
                        ? "bg-gray-50 text-gray-900 focus:bg-gray-50 focus:text-gray-900 ring-2 ring-gray-100"
                        : animalStatus === "accepted"
                          ? "bg-success-50 text-success-900 focus:bg-success-50 focus:text-success-900 ring-2 ring-success-100"
                          : "bg-slate-50 text-slate-900 focus:bg-slate-50 focus:text-slate-900 ring-2 ring-slate-100",
                )}
              >
                <SelectValue placeholder={t("status.selectStatus")} />
              </SelectTrigger>
              <SelectContent>
                {[
                  "pending",
                  "accepted",
                  "rejected",
                  "withdrawn",
                  "sold",
                  "unsold",
                ].map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`status.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Auction Group */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:w-auto w-full">
            <span className="font-semibold whitespace-nowrap">
              {t("room.name")}
            </span>
            <SelectWithSearch
              buttonClass="w-full sm:w-[180px]"
              placeholder={t("room.select")}
              value={auctionGroup}
              setValue={setAuctionGroup}
              isLoading={groups.isLoading}
              items={
                groups.data?.data?.data?.map((item) => ({
                  id: item.id,
                  name: item.name,
                })) || []
              }
              className="max-h-60"
            />
          </div>
        </div>
        {/* Reset Button */}
        <div className="flex items-center sm:px-6 px-2 my-2">
          <Button variant="outline" onClick={resetFilter}>
            {t("all.resetFilter")}
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>

        <div className="mt-4">
          <DataTable
            columns={[
              {
                header: t("animal.id") || "رقم الإبل",
                accessorKey: "unique_id",
                cell: ({ row }) => (
                  <div className="flex items-center justify-end gap-2">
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
                          {formatDateOfBirthDisplay(
                            row.original.animal.date_of_birth,
                          )}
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
              ...(type && type === "public"
                ? [
                    {
                      accessorKey: "owner.name",
                      header:
                        animalType === "horse"
                          ? t("animal.horseOwner")
                          : t("animal.camelOwner"),
                      cell: ({
                        row,
                      }: {
                        row: { original: SingleAuctionIndex };
                      }) => (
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
                  ]
                : []),
              {
                accessorKey: "status",
                header:
                  animalType === "camel"
                    ? t("singleAuction.camelStatus")
                    : t("singleAuction.horseStatus"),
                cell: ({ row }: { row: Row<SingleAuctionIndex> }) => (
                  <div className="flex justify-end">
                    <StatusBadge
                      status={row.original.status}
                      label={t(`status.${row.original.status}`)}
                    />
                  </div>
                ),
              },
              {
                accessorKey: "auction_state",
                header: t("auctionDetails.auctionStatus"),
                cell: ({ row }: { row: Row<SingleAuctionIndex> }) => (
                  <div className="flex justify-end">
                    <AuctionStateBadge
                      state={row.original.auction_state}
                      label={t(`status.${row.original.auction_state}`)}
                    />
                  </div>
                ),
              },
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
              {
                accessorKey: "actions",
                header: t("actions.title"),
                cell: ({ row }) => (
                  <div className="flex justify-end">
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
            isLoading={isLoading}
            data={data?.data?.data || []}
          />
        </div>
        {data?.data?.meta && (
          <TablePagination meta={data.data.meta} setCursor={setCursor} />
        )}
      </div>
    </>
  );
}
