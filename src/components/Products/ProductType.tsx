import { ChevronDown, Loader2, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ProductType } from "./types";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import CreateProductType from "./CreateProductType";
import { useTranslation } from "react-i18next";
const ProductsType = () => {
  const [isDeleting, setIsDeleting] = useState("");

  const { data } = useQuery({
    queryKey: ["product-types"],
    queryFn: () => request<ProductType[]>("/admin/product-types"),
  });
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/product-types/${id}`, {
        method: "DELETE",
      });

      console.log(res);
      setIsDeleting("");
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["product-types"] });
      }
    } catch (e) {
      console.log(e);
      setIsDeleting("");
    }
  };
  const lan = localStorage.getItem("language");
  return (
    <DropdownMenu dir={lan == "ar" ? "rtl" : "ltr"}>
      <DropdownMenuTrigger asChild>
        <Button
          variant={"secondary"}
          className="bg-brand-500 text-white text-base px-3 py-2 hover:bg-brand-600 rounded-xl"
        >
          <ChevronDown className="w-4 h-4" />
          {t("products.type")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <CreateProductType />
        {data?.data?.map((item) => (
          <DropdownMenuItem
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
              <CreateProductType edit data={item} />
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
export default ProductsType;
