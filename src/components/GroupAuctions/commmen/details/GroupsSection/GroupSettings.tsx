import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Eye, RotateCcw, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import EditGroupDetails from "./EditGroupDetails";
import { Group } from "@/components/GroupAuctions/SingleAuctions/Group/types";
import { Link, useSearchParams } from "react-router";
import { useSortGroupStore } from "../SortingDetailsStore";
import DeleteSingleAuction from "@/components/GroupAuctions/SingleAuctions/DeleteSingleAuctions";
import { useYearlyAuctionSocketContextOptional } from "@/lib/socket";

export default function GroupSettings({
  group,
  day,
  canEdit,
  animalType,
}: {
  group: Group;
  day: string;
  canEdit?: boolean;
  animalType: "horse" | "camel";
}) {
  const lan = localStorage.getItem("language");
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");

  const [isOpen, setIsOpen] = useState(false);
  const [showRebidConfirm, setShowRebidConfirm] = useState(false);
  const [rebidRequesting, setRebidRequesting] = useState(false);
  const [rebidRequested, setRebidRequested] = useState(false);
  const { t } = useTranslation();
  const { groupId } = useSortGroupStore();
  const queryClient = useQueryClient();
  const socketContext = useYearlyAuctionSocketContextOptional();

  const isSkipped =
    group.status === "skipped" ||
    (group as { state?: string }).state === "skipped";

  const showRebidAction = isSkipped;

  useEffect(() => {
    if (!socketContext || !group.id) return;
    const unreg = socketContext.registerOnRebidRequested((payload) => {
      if (payload.auctionGroupId !== group.id) return;
      setRebidRequesting(false);
      if (payload.success) {
        setRebidRequested(true);
        toast.success(t("YEARLY_AUCTION_LIVE.reopen_skipped_toast_success"));
        queryClient.setQueriesData(
          { queryKey: ["groups"], predicate: () => true },
          (old: unknown) => {
            if (!old || typeof old !== "object") return old;
            const o = old as {
              data?: { data?: unknown[]; meta?: unknown };
            };
            const inner = o?.data;
            const arr = inner && "data" in inner ? inner.data : undefined;
            if (!Array.isArray(arr)) return old;
            const updated = arr.map((item: unknown) => {
              const i = item as { id?: string };
              return i?.id === group.id
                ? { ...i, status: "rebid_requested" }
                : item;
            });
            return {
              ...o,
              data: inner ? { ...inner, data: updated } : o.data,
            };
          }
        );
      } else {
        toast.error(
          payload.message || t("YEARLY_AUCTION_LIVE.reopen_skipped_toast_error"),
        );
      }
    });
    return unreg;
  }, [socketContext, group.id, queryClient]);

  const handleRequestRebid = () => {
    if (rebidRequesting || rebidRequested) return;
    if (!socketContext) {
      toast.error(t("YEARLY_AUCTION_LIVE.reopen_skipped_toast_error"));
      return;
    }
    setShowRebidConfirm(true);
  };

  const confirmRequestRebid = () => {
    if (rebidRequesting || rebidRequested) return;
    if (!socketContext) {
      toast.error(t("YEARLY_AUCTION_LIVE.reopen_skipped_toast_error"));
      return;
    }
    setRebidRequesting(true);
    setShowRebidConfirm(false);
    setIsOpen(false);
    socketContext.requestRebid(group.id);
  };
  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            className="bg-gray-100 text-gray-800 text-sm  py-1 px-2 rounded-sm hover:bg-gray-200 hover:text-gray-900"
            size={"sm"}
          >
            {t("settingsButton.title")}
            <Settings className="size-3.5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className={"max-w-fit"}
          align="start"
          dir={lan === "ar" ? "rtl" : "ltr"}
        >
          <div className="flex flex-col space-y-2">
            {canEdit && (
              <EditGroupDetails
                group={group}
                day={day}
                animalType={animalType}
              />
            )}
            <Link
              to={{
                pathname:
                  group.animal_type === "horse"
                    ? `/group-auctions/single-auctions/${group.first_single_auction_id}`
                    : `/group-auctions/${groupId}/single-auctions/${group.id}`,
                search: type ? `?type=${type}` : "",
              }}
            >
              <Button
                variant="ghost"
                className="bg-dawn-pink text-brand-700 text-sm w-full py-1 px-2 rounded-sm flex justify-between  hover:bg-pearl-bush hover:text-brand-800"
                size={"sm"}
              >
                {group.animal_type === "horse"
                  ? t("animal.horseDetails")
                  : t("animal.camelDetails")}
                <Eye className="size-3.5" />
              </Button>
            </Link>
            {group.animal_type === "horse" && canEdit && (
              <DeleteSingleAuction
                id={group.first_single_auction_id}
                title={t("horseGroup.delete")}
              />
            )}
            {showRebidAction && (
              <Button
                variant="ghost"
                className="bg-amber-50 text-amber-800 text-sm w-full py-1 px-2 rounded-sm flex justify-between hover:bg-amber-100 hover:text-amber-900 disabled:opacity-50"
                size="sm"
                onClick={handleRequestRebid}
                disabled={rebidRequesting || rebidRequested}
              >
                {rebidRequested
                  ? t("YEARLY_AUCTION_LIVE.rebid_status_done")
                  : rebidRequesting
                    ? t("YEARLY_AUCTION_LIVE.rebid_status_sending")
                    : t("YEARLY_AUCTION_LIVE.restart_skipped")}
                <RotateCcw className="size-3.5" />
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>

      <Dialog open={showRebidConfirm} onOpenChange={setShowRebidConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t("YEARLY_AUCTION_LIVE.reopen_skipped_confirm_title")}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {t("YEARLY_AUCTION_LIVE.reopen_skipped_confirm_body")}
          </p>
          <DialogFooter className="mt-4 flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowRebidConfirm(false)}
            >
              {t("actions.cancel") || "إلغاء"}
            </Button>
            <Button onClick={confirmRequestRebid} disabled={rebidRequesting}>
              {t("actions.confirm") || "تأكيد"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
