import { useEffect, useMemo, useState } from "react";
import SortableDataTable from "@/modules/SortableDataTable.tsx/Index";
import { Group } from "@/components/GroupAuctions/SingleAuctions/Group/types";
import { ChevronDown, Loader2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { useSortGroupStore } from "../SortingDetailsStore";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import TableSkeleton from "@/components/common/TableSkeleton";
import { useParams } from "react-router";
import GroupSettings from "./GroupSettings";
import { toast } from "react-toastify";
import { t } from "i18next";
import useDebounce from "@/hooks/useDebounce";
import { StatusBadge } from "@/components/ui/status-badge";
import { useYearlyAuctionSocketContext } from "@/lib/socket";
import { SaudiRiyalIcon } from "@/components/icons/SaudiRiyalIcon";
interface ParticipatingAnimalsTableProps {
  day: string;
  canEdit?: boolean;
  animalType?: "horse" | "camel";
  showAllRowsInitially?: boolean;
}

/** Initial rows + each “عرض المزيد”; full list still loaded (per_page=1000) for save. */
const FE_CHUNK_SIZE = 10;

export default function HorseGroupsTable({
  day,
  canEdit,
  animalType = "horse",
  showAllRowsInitially = false,
}: ParticipatingAnimalsTableProps) {
  const { groupId: storeGroupId } = useSortGroupStore();
  const { id: routeId } = useParams<{
    id?: string;
  }>();
  // Use route param id as fallback if store hasn't been populated yet
  const groupId = storeGroupId || routeId;
  const { type } = useParams<{
    type?: string;
  }>();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 800);
  const [visibleCount, setVisibleCount] = useState(FE_CHUNK_SIZE);

  // Get active auction group ID from socket context (table updates via query invalidation on closed)
  const { auctionGroupId: activeAuctionGroupId } =
    useYearlyAuctionSocketContext();

  const groups = useQuery({
    queryKey: ["groups", groupId, day, status, debouncedSearch],
    queryFn: () => {
      if (!groupId) {
        throw new Error("Group ID is required");
      }
      const params = new URLSearchParams({
        per_page: "1000",
        day_number: day,
      });
      if (status) params.append("status", status);
      if (debouncedSearch) params.append("search", debouncedSearch);
      return request<{ data: Group[]; meta: { next_cursor?: string | null } }>(
        `/admin/auction-groups/group-auctions/${groupId}?${params.toString()}`,
      );
    },
    enabled: !!groupId, // Only run query when groupId is available
  });
  const [data, setData] = useState<Group[]>([]);

  const [initialData, setInitialData] = useState<Group[]>([]);
  useEffect(() => {
    setData([]);
    setInitialData([]);
    setVisibleCount(FE_CHUNK_SIZE);
  }, [day, status, debouncedSearch]);

  useEffect(() => {
    const newData = groups.data?.data?.data ?? [];
    setData(newData);
    setInitialData(newData);
    setVisibleCount(
      showAllRowsInitially && newData.length > 0
        ? newData.length
        : Math.min(FE_CHUNK_SIZE, newData.length),
    );
  }, [groups.data, showAllRowsInitially]);

  const visibleRange = useMemo(() => {
    const end = Math.min(visibleCount, data.length);
    return { start: 0, end };
  }, [visibleCount, data.length]);

  const queryClient = useQueryClient();
  const lan = localStorage.getItem("language");
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await request(`/admin/auction-groups/sort`, {
        method: "PATCH",
        body: values,
      });
      if (res.success) {
        setData([]);
        setInitialData([]);
        setVisibleCount(FE_CHUNK_SIZE);
        queryClient.invalidateQueries({ queryKey: ["groups"] });
        toast.success(t("actions.updated"));
      }

      return res;
    },
    onError: (e: any) => {
      if (e?.errors?.errors) {
        toast.error(e.errors.errors);
      }
      console.error(e);
    },
  });
  function onSubmit() {
    const payload = {
      day_number: day,
      group_auction_id: groupId,
      groups: data.map((item, idx) => ({
        id: item.id,
        day_order: idx + 1,
      })),
    };
    console.log(payload);
    mutation.mutate(payload);
  }
  const isOrderChanged = data.some(
    (item, index) => item.id !== initialData[index]?.id,
  );
  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:w-auto w-full  mt-3">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("actions.search")}
          dir={lan === "ar" ? "rtl" : "ltr"}
          className="bg-gray-50 border-none rounded-xl px-3 py-2 sm:w-72"
        />
      </div>
      <div className="my-2 flex items-center justify-start gap-3">
        <span className="font-semibold whitespace-nowrap">
          {t("auctionDetails.status")}
        </span>
        <Select
          dir={lan === "ar" ? "rtl" : "ltr"}
          value={status || "all"}
          onValueChange={(val) => setStatus(val === "all" ? "" : val)}
        >
          <SelectTrigger
            className={cn(
              "w-full sm:w-[180px] rounded-xl",
              status === "rejected"
                ? "bg-red-50 text-red-900 focus:bg-red-50 focus:text-red-900 ring-2 ring-red-100"
                : status === "pending"
                  ? "bg-yellow-50 text-yellow-900 focus:bg-yellow-50 focus:text-yellow-900 ring-2 ring-yellow-100"
                  : status === "sold"
                    ? "bg-gray-50 text-gray-900 focus:bg-gray-50 focus:text-gray-900 ring-2 ring-gray-100"
                    : status === "skipped"
                      ? "bg-linen text-azure-deep focus:bg-linen focus:text-azure-deep ring-2 ring-apache/40"
                    : status === "accepted"
                      ? "bg-success-50 text-success-900 focus:bg-success-50 focus:text-success-900 ring-2 ring-success-100"
                      : "bg-slate-50 text-slate-900 focus:bg-slate-50 focus:text-slate-900 ring-2 ring-slate-100",
            )}
          >
            <SelectValue placeholder={t("status.selectStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("actions.showAll")}</SelectItem>
            {["pending", "withdrawn", "sold", "unsold", "skipped"].map((item) => (
              <SelectItem key={item} value={item}>
                {t(`status.${item}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="mt-4 bg-white border rounded-xl">
        {groups.isFetching && data.length === 0 ? (
          <TableSkeleton
            cols={[
              "#",
              t("animal.horse"),
              t("horseGroup.lastPrice"),
              t("auctionDetails.enteryPrice"),
              t("status.title"),
            ]}
          />
        ) : (
          <SortableDataTable
            columns={[
              {
                accessorKey: "group_order",
                header: "#",
                cell: ({ row }) => {
                  const idx = data.findIndex((g) => g.id === row.original.id);
                  const displayOrder =
                    idx >= 0 ? idx + 1 : row.original.group_order;
                  return (
                    <div className="flex items-center justify-center px-2 rounded-full ring-1 ring-brand-500">
                      <span className="font-bold text-xl text-brand-500">
                        {displayOrder}
                      </span>
                    </div>
                  );
                },
              },
              {
                accessorKey: "animal.name",
                header: t("animal.horse"),
                cell: ({ cell, row }) => {
                  const today = new Date();
                  const birthDateStr = row.original.animal?.date_of_birth;

                  let ageLabel = t("horseGroup.undefiend");

                  if (birthDateStr) {
                    const birth = new Date(birthDateStr);
                    if (!isNaN(birth.getTime())) {
                      const yearDiff =
                        today.getFullYear() - birth.getFullYear();
                      const monthDiff = today.getMonth() - birth.getMonth();

                      if (yearDiff > 0 || (yearDiff === 0 && monthDiff >= 0)) {
                        // عمر بالسنوات إذا كان على الأقل سنة واحدة
                        ageLabel =
                          yearDiff > 0
                            ? `${yearDiff} ${t("all.year")}`
                            : `${monthDiff} ${t("all.year")}`;
                      } else {
                        // تواريخ غير منطقية (تاريخ ميلاد في المستقبل مثلاً)
                        ageLabel = t("horseGroup.undefiend");
                      }
                    } else {
                      // تاريخ غير صالح
                      ageLabel = t("horseGroup.undefiend");
                    }
                  }
                  return (
                    <div className="flex gap-2 items-center justify-start">
                      <Avatar className="size-16 rounded-xl text-xs">
                        <AvatarImage
                          src={row.original.main_image?.url}
                          alt="@shadcn"
                          className="object-contain size-16 rounded-xl"
                        />
                      </Avatar>
                      <div className="flex flex-col justify-start items-start gap-1">
                        <span className="font-bold">
                          {cell.getValue() as string}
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
                        <div className="flex items-center gap-2">
                          <span className="bg-gray-100 text-gray-600 rounded-full p-1">
                            {t("all.age")} :{ageLabel}
                          </span>
                          <span className="bg-gray-100 text-gray-600 rounded-full p-1">
                            {t("animal.breed")} :{row.original.animal?.breed}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                },
              },

              {
                accessorKey: "starting_price",
                header: t("create.startingPrice"),
                cell: ({ row }) => (
                  <div className="flex justify-start items-center gap-1">
                    <span className="font-semibold">
                      {row.original.starting_price
                        ? String(row.original.starting_price)
                        : "—"}
                    </span>
                    {row.original.starting_price && (
                      <SaudiRiyalIcon className="size-3.5" />
                    )}
                  </div>
                ),
              },
              {
                accessorKey: "market_entry_price",
                header: t("create.entryPrice"),
                cell: ({ row }) => (
                  <div className="flex justify-start items-center gap-1">
                    <span className="font-semibold">
                      {row.original.market_entry_price
                        ? String(row.original.market_entry_price)
                        : "—"}
                    </span>
                    {row.original.market_entry_price && (
                      <SaudiRiyalIcon className="size-3.5" />
                    )}
                  </div>
                ),
              },

              ...(type && type === "public"
                ? [
                    {
                      accessorKey: "owner_name",
                      header: t("animal.horseOwner"),
                      cell: ({ row }: { row: { original: Group } }) => (
                        <div className="flex flex-col justify-start items-start gap-1">
                          <span className="font-semibold">
                            {row.original.owner?.name || "_"}
                          </span>
                          <span dir="ltr">{row.original.owner?.phone}</span>
                        </div>
                      ),
                    },
                  ]
                : []),

              {
                accessorKey: "winner_user",
                header: t("singleAuction.winner"),
                cell: ({ row }: { row: { original: Group } }) => {
                  const winner = row.original.winner_user;
                  const paddleNumber =
                    winner?.paddle_number ??
                    row.original.highest_bidder_paddle_number;
                  const noWinnerLike =
                    row.original.status === "unsold" ||
                    row.original.status === "not_sold" ||
                    row.original.status === "withdrawn" ||
                    row.original.status === "skipped";
                  if (
                    noWinnerLike ||
                    (!winner?.name && !paddleNumber)
                  )
                    return (
                      <span className="text-muted-foreground">—</span>
                    );
                  return (
                    <div className="flex flex-col justify-start items-start gap-1">
                      {winner?.name && (
                        <span className="font-semibold">{winner.name}</span>
                      )}
                      {paddleNumber && (
                        <span dir="ltr">{paddleNumber}</span>
                      )}
                    </div>
                  );
                },
              },

              {
                accessorKey: "starting_price",
                header: t("horseGroup.lastPrice"),
                cell: ({ row }) => {
                  // Use winning_bid.amount when present, else last_price (socket), else 0.00 (no starting price at beginning).
                  const bid = row.original.winning_bid;
                  const amount = bid
                    ? bid.amount
                    : (row.original.last_price ?? "0.00");

                  return (
                    <div className="flex flex-col justify-start items-start gap-1">
                      <span className="text-brand-500 font-semibold flex items-center justify-center gap-2">
                        {amount}
                        <SaudiRiyalIcon className="size-4" />
                      </span>
                      {/* <span className="text-xs">اخر تحديث : قبل 13 دقيقة</span> */}
                    </div>
                  );
                },
              },
              {
                accessorKey: "status",
                header: t("status.title"),
                cell: ({ row }) => {
                  // If this is the active auction group, show "live" status
                  const isActive = activeAuctionGroupId === row.original.id;
                  const displayStatus = isActive
                    ? "live"
                    : row.original.status === "pending"
                      ? "upcoming"
                      : row.original.status;
                  return (
                    <StatusBadge
                      status={displayStatus}
                      label={t(`status.${displayStatus}`)}
                    />
                  );
                },
              },

              {
                accessorKey: "actions",
                header: t("actions.title"),
                cell: ({ row }) => (
                  <div className="flex items-center justify-center gap-3">
                    <GroupSettings
                      group={row.original}
                      day={day}
                      canEdit={canEdit}
                      animalType={animalType}
                    />
                  </div>
                ),
              },
            ]}
            data={data}
            setData={setData}
            disabled={!canEdit}
            visibleRange={visibleRange}
          />
        )}
      </div>
      {data.length > visibleCount && (
        <div className="flex justify-center mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setVisibleCount((c) => Math.min(c + FE_CHUNK_SIZE, data.length))
            }
            className="flex items-center gap-2 px-5 py-2 rounded-xl border-gray-300 hover:bg-gray-100"
          >
            <ChevronDown className="w-4 h-4" />
            {t("actions.showMore")}
          </Button>
        </div>
      )}

      {groups.isFetching && data.length > 0 && (
        <div className="flex justify-center mt-2">
          <Loader2 className="h-5 w-5 animate-spin text-gray-500" />
        </div>
      )}
      {canEdit && (
        <div className="mt-3 flex flex-wrap gap-3">
          <Button
            className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
            type="submit"
            onClick={onSubmit}
            isLoading={mutation.isPending}
            disabled={!isOrderChanged}
          >
            {t("actions.save")}
          </Button>
          <Button
            className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
            variant="secondary"
            onClick={() => {
              setData(initialData);
            }}
          >
            {t("actions.cancel")}
          </Button>
        </div>
      )}
    </>
  );
}
