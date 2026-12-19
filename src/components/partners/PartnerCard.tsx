import { cn } from "@/lib/utils";
import DeleteButton from "../common/DeleteButton";
import { Button } from "../ui/button";
import { Card, CardContent, CardFooter } from "../ui/card";
import { Partner } from "./types";
import { useState } from "react";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import CreatePartner from "./CreatePartner";
import { useTranslation } from "react-i18next";
import { Trash2 } from "lucide-react";

interface PartnerCardProps {
  partner: Partner;
  className?: string;
}

const PartnerCard = ({ partner, className }: PartnerCardProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(true);
      const res = await request(`/admin/partners/${id}`, {
        method: "DELETE",
      });

      console.log(res);
      setIsDeleting(false);
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["partners"] });
      }
    } catch {
      setIsDeleting(false);
    }
  };
  return (
    <Card
      className={cn("inline-flex flex-col items-center gap-2 p-2", className)}
    >
      <CardContent className="p-0 flex items-center justify-center">
        <img
          src={partner.media_files.logo.url}
          alt={"qawafel partner"}
          className="h-24 w-auto max-w-[220px] object-contain rounded-xl"
        />
      </CardContent>

      <CardFooter className="p-0 m-2  ">
        <div className="flex gap-2 w-full justify-center flex-row  items-center">
          <CreatePartner edit data={partner} />
          <DeleteButton
            trigger={
              <Button
                variant={"secondary"}
                className="bg-red-50 text-red-700 text-base px-3 py-2 hover:bg-red-100 hover:text-red-800 rounded-xl"
              >
                <Trash2 className="size-4" />
              </Button>
            }
            onClick={() => handleDelete(partner.id)}
            className="w-auto space-y-3 p-3"
            title={t("actions.sure")}
            isLoading={isDeleting}
          />
        </div>
      </CardFooter>
    </Card>
  );
};

export default PartnerCard;
