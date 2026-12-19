import { AspectRatio } from "@radix-ui/react-aspect-ratio";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import { Offer } from "./types";
import { useTranslation } from "react-i18next";
import { StatusBadge } from "../ui/status-badge";
import { Eye, Loader2, SaudiRiyal, Trash2 } from "lucide-react";
import DeleteButton from "../common/DeleteButton";
import { Button } from "../ui/button";
import { useMutation } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
export default function OfferCard({
  offer,
  onDelete,
}: {
  offer: Offer;
  onDelete?: (id: string) => void;
}) {
  const { t } = useTranslation();
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await request(`/admin/offers/${offer?.id}`, {
        method: "delete",
      });

      if (res.success) {
        onDelete?.(offer.id);
        toast.success(t("actions.deleted"));
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
      console.log(e);
    },
  });
  return (
    <Card className="flex-1 p-0 overflow-hidden rounded-2xl shadow-xl bg-white dark:bg-gray-900 gap-3 transition-all hover:-translate-y-1 duration-500 ">
      <CardHeader className="p-0 relative">
        <AspectRatio ratio={16 / 12}>
          <img
            src={offer.main_image.url}
            alt="offer"
            className="h-full w-full object-cover transition-all hover:scale-105 duration-300"
          />
        </AspectRatio>

        {/* Top-right badges */}
        <div className="absolute top-3 right-3 flex gap-2">
          <StatusBadge
            status={offer.status}
            label={t(`status.${offer.status}`)}
          />
          {offer.animal_type === "camel" && (
            <Badge className="bg-black/50 text-white px-2 py-1 rounded-full text-xs font-bold shadow-md">
              {offer.is_group ? t("auctions.group") : t("auctions.single")}
            </Badge>
          )}
        </div>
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
            className="w-auto space-y-3 p-3"
          />
        </div>
      </CardHeader>

      <CardContent className="gap-2">
        <div className="flex justify-between text-xs text-gray-500">
          {/* Title */}
          <h3 className="font-bold text-lg line-clamp-1">{offer.title}</h3>
          <span className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
            #{offer.unique_id ?? offer.id}
          </span>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 line-clamp-1">
          {offer.description}
        </p>
      </CardContent>

      <CardFooter className="px-4 mt-auto mb-2 flex items-center justify-between">
        <a
          href={`/${offer.animal_type}/livestream/${offer.id}`}
          className="w-fit p-2 text-brand-500 text-center bg-brand-50 hover:bg-brand-100 dark:bg-gray-800 dark:hover:bg-gray-700 py-2 rounded-full font-medium text-sm transition flex items-center justify-center gap-2 "
        >
          {t("actions.details")}
          <Eye className="size-4" />
        </a>
        <span className="text-brand-500 flex items-center gap-1 font-semibold">
          {offer.price}
          <SaudiRiyal className="size-5" />
        </span>
      </CardFooter>
    </Card>
  );
}
