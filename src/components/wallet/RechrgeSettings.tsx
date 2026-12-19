import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Eye, Loader2, Settings, Trash2 } from "lucide-react";
import { useState } from "react";
import EditRechargeRequest from "./EditRechargeRequest";
import { RechargeRequests } from "./types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { t } from "i18next";
import DeleteButton from "../common/DeleteButton";
import { toast } from "react-toastify";
import { request } from "@/CubeFetcher";

export default function SettingsButton({
  data,
  className,
}: {
  data: RechargeRequests;
  className?: string;
}) {
  const lan = localStorage.getItem("language");
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await request(`/admin/wallet-top-up-requests/${data.id}`, {
        method: "delete",
      });

      if (res.success) {
        queryClient.invalidateQueries({
          queryKey: ["rechrage"],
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
        <div className={"flex flex-col space-y-2"}>
          <a href={`/wallet/recharge/${data.id}`}>
            <Button
              variant="ghost"
              className="bg-dawn-pink text-brand-700 text-sm w-full py-1 px-2 rounded-sm flex justify-between"
              size={"sm"}
            >
              {t("recharge.reqDetails")}
              <Eye className="size-3.5" />
            </Button>
          </a>

          {data.status === "pending" && <EditRechargeRequest data={data} />}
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
        </div>
      </PopoverContent>
    </Popover>
  );
}
