import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem } from "@/components/ui/select";
import { request } from "@/CubeFetcher";
import { cn } from "@/lib/utils";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ParticipatingUser } from "./types";
import { Loader2 } from "lucide-react";
import { getPaddleLabel, getPaddleUniqueId, getUserDisplayName } from "./paddleUtils";

interface SelectWithSearchProps {
  trigger: React.ReactNode;
  placeholder?: string;
  className?: string;
  setValue: (nextValue: string) => void;
  value?: string;
  groupId: string;
}

export default function UsersWithPaddlesSelect({
  trigger,
  placeholder,
  setValue,
  value,
  className,
  groupId,
}: SelectWithSearchProps) {
  const lan = localStorage.getItem("language");
  const { t } = useTranslation();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["paddle", "users", groupId],
    queryFn: () =>
      request<{ data: ParticipatingUser[] }>(
        `/admin/group-auctions/${groupId}/paddles/with-active`
      ),
    placeholderData: keepPreviousData,
  });

  const filteredUsers = useMemo(() => {
    const rows = data?.data?.data ?? [];
    const q = search.trim().toLowerCase();

    if (!q) return rows;

    return rows.filter((u) => {
      // Include paddle label, unique id, paddle number, and user name in search
      const paddleLabel = getPaddleLabel(u);
      const paddleUniqueId = getPaddleUniqueId(u);
      const userName = getUserDisplayName(u);
      const paddleNumber = String(u.paddle_number || "").toLowerCase();
      
      const haystack = [
        userName,
        paddleLabel,
        paddleUniqueId,
        paddleNumber,
        u.phone,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [data, search]);

  return (
    <Select
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) setSearch("");
      }}
      onValueChange={(nextValue) => nextValue && setValue(nextValue)}
      value={value}
      dir={lan === "ar" ? "rtl" : "ltr"}
    >
      {trigger}

      <SelectContent
        side="top"
        className={cn(
          "p-0 overflow-hidden rounded-xl border shadow-lg w-full",
          className
        )}
      >
        <div className="sticky -top-1 z-20 bg-background border-b p-2 w-full">
          <Input
            placeholder={placeholder ?? t("actions.search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
            onKeyDown={(e) => e.stopPropagation()}
            className="h-9"
          />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : filteredUsers.length ? (
          filteredUsers.map((item) => {
            const paddleLabel = getPaddleLabel(item);
            const userName = getUserDisplayName(item);
            return (
              <SelectItem
                key={item.id}
                value={item.id}
                className="flex justify-between gap-2"
              >
                <span className="font-semibold truncate text-red-600">
                  {paddleLabel || item.id}
                </span>
                {userName && (
                  <span className="text-sm text-muted-foreground truncate">
                    {userName}
                  </span>
                )}
                <span className="text-sm" dir="ltr">
                  {item.phone}
                </span>
              </SelectItem>
            );
          })
        ) : (
          <div className="py-6 text-center text-sm text-muted-foreground">
            {t("actions.noData")}
          </div>
        )}
      </SelectContent>
    </Select>
  );
}
