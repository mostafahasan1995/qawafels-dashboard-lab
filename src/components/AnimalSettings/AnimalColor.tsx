import { Loader2, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { useState } from "react";
import { toast } from "react-toastify";
import { AnimalColorType } from "./types";
import CreateColor from "./CreateColor";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import CorrectTranslationModal from "../common/Translations/CorrectTranslationModal";
import { useTranslation } from "react-i18next";

export default function AnimalColors({
  animalType,
  trigger,
}: {
  animalType: "camel" | "horse";
  trigger: React.ReactNode;
}) {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ["AnimalColor", animalType],
    queryFn: () =>
      request<AnimalColorType[]>(`/admin/animal-colors?type=${animalType}`),
  });
  const queryClient = useQueryClient();
  const [isDeleting, setIsDeleting] = useState("");
  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/animal-colors/${id}`, {
        method: "DELETE",
      });

      console.log(res);
      setIsDeleting("");
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["AnimalColor"] });
      }
    } catch (e) {
      console.log(e);
      setIsDeleting("");
    }
  };
  const lan = localStorage.getItem("language");
  return (
    <Sheet>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        className="overflow-y-auto px-6 bg-gray-50"
        side={lan === "ar" ? "right" : "left"}
        dir={lan === "ar" ? "rtl" : "ltr"}
      >
        <SheetHeader className="pb-4 border-b">
          <SheetTitle className="text-xl font-bold">
            {animalType === "horse"
              ? t("horseSettings.horseColors")
              : t("camelSettings.camelColors")}
          </SheetTitle>
        </SheetHeader>

        {isLoading && (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-gray-500" />
          </div>
        )}

        <div className="space-y-3 mt-4">
          {data?.data?.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between bg-white border rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition"
              onSelect={(e) => e.preventDefault()}
            >
              <span className="font-medium text-gray-700">{item.name}</span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  className=" text-sm  py-1 px-2  rounded-sm"
                  size={"sm"}
                  onClick={() => handleDelete(item.id)}
                >
                  {isDeleting === item.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 text-red-500" />
                  )}
                </Button>

                <CreateColor animalType={animalType} edit data={item} />

                <CorrectTranslationModal
                  keyValue="name"
                  model="AnimalColor"
                  id={item.id}
                  key={item.id}
                />
              </div>
            </div>
          ))}
        </div>

        <SheetFooter className="sticky bottom-0 bg-gray-50 pt-4 mt-6 border-t">
          <CreateColor animalType={animalType} />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
