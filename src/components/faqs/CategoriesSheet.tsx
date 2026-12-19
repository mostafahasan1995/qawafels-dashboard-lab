import { Loader2, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { useState } from "react";
import { toast } from "react-toastify";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { FaqCategoryIndex } from "./types";
import CreateFaqCategory from "./CreateFaqCategory";
import { t } from "i18next";

export default function CategoriesSheet({
  data = [],
  trigger,
}: {
  data?: FaqCategoryIndex[];
  trigger: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const [isDeleting, setIsDeleting] = useState("");

  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);

      const res = await request(`/admin/faq-categories/${id}`, {
        method: "DELETE",
      });

      setIsDeleting("");

      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({
          queryKey: ["faq", "categories"],
        });
      }
    } catch (e) {
      console.error(e);
      setIsDeleting("");
    }
  };

  const lan = localStorage.getItem("language");

  return (
    <Sheet>
      <SheetTrigger asChild>{trigger}</SheetTrigger>

      <SheetContent
        className="overflow-y-auto px-6 space-y-3"
        side={lan === "ar" ? "right" : "left"}
        dir={lan === "ar" ? "rtl" : "ltr"}
      >
        <SheetHeader className="ps-0">
          <SheetTitle className="text-xl">{t("settings.cats")}</SheetTitle>
        </SheetHeader>

        {data.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between w-auto space-x-2 rtl:flex-wrap-reverse"
          >
            <span>{item.name}</span>

            <div className="space-x-1">
              <Button
                variant="outline"
                className="py-1 px-2 rounded-sm"
                size="sm"
                onClick={() => handleDelete(item.id)}
              >
                {isDeleting === item.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4 text-red-500" />
                )}
              </Button>

              <CreateFaqCategory edit id={item.id} />
            </div>
          </div>
        ))}

        <SheetFooter className="sticky bottom-0 w-full bg-white">
          <CreateFaqCategory />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
