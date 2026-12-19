// import DeleteButton from "@/components/common/DeleteButton";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Eye,
  Loader2,
  Settings,
  Trash2,

  // , Trash2, Upload
} from "lucide-react";
import { useState } from "react";
// import { toast } from "react-toastify";
import EditAuctionDate from "./EditDate/EditDate";
import CreateGroupAuction from "./Create/CreateGroupAuction";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import UploadCatalog from "./Create/UploadCatalog";
import EditLiveVideo from "./Create/EditLiveVideo";
import { toast } from "react-toastify";
import { request } from "@/CubeFetcher";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/components/common/DeleteButton";
import { AnnualAuction } from "../types";

export default function SettingsButton({
  id,
  className,
  data,
}: {
  id: string;
  className?: string;
  data: AnnualAuction;
}) {
  const lan = localStorage.getItem("language");
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await request(`/admin/group-auctions/${id}`, {
        method: "delete",
      });

      if (res.success) {
        queryClient.invalidateQueries({
          queryKey: ["auctions", "group", data.auction_type],
        });
        toast.success(t("actions.deleted"));
      }
      return res;
    },
  });
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="bg-gray-100 text-gray-800 text-sm  py-1 px-2 rounded-sm"
          size={"sm"}
        >
          {t("settingsButton.title")}
          <Settings className="size-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={className}
        align="start"
        dir={lan === "ar" ? "rtl" : "ltr"}
      >
        <div className={cn("flex flex-col space-y-2")}>
          <UploadCatalog id={id} data={data.catalog} />

          {data.auction_state === "upcoming" && (
            <>
              <CreateGroupAuction id={id} type={data.auction_type} edit />
              <EditAuctionDate id={id} type={data.auction_type} />
            </>
          )}
          <Link
            to={{
              pathname: `/group-auctions/${id}`,
              search: `type=${data.auction_type}`,
            }}
          >
            <Button
              variant="ghost"
              className="bg-dawn-pink text-brand-700 text-sm  py-1 px-2 rounded-sm flex justify-between w-full"
              size={"sm"}
            >
              {t("actions.details")}
              <Eye className="size-4" />
            </Button>
          </Link>
          {data.auction_state !== "ended" && (
            <EditLiveVideo
              id={id}
              data={data.videos}
              max={Number(data.max_allowed_day) || 1}
            />
          )}
          {data.can_delete && (
            <DeleteButton
              trigger={
                <Button
                  variant="ghost"
                  className="bg-red-50 text-red-800 text-sm  py-1 px-2 rounded-sm flex justify-between"
                  size={"sm"}
                >
                  {t("actions.delete")}
                  {deleteMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Trash2 className="size-4" />
                  )}
                </Button>
              }
              className="space-y-2 max-w-fit"
              onClick={() => deleteMutation.mutate()}
            />
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
