import { useState } from "react";
import TablePagination from "../common/Pagination/TablePagination";
import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { Meta } from "../common/Pagination/types";
import DataTable from "@/modules/dataTable";
import { t } from "i18next";
import { Customer } from "./types";
import CustomerSettings from "./Settings";
import { Input } from "../ui/input";
import useDebounce from "@/hooks/useDebounce";

export default function CustomersDataTable({
  isArchived = false,
}: {
  isArchived?: boolean;
}) {
  const [cursor, setCursor] = useState<string>("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 800);
  const params = new URLSearchParams();
  params.append("per_page", "7");
  if (cursor) params.append("cursor", cursor);
  if (search) params.append("search", search);
  params.append("is_archived", isArchived ? "1" : "0");
  const { data, isLoading } = useQuery({
    queryKey: ["users", isArchived, cursor, debouncedSearch],
    queryFn: () =>
      request<{ data: Customer[]; meta: Meta }>(
        `/admin/users?${params.toString()}`,
      ),
  });

  const lan = localStorage.getItem("language");

  return (
    <>
      <div className="mt-4 bg-white border rounded-xl">
        <div className="flex flex-col gap-3 pt-5 px-6 sm:flex-row sm:items-center sm:justify-between mb-3">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("actions.search")}
            dir={lan === "ar" ? "rtl" : "ltr"}
            className="bg-gray-100 border-none rounded-xl px-3 py-2 sm:w-72"
          />
        </div>
        <DataTable
          columns={[
            {
              accessorKey: "unique_id",
              header: "#",
              cell: ({ row }) => (
                <div className="flex items-center justify-start gap-2">
                  <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-linear-to-r from-brand-500 to-apache text-white font-bold text-sm shadow-lg shadow-brand-500/20">
                    {row.original.unique_id}
                  </span>
                </div>
              ),
            },
            {
              accessorKey: "name",
              header: t("animal.name"),
              cell: ({ row }) => {
                const c = row.original;
                const displayName =
                  [c.first_name, c.last_name].filter(Boolean).join(" ") ||
                  c.name ||
                  "—";
                return <span>{displayName}</span>;
              },
            },
            { accessorKey: "email", header: t("recharge.email") },
            {
              accessorKey: "phone",
              header: t("owner.phone"),
              cell: ({ row }) => {
                return <span dir="ltr">{row.original.phone}</span>;
              },
            },
            {
              accessorKey: "id_number",
              header: t("userProfile.idNumber"),
              cell: ({ row }) => {
                return <span dir="ltr">{row.original.id_number || "—"}</span>;
              },
            },
            {
              accessorKey: "country",
              header: t("userProfile.address"),
              cell: ({ row }) => {
                return (
                  <span>
                    {row.original.country?.name || ""}{" "}
                    {row.original.state?.name || ""}
                  </span>
                );
              },
            },
            {
              accessorKey: "actions",
              header: t("actions.title"),
              cell: ({ row }) => (
                <CustomerSettings
                  id={row.original.id}
                  data={row.original}
                  isArchived={isArchived}
                />
              ),
            },
          ]}
          isLoading={isLoading}
          data={data?.data?.data || []}
        />
      </div>
      {data?.data?.meta && (
        <TablePagination meta={data.data.meta} setCursor={setCursor} />
      )}
    </>
  );
}
