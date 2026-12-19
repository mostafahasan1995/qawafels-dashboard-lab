import { useState } from "react";
import { Label } from "../../components/ui/label";
import DataTable from "../../modules/dataTable";
import { request } from "../../CubeFetcher";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { Button } from "../../components/ui/button";
import { ImageIcon, Loader2, SaudiRiyal, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Product, getProductImageUrl } from "@/components/Products/types";
import CreateProduct from "@/components/Products/CreateProduct";
import ProductsType from "@/components/Products/ProductType";
import { Meta } from "@/components/common/Pagination/types";
import TablePagination from "@/components/common/Pagination/TablePagination";
import TableSkeleton from "@/components/common/TableSkeleton";
import { useTranslation } from "react-i18next";
import DeleteButton from "@/components/common/DeleteButton";

const Products = () => {
  const [isDeleting, setIsDeleting] = useState("");
  const [cursor, setCursor] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["products", cursor],
    queryFn: () =>
      request<{ data: Product[]; meta: Meta }>(
        `/admin/products?per_page=7&cursor=${cursor}`,
      ),
  });
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/products/${id}`, {
        method: "DELETE",
      });

      setIsDeleting("");
      if (res?.success !== false) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["products"] });
      }
    } catch (e) {
      setIsDeleting("");
    }
  };

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.products")}`}</title>

      <div className="flex items-center  justify-between  pt-5 px-6">
        <Label className="text-2xl font-extrabold">
          {t("titles.products")}
        </Label>
        <div className="flex gap-3 sm:flex-row flex-col">
          <CreateProduct />
          <ProductsType />
        </div>
      </div>
      {isLoading ? (
        <TableSkeleton
          cols={[
            t("animal.name"),
            t("products.provider"),
            t("transport.cat"),
            t("products.type"),
            t("owner.phone"),
            t("vet.whatsNum"),
            t("offers.price"),
            t("actions.title"),
          ]}
        />
      ) : (
        <>
          <div className="mt-4  bg-white  border rounded-xl">
            <DataTable
              columns={[
                {
                  accessorKey: "name",
                  header: t("animal.name"),
                  cell: ({ row }) => (
                    <div className="flex gap-4 items-center justify-start w-fit ms-5">
                      <Avatar className="size-16 rounded-xl ring-2 ring-gray-100 shadow-lg overflow-hidden order-1">
                        <AvatarImage
                          src={getProductImageUrl(row.original)}
                          alt={row.original.name}
                          className="object-cover size-16"
                        />
                        <AvatarFallback className="bg-linear-to-br from-gin to-dawn-pink">
                          <ImageIcon className="size-6 text-brand-500" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col items-end gap-0.5 order-2">
                        <span className=" text-gray-900 text-base">
                          {row.original.name}
                        </span>
                      </div>
                    </div>
                  ),
                },
                {
                  accessorKey: "provider_name",
                  header: t("products.provider"),
                },
                {
                  accessorKey: "category",
                  header: t("transport.cat"),
                  cell: ({ row }) => {
                    return (
                      <span>
                        {row.original.category === "camel"
                          ? t("transport.camels")
                          : t("transport.horses")}
                      </span>
                    );
                  },
                },
                {
                  accessorKey: "product_type.name",
                  header: t("products.type"),
                },
                {
                  accessorKey: "phone",
                  header: t("owner.phone"),
                  cell: ({ row }) => {
                    return <span dir="ltr">{row.original.phone_number}</span>;
                  },
                },
                {
                  accessorKey: "whatsapp_number",
                  header: t("vet.whatsNum"),
                  cell: ({ row }) => {
                    return (
                      <span dir="ltr">{row.original.whatsapp_number}</span>
                    );
                  },
                },
                {
                  accessorKey: "price",
                  header: t("offers.price"),
                  cell: ({ row }) => {
                    return (
                      <div className="flex items-center justify-start gap-1 text-brand-500">
                        <span className="font-semibold">
                          {row.original.price}
                        </span>
                        <SaudiRiyal className="size-4" />
                      </div>
                    );
                  },
                },
                {
                  accessorKey: "actions",
                  header: t("actions.title"),
                  cell: ({ row }) => (
                    <div className="flex space-x-2">
                      <DeleteButton
                        trigger={
                          <Button
                            variant="ghost"
                            className="bg-red-500   hover:bg-red-600  text-sm  hover:text-white text-white py-1 px-2  rounded-sm"
                            size={"sm"}
                          >
                            {t("actions.delete")}
                            {isDeleting === row.original.id ? (
                              <Loader2 className={"h-4 w-4 animate-spin"} />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        }
                        onClick={() => handleDelete(row.original.id)}
                        className="w-fit space-y-2"
                      />

                      <CreateProduct edit data={row.original} />
                    </div>
                  ),
                },
              ]}
              data={data?.data?.data || []}
            />
          </div>
          {data?.data?.meta && (
            <TablePagination meta={data.data.meta} setCursor={setCursor} />
          )}
        </>
      )}
    </>
  );
};
export default Products;
