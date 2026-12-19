import { request } from "@/CubeFetcher";
import DataTable from "@/modules/dataTable";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import DeleteButton from "@/components/common/DeleteButton";
import TableSkeleton from "@/components/common/TableSkeleton";
import { t } from "i18next";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import CreateBank from "./CreateBank";
import { Bank } from "./types";

const BanksDataTable = ({ search }: { search?: string }) => {
  const { data, isLoading } = useQuery({
    queryKey: ["banks"],
    queryFn: () => request<Bank[]>("/admin/banks"),
  });

  const [isDeleting, setIsDeleting] = useState("");
  const queryClient = useQueryClient();

  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/banks/${id}`, {
        method: "DELETE",
      });

      setIsDeleting("");
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["banks"] });
      }
    } catch {
      setIsDeleting("");
    }
  };

  const rows = useMemo(() => {
    const all = data?.data || [];
    const q = (search ?? "").trim().toLowerCase();
    if (!q) return all;

    return all.filter((b) => {
      const hay = [b.name, b.account_holder_name, b.account_number, b.iban]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [data?.data, search]);

  if (isLoading) {
    return (
      <TableSkeleton
        cols={[
          t("banks.name"),
          t("banks.accountHolder"),
          t("banks.accountNumber"),
          t("banks.iban"),
        ]}
        rows={6}
        includeActionsColumn
      />
    );
  }

  return (
    <DataTable
      columns={[
        {
          accessorKey: "name",
          header: t("banks.name"),
          cell: ({ cell, row }) => (
            <div className="flex gap-2 items-center">
              <Avatar className="size-8 text-xs">
                {row.original.media_files?.logo?.url && (
                  <AvatarImage src={row.original.media_files.logo.url} />
                )}
              </Avatar>
              <span>{cell.getValue() as string}</span>
            </div>
          ),
        },
        {
          accessorKey: "account_holder_name",
          header: t("banks.accountHolder"),
        },
        {
          accessorKey: "account_number",
          header: t("banks.accountNumber"),
          cell: ({ row }) => (
            <span dir="ltr">{row.original.account_number}</span>
          ),
        },
        {
          accessorKey: "iban",
          header: t("banks.iban"),
          cell: ({ row }) => <span dir="ltr">{row.original.iban}</span>,
        },
        {
          accessorKey: "actions",
          header: t("actions.title"),
          cell: ({ row }) => (
            <div className="flex space-x-2 items-center justify-center">
              <DeleteButton
                trigger={
                  <Button
                    variant="ghost"
                    className="bg-red-500 hover:bg-red-600 text-sm hover:text-white text-white py-1 px-2 rounded-sm"
                    size={"sm"}
                    isLoading={isDeleting === row.original.id}
                  >
                    {t("actions.delete")}
                    <Trash2 className="w-4 h-4" />
                  </Button>
                }
                onClick={() => handleDelete(row.original.id)}
                className="w-auto space-y-3 p-3"
                title={t("actions.sure")}
              />
              <CreateBank edit data={row.original} />
            </div>
          ),
        },
      ]}
      data={rows}
    />
  );
};

export default BanksDataTable;
