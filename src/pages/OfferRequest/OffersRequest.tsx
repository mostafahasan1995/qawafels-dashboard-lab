import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { t } from "i18next";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Eye,
  ImageIcon,
  Loader2,
  PenSquareIcon,
  SaudiRiyal,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatDateOfBirthDisplay } from "@/utils/animalDateOfBirth";
import DataTable from "@/modules/dataTable";
import { StatusBadge } from "@/components/ui/status-badge";
import { RequestDetails } from "@/components/OffersRequests/RequestDetails";
// import { useParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { Meta } from "@/components/common/Pagination/types";
import {
  CamelGroup,
  Horse,
  IOfferRequest,
  StableCamel,
} from "@/components/OffersRequests/types";
import BuyerCard from "@/components/MarketTransactions/BuyerCard";
import DeleteButton from "@/components/common/DeleteButton";
import TablePagination from "@/components/common/Pagination/TablePagination";
import { toast } from "react-toastify";
import useDebounce from "@/hooks/useDebounce";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function OfferRequest({
  animalType,
}: {
  animalType: "camel" | "horse";
}) {
  // const { animalType } = useParams<{ animalType?: string }>();
  const [search, setSearch] = useState<string>("");
  const [cursor, setCursor] = useState<string>("");
  const [status, setStatus] = useState("");
  const [isDeleting, setIsDeleting] = useState("");
  const debouncedSearch = useDebounce(search, 800);
  const lan = localStorage.getItem("language");
  const params = new URLSearchParams();
  params.append("per_page", "7");
  if (cursor) params.append("cursor", cursor);
  if (status) params.append("status", status);
  if (animalType) params.append("animal_type", animalType);
  if (debouncedSearch) {
    params.append("search", debouncedSearch);
  }
  useEffect(() => {
    setCursor("");
  }, [debouncedSearch, status, animalType]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      "requests",
      animalType,
      debouncedSearch,
      status,
      cursor,
    ],
    queryFn: () =>
      request<{ data: IOfferRequest[]; meta: Meta }>(
        `/admin/auction-purchase-offers?${params.toString()}`,
      ),
  });
  const queryClient = useQueryClient();
  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      const res = await request(`/admin/auction-purchase-offers/${id}`, {
        method: "DELETE",
      });

      setIsDeleting("");
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["requests", animalType] });
      }
    } catch {
      setIsDeleting("");
    }
  };
  console.log(data?.data);

  function isStableCamel(animal: any): animal is StableCamel {
    return animal?.type_animal === "stable_camel";
  }

  function isCamelGroup(animal: any): animal is CamelGroup {
    return animal?.type_animal === "camel_group";
  }

  function isHorse(animal: any): animal is Horse {
    return (
      animal?.type_animal === "horse" || animal?.type_animal === "stable_horse"
    );
  }

  return (
    <>
      {/* <title>{`${t("titles.ataya")}${t("titles.inq")}`}</title> */}

      <Card>
        <CardHeader className="flex sm:items-center sm:justify-between sm:flex-row flex-col space-y-2 justify-start items-start">
          <div className="flex items-center gap-3 ">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 10 }}
              className="p-3 rounded-xl bg-linear-to-br from-brand-500 to-brand-700 shadow-lg"
            >
              <PenSquareIcon className="size-6 text-white" />
            </motion.div>
            <div>
              <h1 className="text-2xl font-bold bg-linear-to-r from-brand-700 to-brand-500 bg-clip-text text-transparent">
                {t("requests.title")}
              </h1>
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <Sparkles className="size-3" />
                {t("requests.desc")}
              </p>
            </div>
          </div>
          {/* <Button
            variant="secondary"
            className="font-semibold transition-all delay-100 hover:scale-105 shadow lg"
          >
            <Download className="h-4 w-4" />
            {t("financialTransactions.export")}
          </Button> */}
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Input
              className="md:w-1/3 text-base bg-muted"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("actions.search")}
            />
            <div className="flex items-center gap-2">
              <span className="font-semibold whitespace-nowrap">
                {t("status.title")}
              </span>
              <Select
                dir={lan === "ar" ? "rtl" : "ltr"}
                value={status || "all"}
                onValueChange={(val) => setStatus(val === "all" ? "" : val)}
              >
                <SelectTrigger
                  className={cn(
                    "w-full sm:w-[180px] rounded-lg",
                    status === "rejected"
                      ? "bg-red-50 text-red-900 focus:bg-red-50 focus:text-red-900 ring-2 ring-red-100"
                      : status === "pending"
                        ? "bg-yellow-50 text-yellow-900 focus:bg-yellow-50 focus:text-yellow-900 ring-2 ring-yellow-100"
                        : status === "approved"
                          ? "bg-success-50 text-success-900 focus:bg-success-50 focus:text-success-900 ring-2 ring-success-100"
                          : "bg-slate-50 text-slate-900 focus:bg-slate-50 focus:text-slate-900 ring-2 ring-slate-100",
                  )}
                >
                  <SelectValue placeholder={t("status.selectStatus")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("actions.showAll")}</SelectItem>
                  {["pending", "approved", "rejected", "canceled"].map(
                    (item) => (
                      <SelectItem key={item} value={item}>
                        {t(`status.${item}`)}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="border border-gray-200 rounded-2xl w-full p-3 my-3">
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
                  accessorKey: "animal",
                  header:
                    animalType === "camel"
                      ? t("requests.camel")
                      : t("animal.horse"),
                  cell: ({ row }) => {
                    const animal = row.original.animal;
                    if (!animal) return null;

                    return (
                      <div className="flex gap-4 items-center justify-start">
                        <Avatar className="size-16 rounded-xl ring-2 ring-gray-100 shadow-lg overflow-hidden order-1">
                          <AvatarImage
                            src={animal.main_image.url}
                            className="object-cover size-16"
                          />
                          <AvatarFallback className="bg-linear-to-br from-gin to-dawn-pink">
                            <ImageIcon className="size-6 text-brand-500" />
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex flex-col items-start gap-0.5 order-2">
                          {isCamelGroup(animal) && (
                            <>
                              <span className="font-bold text-gray-900 text-base">
                                {animal.title}
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="text-sm">
                                  {t("all.camelcnt")}:{" "}
                                  <span className="font-semibold">
                                    {animal.count || "-"}
                                  </span>
                                </span>
                              </div>
                              <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-1 rounded-full border-2 border-gray-200 bg-gray-50 text-gray-600 text-xs font-medium">
                                <span>
                                  {t("animal.breed")} {animal.breed || "_"}
                                </span>
                              </div>
                            </>
                          )}

                          {isHorse(animal) && (
                            <>
                              <span className="font-bold text-gray-900 text-base">
                                {animal.name}
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="text-sm">
                                  {t("animal.fatherName")}:{" "}
                                  <span className="font-semibold">
                                    {animal.father_name || "-"}
                                  </span>
                                </span>
                                <span className="text-sm">
                                  {t("animal.motherName")}:{" "}
                                  <span className="font-semibold">
                                    {animal.mother_name || "-"}
                                  </span>
                                </span>
                              </div>
                              <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-1 rounded-full border-2 border-gray-200 bg-gray-50 text-gray-600 text-xs font-medium">
                                <span>
                                  {t("animal.dateOfBirth")}:{" "}
                                  {formatDateOfBirthDisplay(animal.date_of_birth)}
                                </span>
                              </div>
                            </>
                          )}

                          {isStableCamel(animal) && (
                            <>
                              <span className="font-bold text-gray-900 text-base">
                                {animal.name}
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="text-sm">
                                  {t("requests.groupNum")}:{" "}
                                  <span className="font-semibold">
                                    {animal.group_order || "-"}
                                  </span>
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  },
                },
                {
                  accessorKey: "seller.name",
                  header: t("market.seller"),
                  cell: ({ row }) => (
                    <BuyerCard
                      buyer={row.original.seller}
                      title={
                        animalType === "camel"
                          ? t("animal.camelOwner")
                          : t("animal.horseOwner")
                      }
                    />
                  ),
                },
                {
                  accessorKey: "amount",
                  header: t("requests.buyer"),
                  cell: ({ row }) => (
                    <BuyerCard
                      buyer={row.original.buyer}
                      title={t("requests.buyer")}
                    />
                  ),
                },
                {
                  accessorKey: "auction_price",
                  header: t("horseGroup.lastPrice"),
                  cell: ({ row }) => (
                    <span className="text-brand-500 font-semibold flex items-center gap-2">
                      {row.original?.auction_price}
                      <SaudiRiyal className="size-4" />
                    </span>
                  ),
                },
                {
                  accessorKey: "full_amount",
                  header: t("requests.fullAmount"),
                  cell: ({ row }) => (
                    <span className="text-brand-500 font-semibold flex items-center gap-2">
                      {row.original?.full_amount}
                      <SaudiRiyal className="size-4" />
                    </span>
                  ),
                },
                {
                  accessorKey: "status",
                  header: t("status.title"),
                  cell: ({ row }) => (
                    <StatusBadge
                      status={row.original.status}
                      label={t(`status.${row.original.status}`)}
                    />
                  ),
                },
                {
                  header: t("actions.title"),
                  cell: ({ row }) => {
                    const auctionType =
                      row.original.auction.type_auction?.toLowerCase();

                    const href = ["camel", "camel_group", "horse"].includes(
                      auctionType,
                    )
                      ? `/${animalType}/auctions/${row.original.auction.id}`
                      : row.original.auction.type_auction === "stable_horse"
                        ? `/group-auctions/single-auctions/${row.original.auction.id}`
                        : `/group-auctions/${row.original.auction.group_auction_id}/single-auctions/${row.original.auction.auction_group_id}`;

                    console.log(
                      href,
                      row.original.auction.type_auction,
                      "olraui",
                    );

                    return (
                      <div className="flex items-center sm:justify-center gap-2 justify-start">
                        {row.original.status === "pending" && (
                          <RequestDetails data={row.original} />
                        )}
                        {row.original.status !== "pending" && (
                          <DeleteButton
                            trigger={
                              <Button
                                variant="destructive"
                                size="icon"
                                className="transition-all duration-150 hover:scale-105 text-white hover:text-white"
                              >
                                {isDeleting === row.original.id ? (
                                  <Loader2 className={"size-4 animate-spin"} />
                                ) : (
                                  <Trash2 className="size-4" />
                                )}
                              </Button>
                            }
                            className="max-w-fit"
                            onClick={() => handleDelete(row.original.id)}
                          />
                        )}
                        {href && (
                          <a href={href}>
                            <Button
                              variant="ghost"
                              className="transition-all duration-150 hover:scale-105 text-brand-700 hover:text-brand-800 bg-dawn-pink hover:bg-pearl-bush"
                              size={"icon"}
                            >
                              <Eye className="size-3.5" />
                            </Button>
                          </a>
                        )}
                      </div>
                    );
                  },
                },
              ]}
              data={data?.data?.data || []}
              isLoading={isLoading}
            />
          </div>
          {data?.data?.meta && (
            <TablePagination
              meta={data.data.meta}
              setCursor={setCursor}
              isLoading={isFetching}
            />
          )}
        </CardContent>
      </Card>
    </>
  );
}
