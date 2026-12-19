import { useState } from "react";
import TablePagination from "../common/Pagination/TablePagination";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { ContactUs } from "./types";
import { Meta } from "../common/Pagination/types";
import DataTable from "@/modules/dataTable";
import { Button } from "../ui/button";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { t } from "i18next";
import { ViewInquiry } from "./ViewInquiry";

export default function ContactUsDataTable({ search }: { search?: string }) {
  const [isDeleting, setIsDeleting] = useState("");
  const [cursor, setCursor] = useState<string>("");
  const { data, isLoading } = useQuery({
    queryKey: ["contacts", cursor, search],
    queryFn: () => {
      const params = new URLSearchParams({
        per_page: "7",
      });

      if (cursor) params.set("cursor", cursor);
      if (search) params.set("search", search);

      return request<{ data: ContactUs[]; meta: Meta }>(
        `/admin/contact-us?${params.toString()}`,
      );
    },

    placeholderData: keepPreviousData,
  });
  const queryClient = useQueryClient();
  const handleDeleteService = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/contact-us/${id}`, {
        method: "DELETE",
      });

      console.log(res);

      setIsDeleting("");
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["contacts"] });
      }
    } catch (e) {
      console.log(e);
      setIsDeleting("");
    }
  };
  return (
    <>
      <div className="mt-4  bg-white  border rounded-xl">
        <DataTable
          columns={[
            {
              accessorKey: "name",
              header: t("animal.name"),
            },
            {
              accessorKey: "email",
              header: t("recharge.email"),
            },
            {
              accessorKey: "phone",
              header: t("owner.phone"),
              cell: ({ row }) => {
                return <span dir="ltr">{row.original.phone}</span>;
              },
            },
            {
              accessorKey: "subject.name",
              header: t("inquiries.sub"),
            },
            {
              accessorKey: "message_body",
              header: t("settings.ques"),
              cell: ({ row }) => {
                const text = row.original.message_body;
                const truncated =
                  text.length > 30 ? text.slice(0, 30) + "..." : text;

                return <span dir="ltr">{truncated}</span>;
              },
            },
            {
              accessorKey: "created_at",
              header: t("inquiries.sent"),
            },
            {
              accessorKey: "actions",
              header: t("actions.title"),
              cell: ({ row }) => (
                <div className="flex items-center justify-center gap-3">
                  <Button
                    variant="destructive"
                    size="icon"
                    className="transition-all duration-150 hover:scale-105 text-white hover:text-white"
                    onClick={() => handleDeleteService(row.original.id)}
                  >
                    {isDeleting === row.original.id ? (
                      <Loader2 className={"size-4 animate-spin"} />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </Button>
                  <ViewInquiry data={row.original} />
                </div>
              ),
            },
          ]}
          data={data?.data?.data || []}
          isLoading={isLoading}
        />
      </div>
      {data?.data?.meta && (
        <TablePagination meta={data.data.meta} setCursor={setCursor} />
      )}
    </>
  );
}
