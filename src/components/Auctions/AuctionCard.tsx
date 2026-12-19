import { AlarmClock, Eye, Loader2, SaudiRiyal, Trash2 } from "lucide-react";
import { AspectRatio } from "../ui/aspect-ratio";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import { IAuction } from "./types";
import { useCountdown } from "@/hooks/useCountDown";
import { useTranslation } from "react-i18next";
import { StatusBadge } from "../ui/status-badge";
import { useMutation } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import DeleteButton from "../common/DeleteButton";
import { Button } from "../ui/button";

export default function AuctionCard({
  auction,
  onDelete,
}: {
  auction: IAuction;
  onDelete?: (id: string) => void;
}) {
  const { hours, minutes, seconds } = useCountdown(
    auction.auction_state === "upcoming"
      ? String(auction.auction_start_time)
      : String(auction.auction_end_time),
  );

  const { t } = useTranslation();

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await request(`/admin/auctions/${auction?.id}`, {
        method: "delete",
      });

      if (res.success) {
        onDelete?.(auction.id);
        toast.success(t("actions.deleted"));
      }
      return res;
    },
  });

  return (
    <Card className="flex-1 p-0 overflow-hidden rounded-2xl shadow-xl bg-white dark:bg-gray-900 gap-3 transition-all hover:-translate-y-1 duration-500 ">
      {/* IMAGE */}
      <CardHeader className="p-0 relative">
        <AspectRatio ratio={16 / 12}>
          <img
            src={auction.main_image.url}
            alt="auction"
            className="h-full w-full object-cover transition-all hover:scale-105 duration-300"
          />
        </AspectRatio>

        {/* Badges */}
        <div className="absolute top-3 right-3 flex gap-2">
          <StatusBadge
            status={auction.status}
            label={t(`status.${auction.status}`)}
          />

          {auction.animal_type === "camel" && (
            <Badge className="bg-black/50 text-white px-2 py-1 rounded-full text-xs font-bold shadow-md">
              {auction.is_group ? t("auctions.group") : t("auctions.single")}
            </Badge>
          )}
        </div>

        {/* Delete */}
        {!auction.has_purchase_offers && auction.auction_state !== "active" && (
          <div className="absolute top-3 left-3">
            <DeleteButton
              onClick={deleteMutation.mutate}
              trigger={
                <Button
                  variant="ghost"
                  className="bg-white/90 hover:bg-white rounded-full"
                  size={"icon"}
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 text-red-600" />
                  )}
                </Button>
              }
            />
          </div>
        )}

        {/* Countdown pill */}
        {(auction.auction_state === "upcoming" ||
          auction.auction_state === "active") && (
          <div className="absolute bottom-3 right-3">
            <div className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-full text-xs shadow">
              <AlarmClock className="w-4 h-4" />
              <span>
                {auction.auction_state === "upcoming"
                  ? t("auctions.startsIn")
                  : t("auctions.endsIn")}
              </span>
              <span className="font-mono">
                {[hours, minutes, seconds]
                  .map((v) => String(v).padStart(2, "0"))
                  .join(":")}
              </span>
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent className="gap-2">
        <div className="flex justify-between text-xs text-gray-500">
          {/* Title */}
          <h3 className="font-bold text-lg line-clamp-1">{auction.title}</h3>
          <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
            #{auction.unique_id ?? auction.id}
          </span>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 line-clamp-1">
          {auction.description}
        </p>
      </CardContent>

      {/* FOOTER */}
      <CardFooter className="px-4 mt-auto mb-2 flex items-center justify-between">
        <a
          href={`/${auction.animal_type}/auctions/${auction.id}`}
          className="w-fit p-2 text-brand-500 text-center bg-brand-50 hover:bg-brand-100 dark:bg-gray-800 dark:hover:bg-gray-700 py-2 rounded-full font-medium text-sm transition flex items-center justify-center gap-2 "
        >
          {t("actions.details")}
          <Eye className="size-4" />
        </a>
        <span className="text-brand-500 flex items-center gap-1 font-semibold">
          {auction.last_bid?.amount || auction.starting_price || "-"}
          <SaudiRiyal className="size-5" />
        </span>
      </CardFooter>
    </Card>
  );
}
