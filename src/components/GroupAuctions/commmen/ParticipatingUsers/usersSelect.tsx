import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem } from "@/components/ui/select";
import { request } from "@/CubeFetcher";
import { cn } from "@/lib/utils";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { UserWithoutPaddle } from "./types";
import { Loader2 } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";
import { toMoneyNumber } from "@/utils/money";

function normalizeDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/** Client-side filter: first name (first word of `name`) or phone matches the query. */
function matchesParticipant(user: UserWithoutPaddle, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const phone = user.phone ?? "";
  const qDigits = normalizeDigits(q);
  if (qDigits.length > 0) {
    const phoneDigits = normalizeDigits(phone);
    if (phoneDigits.includes(qDigits)) return true;
  }

  const nameLower = (user.name ?? "").toLowerCase().trim();
  const firstName = nameLower.split(/\s+/).filter(Boolean)[0] ?? "";
  if (firstName.includes(q)) return true;

  return false;
}

interface SelectWithSearchProps {
  trigger: React.ReactNode;
  placeholder?: string;
  className?: string;
  setValue: (value: string) => void;
  value?: string;
  groupId: string;
  setBalance: (value: number) => void;
}

const PER_PAGE = 100;

export default function UsersSelect({
  trigger,
  placeholder,
  setValue,
  value,
  className,
  groupId,
  setBalance,
}: SelectWithSearchProps) {
  const lan = localStorage.getItem("language");
  const { t } = useTranslation();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const debouncedSearch = useDebounce(search, 400);

  // Single endpoint: only users with no auction_paddle_subscription for this group (eligible for paddle purchase)
  const { data: eligibleData, isLoading, isFetching } = useQuery({
    queryKey: [
      "paddle",
      "users",
      "eligible-for-purchase",
      groupId,
      debouncedSearch,
    ],
    queryFn: () => {
      const params = new URLSearchParams({ per_page: String(PER_PAGE) });
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      return request<{ data: { data: UserWithoutPaddle[] } }>(
        `/admin/group-auctions/${groupId}/paddles/eligible-for-purchase?${params.toString()}`,
      );
    },
    enabled: !!groupId,
    placeholderData: keepPreviousData,
    // Ensure we hit the API every time the Buy Paddle modal opens
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
  });

  const serverList = useMemo((): UserWithoutPaddle[] => {
    const list = eligibleData?.data?.data ?? [];
    return Array.isArray(list) ? list : [];
  }, [eligibleData]);

  const trimmedSearch = search.trim();
  const debouncedTrimmed = debouncedSearch.trim();

  /** Server list when idle; client filter while typing or while a debounced request is in flight. */
  const displayUsers = useMemo((): UserWithoutPaddle[] => {
    const applyClient = (list: UserWithoutPaddle[]) => {
      if (!trimmedSearch) return list;
      return list.filter((u) => matchesParticipant(u, trimmedSearch));
    };

    if (debouncedTrimmed !== trimmedSearch) {
      return applyClient(serverList);
    }

    if (isFetching) {
      return applyClient(serverList);
    }

    return serverList;
  }, [serverList, trimmedSearch, debouncedTrimmed, isFetching]);

  return (
    <Select
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) setSearch("");
      }}
      onValueChange={(val) => {
        if (!val) return;

        setValue(val);

        const selectedUser =
          serverList.find((u) => u.id === val) ||
          displayUsers.find((u) => u.id === val);
        const balance = selectedUser?.available_balance;
        setBalance(toMoneyNumber(balance, 0));
      }}
      value={value}
      dir={lan === "ar" ? "rtl" : "ltr"}
    >
      {trigger}

      <SelectContent
        side="top"
        className={cn(
          "p-0 overflow-hidden rounded-xl border shadow-lg w-full",
          className,
        )}
      >
        <div className="sticky -top-1 z-20 bg-background border-b p-2 w-full">
          <div className="relative">
            <Input
              placeholder={placeholder ?? t("actions.search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
              onKeyDown={(e) => e.stopPropagation()}
              className={cn("h-9", isFetching && "pe-9")}
            />
            {isFetching ? (
              <Loader2
                className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground end-2.5"
                aria-hidden
              />
            ) : null}
          </div>
        </div>

        {isLoading && !eligibleData ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : displayUsers.length ? (
          displayUsers.map((item) => (
            <SelectItem
              key={item.id}
              value={item.id}
              className="flex justify-between gap-2"
            >
              <span className="font-medium truncate">{item.name}</span>
              <span className="text-xs text-muted-foreground truncate">
                {item.unique_id}
              </span>
              <span className="text-sm" dir="ltr">
                {item.phone}
              </span>
            </SelectItem>
          ))
        ) : (
          <div className="py-6 text-center text-sm text-muted-foreground">
            {t("actions.noData")}
          </div>
        )}
      </SelectContent>
    </Select>
  );
}
