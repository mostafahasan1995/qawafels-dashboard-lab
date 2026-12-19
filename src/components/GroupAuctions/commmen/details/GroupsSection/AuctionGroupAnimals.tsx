import TablePagination from "@/components/common/Pagination/TablePagination";
import { Meta } from "@/components/common/Pagination/types";
import TableSkeleton from "@/components/common/TableSkeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { request } from "@/CubeFetcher";
import DataTable from "@/modules/dataTable";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MapPin, Calendar, User, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { SingleAuctionIndex } from "@/components/GroupAuctions/types";
import SingleAuctionSettings from "@/components/GroupAuctions/SingleAuctions/singleAuctionSettings";
import BackButton from "@/components/common/BackButton";
import { formatDateOfBirthDisplay } from "@/utils/animalDateOfBirth";

export default function AuctionGroupAnimals() {
  const { groupId, auctionGroupId } = useParams<{
    groupId?: string;
    auctionGroupId?: string;
  }>();
  const [cursor, setCursor] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["auctions", "single", groupId, cursor, auctionGroupId],
    queryFn: () => {
      const params = new URLSearchParams({
        per_page: "10",
        cursor,
      });

      if (auctionGroupId) {
        params.append("auction_group_id", auctionGroupId);
      }

      console.log(params.toString());
      return request<{ data: SingleAuctionIndex[]; meta: Meta }>(
        `/admin/group-auctions/${groupId}/single-auctions?${params.toString()}`,
      );
    },
    placeholderData: keepPreviousData,
    enabled: !!groupId,
  });

  const { t } = useTranslation();
  return (
    <>
      <title>{`${t("titles.ataya")}${t(`groupAuctionDetails.camel`)}`}</title>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex justify-between items-center">
          <h2 className={cn("text-lg font-semibold dark:text-white/90")}>
            {t(`groupAuctionDetails.camel`)}
          </h2>
          <BackButton />
        </div>
        {isLoading ? (
          <TableSkeleton
            cols={[
              "#",
              t("animal.camelName"),
              t("auctionDetails.address"),
              t("animal.camelOwner"),
              t("singleAuction.winner"),
              t("actions.title"),
            ]}
          />
        ) : (
          <>
            <div className="mt-4">
              <DataTable
                columns={[
                  {
                    header: t("animal.id") || "رقم الإبل",
                    accessorKey: "unique_id",
                    cell: ({ row }) => (
                      <div className="flex items-center justify-start gap-2">
                        <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-linear-to-r from-brand-500 to-apache text-white font-bold text-sm shadow-lg shadow-brand-500/20">
                          {row.original.unique_id}
                        </span>
                      </div>
                    ),
                  },
                  {
                    accessorKey: "animal",
                    header: t("animal.camel"),
                    cell: ({ row }) => (
                      <div className="flex gap-4 items-center justify-start">
                        <Avatar className="size-16 rounded-xl ring-2 ring-gray-100 shadow-lg overflow-hidden order-1">
                          <AvatarImage
                            src={row.original.main_image?.url}
                            alt={row.original.animal.name}
                            className="object-cover size-16"
                          />
                          <AvatarFallback className="bg-linear-to-br from-gin to-dawn-pink">
                            <ImageIcon className="size-6 text-brand-500" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col items-start gap-0.5 order-2">
                          <span className="font-bold text-gray-900 text-base">
                            {row.original.animal.name}
                          </span>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <span>{row.original.animal.father_name}</span>
                            <span className="text-gray-300">•</span>
                            <span>{row.original.animal.mother_name}</span>
                          </div>
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-1 rounded-full border-2 border-gray-200 bg-gray-50 text-gray-600 text-xs font-medium">
                            <Calendar className="size-3.5 text-gray-500" />
                            <span>
                              {formatDateOfBirthDisplay(row.original.animal.date_of_birth)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ),
                  },
                  {
                    accessorKey: "country",
                    header: t("auctionDetails.address"),
                    cell: ({ row }) => (
                      <div className="flex items-center justify-start gap-2">
                        <div className="p-2 rounded-full bg-azure/10">
                          <MapPin className="size-4 text-azure" />
                        </div>
                        <div className="flex flex-col items-start">
                          <span className="font-medium text-gray-800">
                            {row.original.country}
                          </span>
                          <span className="text-sm text-gray-500">
                            {row.original.state}
                          </span>
                        </div>
                      </div>
                    ),
                  },
                  {
                    accessorKey: "owner_name",
                    header: t("animal.camelOwner"),
                    cell: ({ row }) => (
                      <div className="flex items-center justify-start gap-2">
                        <div className="p-2 rounded-full bg-dawn-pink">
                          <User className="size-4 text-camel" />
                        </div>
                        <span className="font-medium text-gray-800">
                          {row.original.owner_name || "_"}
                        </span>
                      </div>
                    ),
                  },

                  {
                    accessorKey: "actions",
                    header: t("actions.title"),
                    cell: ({ row }) => (
                      <div className="flex justify-start">
                        <SingleAuctionSettings
                          animal_type={"camel"}
                          id={row.original.id}
                          status={row.original.status}
                          canEdit={row.original.can_edit_status}
                          auction_group_id={
                            row.original.auction_group_id || undefined
                          }
                          canDelete={row.original.can_delete}
                        />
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
      </div>
    </>
  );
}
