import { useEffect, useMemo, useState } from "react";
import { IAuction } from "./types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Meta } from "../common/Pagination/types";
import { request } from "@/CubeFetcher";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import AuctionCard from "./AuctionCard";
import InfinitePagination from "../common/Pagination/InfinitePagination";
import CardsSkeleton from "../common/CardsSkeleton";
import { useTranslation } from "react-i18next";
import ExportAuctions from "./ExportAuctions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { cn } from "@/lib/utils";
import NoDataCard from "../common/NoDataCard";
import { motion } from "framer-motion";
import useDebounce from "@/hooks/useDebounce";

const Auctions = ({ animalType }: { animalType: "camel" | "horse" }) => {
  const [cursor, setCursor] = useState<string>("");
  const [auctions, setAuctions] = useState<IAuction[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebounce(search, 800);

  const { data, isFetching } = useQuery({
    queryKey: ["auctions", cursor, animalType, status, debouncedSearch],
    queryFn: () => {
      const params = new URLSearchParams({
        per_page: "8",
        cursor,
        animal_type: animalType,
      });
      if (status) params.append("status", status);
      if (debouncedSearch) params.append("search", debouncedSearch);
      return request<{ data: IAuction[]; meta: Meta }>(
        `/admin/auctions?${params.toString()}`,
      );
    },
    placeholderData: keepPreviousData,
  });
  const onDelete = (id: string) => {
    setAuctions((prev) => prev.filter((auction) => auction.id !== id));
  };
  useEffect(() => {
    setStatus("");
  }, [animalType]);
  useEffect(() => {
    setAuctions([]);
    setCursor("");
  }, [status, animalType, debouncedSearch]);
  useEffect(() => {
    if (data?.data) {
      setAuctions((prev) => {
        const newAuctions = data.data?.data || [];
        const uniqueNew = newAuctions.filter(
          (a) => !prev.some((p) => p.id === a.id),
        );
        return [...prev, ...uniqueNew];
      });
    }
  }, [data]);

  const { t } = useTranslation();

  const lan = useMemo(() => localStorage.getItem("language") ?? "ar", []);

  // const filteredAuctions = useMemo(() => {
  //   const q = search.trim().toLowerCase();
  //   if (!q) return auctions;

  //   return auctions.filter((a) => {
  //     const haystack = [
  //       a.unique_id,
  //       a.title,
  //       a.description,
  //       a.status,
  //       a.auction_state,
  //     ]
  //       .filter(Boolean)
  //       .join(" ")
  //       .toLowerCase();

  //     return haystack.includes(q);
  //   });
  // }, [auctions, search]);

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.auctions")}`}</title>
      <div className="flex flex-col gap-3 pt-5 px-6 sm:flex-row sm:items-center sm:justify-between">
        <Label className="text-2xl font-extrabold">{t("auctions.title")}</Label>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Animal Status */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:w-auto w-full">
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
                  "w-full sm:w-[180px] rounded-xl",
                  status === "rejected"
                    ? "bg-red-50 text-red-900 focus:bg-red-50 focus:text-red-900 ring-2 ring-red-100"
                    : status === "waiting_for_seller"
                      ? "bg-yellow-50 text-yellow-900 focus:bg-yellow-50 focus:text-yellow-900 ring-2 ring-yellow-100"
                      : status === "sold"
                        ? "bg-gray-50 text-gray-900 focus:bg-gray-50 focus:text-gray-900 ring-2 ring-gray-100"
                        : status === "accepted"
                          ? "bg-success-50 text-success-900 focus:bg-success-50 focus:text-success-900 ring-2 ring-success-100"
                          : "bg-slate-50 text-slate-900 focus:bg-slate-50 focus:text-slate-900 ring-2 ring-slate-100",
                )}
              >
                <SelectValue placeholder={t("status.selectStatus")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("actions.showAll")}</SelectItem>
                {[
                  "waiting_for_seller",
                  "accepted",
                  "rejected",
                  "withdrawn",
                  "sold",
                  "unsold",
                ].map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`status.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("actions.search")}
            dir={lan === "ar" ? "rtl" : "ltr"}
            className="bg-white border-none rounded-xl px-3 py-2 sm:w-72"
          />

          <ExportAuctions animalType={animalType} search={search} />
        </div>
      </div>

      {auctions.length < 1 ? (
        isFetching ? (
          <CardsSkeleton repeat={8} />
        ) : (
          <div className="w-full mt-3 p-10">
            <NoDataCard />
          </div>
        )
      ) : (
        <>
          <div className="mt-8 grid lg:grid-cols-4 md:grid-cols-3 gap-8 p-5">
            {auctions.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                className="w-full h-full flex"
              >
                <AuctionCard auction={item} key={item.id} onDelete={onDelete} />
              </motion.div>
            ))}
          </div>
          {data?.data?.meta.next_cursor && (
            <InfinitePagination
              setCursor={setCursor}
              meta={data?.data?.meta}
              isLoading={isFetching}
            />
          )}
        </>
      )}
    </>
  );
};
export default Auctions;
