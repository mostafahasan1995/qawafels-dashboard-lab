import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Archive, Eye, RefreshCw, Settings } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import CreateCustomer from "./CreateCustomer";
import { Customer } from "./types";
import { request } from "@/CubeFetcher";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

export default function CustomerSettings({
  id,
  data,
  isArchived = false,
}: {
  id: string;
  data?: Customer;
  isArchived?: boolean;
}) {
  const lan = localStorage.getItem("language");
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const handleArchiveToggle = async () => {
    try {
      setIsLoading(true);
      await request(`/admin/users/${id}/archive`, { method: "POST" });
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      setIsOpen(false);
      toast.success(isArchived ? "تم تنشيط الحساب بنجاح" : "تم إيقاف الحساب بنجاح");
    } catch {
      toast.error("حدث خطأ، يرجى المحاولة مجدداً");
    } finally {
      setIsLoading(false);
    }
  };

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
        className={"max-w-fit"}
        align="start"
        dir={lan === "ar" ? "rtl" : "ltr"}
      >
        <div className="flex flex-col space-y-2">
          {!isArchived && (
            <a href={`/customers/${id}`}>
              <Button
                variant="ghost"
                className="bg-dawn-pink text-brand-700 hover:bg-pearl-bush hover:text-brand-700 text-sm py-1 px-2 rounded-sm flex justify-between w-full"
                size={"sm"}
              >
                {t("singleAuction.details")}
                <Eye className="size-3.5" />
              </Button>
            </a>
          )}

          {!isArchived && <CreateCustomer edit data={data} />}

          {isArchived ? (
            <Button
              variant="ghost"
              className="bg-success-50 text-success-800 hover:bg-success-100 hover:text-success-800 text-sm py-1 px-2 rounded-sm flex justify-between"
              size={"sm"}
              onClick={handleArchiveToggle}
              isLoading={isLoading}
            >
              اعادة تنشيط
              <RefreshCw className="size-3.5" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              className="bg-orange-50 text-orange-800 hover:bg-orange-100 hover:text-orange-800 text-sm py-1 px-2 rounded-sm flex justify-between"
              size={"sm"}
              onClick={handleArchiveToggle}
              isLoading={isLoading}
            >
              ايقاف الحساب
              <Archive className="size-3.5" />
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
