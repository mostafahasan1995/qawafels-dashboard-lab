import { useState } from "react";
import { Label } from "../../components/ui/label";
import DataTable from "../../modules/dataTable";
import { TransportService } from "../../components/transportations/types";
import { getTransportLogoDisplayUrl } from "@/lib/mediaResolution";
import { request } from "../../CubeFetcher";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { Button } from "../../components/ui/button";
import { ImageIcon, Loader2, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import CreateTransportServise from "../../components/transportations/CreateTransService";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Meta } from "@/components/common/Pagination/types";
import TablePagination from "@/components/common/Pagination/TablePagination";
import TableSkeleton from "@/components/common/TableSkeleton";
import { useTranslation } from "react-i18next";
import DeleteButton from "@/components/common/DeleteButton";

const Transportations = () => {
  const [isDeleting, setIsDeleting] = useState("");
  const [cursor, setCursor] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["trasportations", cursor],
    queryFn: () =>
      request<{ data: TransportService[]; meta: Meta }>(
        `/admin/transport-services?per_page=7&cursor=${cursor}`,
      ),
  });
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const handleDeleteTransService = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/transport-services/${id}`, {
        method: "DELETE",
      });

      setIsDeleting("");
      if (res?.success !== false) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["trasportations"] });
      }
    } catch (e) {
      setIsDeleting("");
    }
  };

  const listInner = data?.data as
    | { data?: TransportService[]; meta?: Meta }
    | undefined;
  const transportRows = listInner?.data ?? [];
  const listMeta = listInner?.meta;

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.trans")}`}</title>

      <div className="flex items-center  justify-between  pt-5 px-6">
        <Label className="text-2xl font-extrabold">
          {t("transport.title")}{" "}
        </Label>
        <CreateTransportServise />
      </div>
      {isLoading ? (
        <TableSkeleton
          cols={[
            t("commen.country"),
            t("create.state"),
            t("transport.compName"),
            t("transport.description"),
            t("transport.cat"),
            t("transport.tranType"),
            t("owner.phone"),
            t("vet.whatsNum"),
            t("actions.title"),
          ]}
        />
      ) : (
        <>
          <div className="mt-4  bg-white  border rounded-xl">
            <DataTable
              columns={[
                {
                  accessorKey: "country",
                  header: t("commen.country"),
                  cell: ({ row }) => <span>{row.original.country || "—"}</span>,
                },
                {
                  accessorKey: "state",
                  header: t("create.state"),
                  cell: ({ row }) => <span>{row.original.state || "—"}</span>,
                },
                {
                  accessorKey: "company_name",
                  header: t("transport.compName"),
                  cell: ({ row }) => (
                    <div className="flex gap-4 items-center justify-start w-fit ms-5">
                      <Avatar className="size-16 rounded-xl ring-2 ring-gray-100 shadow-lg overflow-hidden order-1">
                        <AvatarImage
                          src={getTransportLogoDisplayUrl(row.original)}
                          alt={row.original.company_name}
                          className="object-cover size-16"
                        />
                        <AvatarFallback className="bg-linear-to-br from-gin to-dawn-pink">
                          <ImageIcon className="size-6 text-brand-500" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col items-end gap-0.5 order-2">
                        <span className=" text-gray-900 text-base">
                          {row.original.company_name}
                        </span>
                      </div>
                    </div>
                  ),
                },
                {
                  accessorKey: "description",
                  header: t("transport.description"),
                  cell: ({ row }) => (
                    <p className="max-w-[280px] text-sm text-muted-foreground line-clamp-3 text-start">
                      {row.original.description?.trim()
                        ? row.original.description
                        : "—"}
                    </p>
                  ),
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
                  accessorKey: "transport_type",
                  header: t("transport.tranType"),
                  cell: ({ row }) => {
                    return (
                      <span>
                        {t(`transport.${row.original.transport_type}`)}
                      </span>
                    );
                  },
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
                  accessorKey: "actions",
                  header: t("actions.title"),
                  cell: ({ row }) => (
                    <div className="flex space-x-2 justify-start items-center">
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
                        onClick={() =>
                          handleDeleteTransService(row.original.id)
                        }
                        className="w-fit space-y-2"
                      />

                      <CreateTransportServise edit data={row.original} />
                    </div>
                  ),
                },
              ]}
              data={transportRows}
            />
          </div>
          {listMeta && (
            <TablePagination meta={listMeta} setCursor={setCursor} />
          )}
        </>
      )}
    </>
  );
};
export default Transportations;
