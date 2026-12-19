import { request } from "@/CubeFetcher";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ParticipatingUser } from "./types";
import { Meta } from "@/components/common/Pagination/types";
import TableSkeleton from "@/components/common/TableSkeleton";
import DataTable from "@/modules/dataTable";
import { useTranslation } from "react-i18next";
import { getPaddleLabel } from "./paddleUtils";

export default function ParticipatingUsersTable({
  groupId,
}: {
  groupId: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["auctions", "single", groupId, "participants"],
    queryFn: () =>
      request<{ data: ParticipatingUser[]; meta: Meta }>(
        `/admin/group-auctions/${groupId}/paddles/with-active?&per_page=50`,
      ),
    placeholderData: keepPreviousData,
  });
  const { t } = useTranslation();

  // Deduplicate paddles by user.id (stable identity, not paddle fields)
  const rows = useMemo(() => {
    const allRows = data?.data?.data || [];
    const seenUserIds = new Set<string>();

    return allRows.filter((row) => {
      if (seenUserIds.has(row.id)) {
        return false; // Skip duplicate user
      }
      seenUserIds.add(row.id);
      return true;
    });
  }, [data?.data?.data]);

  const displayedRows = useMemo(() => {
    return showAll ? rows : rows.slice(0, 5);
  }, [rows, showAll]);

  const shouldShowToggle = rows.length > 5;

  return (
    <>
      {isLoading ? (
        <TableSkeleton
          cols={[
            "#",
            t("ParticipatingUsers.name"),
            t("ParticipatingUsers.paddleId"),
            t("ParticipatingUsers.address"),
            t("ParticipatingUsers.phone"),
            // t("actions.title"),
          ]}
        />
      ) : (
        <>
          <div className="mt-4 bg-white border rounded-xl">
            <DataTable
              columns={[
                {
                  header: "#",
                  accessorKey: "user_unique_id",
                },
                {
                  accessorKey: "name",
                  header: t("ParticipatingUsers.name"),
                },
                {
                  accessorKey: "paddle_unique_id",
                  header: t("ParticipatingUsers.paddleId"),
                  cell: ({ row }) => (
                    <span>{getPaddleLabel(row.original) || "-"}</span>
                  ),
                },
                {
                  accessorKey: "country",
                  header: t("ParticipatingUsers.address"),
                  cell: ({ row }) => <span>{row.original.country}</span>,
                },
                {
                  accessorKey: "phone",
                  header: t("ParticipatingUsers.phone"),
                  cell: ({ row }) => (
                    <span dir="ltr">{row.original.phone}</span>
                  ),
                },
                // {
                //   accessorKey: "actions",
                //   header: t("actions.title"),
                //   cell: ({ row }) => (
                //     <a
                //       href={`/group-auctions/single-auctions/${row.original.id}`}
                //     >
                //       <Button
                //         variant="ghost"
                //         className="bg-dawn-pink text-brand-700 text-sm  py-1 px-3 rounded-full flex justify-between border border-pink-200"
                //         size={"sm"}
                //       >
                //         {t("singleAuction.details")}
                //         <Eye className="size-3.5" />
                //       </Button>
                //     </a>
                //   ),
                // },
              ]}
              data={displayedRows}
            />
          </div>
          {shouldShowToggle && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="text-success-700 font-semibold"
              >
                {showAll ? t("actions.showLess") : t("actions.showAll")}
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
