import DeleteButton from "@/components/common/DeleteButton";
import { Button } from "@/components/ui/button";
import { request } from "@/CubeFetcher";
import { cn } from "@/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { t } from "i18next";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "react-toastify";

export default function DeleteSingleAuction({
  id,
  className,
  title,
}: {
  id: string;
  className?: string;
  title?: string;
}) {
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await request(`/admin/single-auctions/${id}`, {
        method: "delete",
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["auctions", "single"] });
        queryClient.invalidateQueries({ queryKey: ["groups"] });
        toast.success(t("actions.deleted"));
      }
      return res;
    },
  });
  return (
    <DeleteButton
      onClick={deleteMutation.mutate}
      trigger={
        <Button
          variant="ghost"
          className={cn(
            "bg-red-100 text-red-800 text-sm w-full py-1 px-2 rounded-sm flex justify-between  hover:bg-red-100 hover:text-red-900",
            className,
          )}
          size={"sm"}
        >
          {title ?? t("actions.delete")}
          {deleteMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Trash2 className="size-3.5" />
          )}
        </Button>
      }
      className="w-fit p-2 space-y-2"
    />
  );
}
