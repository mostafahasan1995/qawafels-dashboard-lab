import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ContactUsSubject } from "../types";
import { request } from "@/CubeFetcher";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import CreateSubject from "./CreateSubject";
import { t } from "i18next";

export default function SubjectsSheet() {
  const { data, isLoading } = useQuery({
    queryKey: ["contacts", "subjects"],
    queryFn: () =>
      request<{ data: ContactUsSubject[] }>(`/admin/contact-us-subjects`),
  });
  const queryClient = useQueryClient();
  const [isDeleting, setIsDeleting] = useState("");
  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/contact-us-subjects/${id}`, {
        method: "DELETE",
      });

      console.log(res);
      setIsDeleting("");
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["contacts", "subjects"] });
      }
    } catch (e) {
      console.log(e);
      setIsDeleting("");
    }
  };
  const lan = localStorage.getItem("language");
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant={"secondary"}
          className="bg-brand-500 text-white text-base px-3 py-2 hover:bg-brand-600 rounded-lg"
        >
          {t("inquiries.subTitle")}
        </Button>
      </SheetTrigger>
      <SheetContent
        className=" overflow-y-auto px-6 "
        side={lan === "ar" ? "right" : "left"}
        dir={lan === "ar" ? "rtl" : "ltr"}
      >
        <SheetHeader className="ps-0">
          <SheetTitle className="text-xl">
            {" "}
            {t("inquiries.subTitle")}
          </SheetTitle>
        </SheetHeader>
        {isLoading && (
          <div className="w-full flex items-center justify-center my-3">
            <Loader2 className={"h-4 w-4 animate-spin"} />
          </div>
        )}

        {data?.data?.data?.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between w-auto space-x-2 rtl:flex-wrap-reverse"
            onSelect={(e) => e.preventDefault()}
          >
            <span>{item.name}</span>
            <div className="space-x-1">
              <Button
                variant="outline"
                className=" text-sm  py-1 px-2  rounded-sm"
                size={"sm"}
                onClick={() => handleDelete(item.id)}
              >
                {isDeleting === item.id ? (
                  <Loader2 className={"h-4 w-4 animate-spin"} />
                ) : (
                  <Trash2 className="w-4 h-4 text-red-500   hover:text-red-600 " />
                )}
              </Button>
              <CreateSubject edit id={item.id} />
            </div>
          </div>
        ))}
        <SheetFooter className="sticky bottom-0 w-full bg-white">
          <div className="max-h-1/2  bg-white">
            <CreateSubject />
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
