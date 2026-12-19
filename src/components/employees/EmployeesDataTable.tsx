import { AvatarImage, Avatar } from "@/components/ui/avatar";
import { request } from "@/CubeFetcher";
import DataTable from "@/modules/dataTable";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { Employee } from "./types";
import CreateEmployee from "./CreateEmployee";
import DeleteButton from "../common/DeleteButton";
import { t } from "i18next";

const EmployeesDataTable = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["employees"],
    queryFn: () => request<Employee[]>("/admin/employees"),
  });
  const [isDeleting, setIsDeleting] = useState("");
  const queryClient = useQueryClient();
  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/employees/${id}`, {
        method: "DELETE",
      });

      console.log(res);
      setIsDeleting("");
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["employees"] });
      }
    } catch (e) {
      console.log(e);
      setIsDeleting("");
    }
  };
  return (
    <DataTable
      columns={[
        {
          accessorKey: "name",
          header: t("animal.name"),
          cell: ({ cell, row }) => (
            <div className="flex gap-2 items-center">
              <Avatar className="size-8 text-xs">
                {row.original.media_files.profile.url && (
                  <AvatarImage
                    src={row.original.media_files.profile.url}
                    alt="@shadcn"
                  />
                )}
              </Avatar>
              <span>{cell.getValue() as string}</span>
            </div>
          ),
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
          accessorKey: "role",
          header: t("employees.role"),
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
                    className="bg-red-500   hover:bg-red-600  text-sm  hover:text-white text-white py-1 px-2  rounded-sm"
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
              <CreateEmployee edit data={row.original} />
            </div>
          ),
        },
      ]}
      isLoading={isLoading}
      data={data?.data || []}
    />
  );
};
export default EmployeesDataTable;
