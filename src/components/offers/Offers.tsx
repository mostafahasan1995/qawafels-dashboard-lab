import { Label } from "../ui/label";
import { request } from "../../CubeFetcher";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Offer } from "./types";
import OfferCard from "./OfferCard";
import { useEffect, useMemo, useState } from "react";
import { Meta } from "../common/Pagination/types";
import InfinitePagination from "../common/Pagination/InfinitePagination";
import CardsSkeleton from "../common/CardsSkeleton";
import { useTranslation } from "react-i18next";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { Download } from "lucide-react";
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

const OffersIndex = ({ animalType }: { animalType: string }) => {
  const [cursor, setCursor] = useState<string>("");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [exportLoading, setExportLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebounce(search, 800);
  const { data, isFetching } = useQuery({
    queryKey: ["offers", animalType, cursor, status, debouncedSearch],
    queryFn: () => {
      const params = new URLSearchParams({
        per_page: "8",
        cursor,
        animal_type: animalType,
      });
      if (status) params.append("status", status);
      if (debouncedSearch) params.append("search", debouncedSearch);
      return request<{ data: Offer[]; meta: Meta }>(
        `/admin/offers?${params.toString()}`,
      );
    },
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    setStatus("");
  }, [animalType]);
  useEffect(() => {
    setOffers([]);
    setCursor("");
  }, [status, animalType, debouncedSearch]);
  useEffect(() => {
    if (data?.data) {
      setOffers((prev) => {
        const newAuctions = data.data?.data || [];
        const uniqueNew = newAuctions.filter(
          (a) => !prev.some((p) => p.id === a.id),
        );
        return [...prev, ...uniqueNew];
      });
    }
  }, [data]);

  const { t } = useTranslation();
  console.log(data);
  const onDelete = (id: string) => {
    setOffers((prev) => prev.filter((offer) => offer.id !== id));
  };

  const lan = useMemo(() => localStorage.getItem("language") ?? "ar", []);

  // const filteredOffers = useMemo(() => {
  //   const q = search.trim().toLowerCase();
  //   if (!q) return offers;

  //   return offers.filter((o) => {
  //     const haystack = [o.unique_id, o.title, o.description, o.status]
  //       .filter(Boolean)
  //       .join(" ")
  //       .toLowerCase();

  //     return haystack.includes(q);
  //   });
  // }, [offers, search]);

  const fetchAllOffers = async (): Promise<Offer[]> => {
    const all: Offer[] = [];
    let nextCursor = "";
    while (true) {
      const res = await request<{ data: Offer[]; meta: Meta }>(
        `/admin/offers?animal_type=${animalType}&per_page=200&cursor=${nextCursor}`,
      );
      const items = res?.data?.data ?? [];
      all.push(...items);
      const n = res?.data?.meta?.next_cursor;
      if (!n) break;
      nextCursor = n;
    }
    return all;
  };

  const asDate = (value: unknown): Date | null => {
    if (!value) return null;
    const d = value instanceof Date ? value : new Date(String(value));
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const translateMaybe = (key: string, fallback: string) => {
    const res = t(key);
    return res === key ? fallback : res;
  };

  const statusColors: Record<Offer["status"], string> = {
    active: "EDE9FE",
    inactive: "F3F4F6",
    sold: "CCFBF1",
    rejected: "FEE2E2",
  };

  const exportToExcel = async () => {
    try {
      setExportLoading(true);
      const rows = await fetchAllOffers();

      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Qawafel Admin";
      const worksheet = workbook.addWorksheet(
        lan === "ar" ? "العروض" : "Offers",
        { views: [{ rightToLeft: lan === "ar" }] },
      );

      const columns = [
        {
          key: "unique_id",
          header: lan === "ar" ? "رقم العرض" : "Offer ID",
          width: 18,
        },
        { key: "title", header: lan === "ar" ? "العنوان" : "Title", width: 32 },
        {
          key: "status",
          header: lan === "ar" ? "الحالة" : "Status",
          width: 16,
        },
        { key: "is_group", header: lan === "ar" ? "نوع" : "Type", width: 14 },
        { key: "price", header: lan === "ar" ? "السعر" : "Price", width: 14 },
        {
          key: "deposit",
          header: lan === "ar" ? "العربون" : "Deposit",
          width: 14,
        },
        {
          key: "expired_at",
          header: lan === "ar" ? "تاريخ الانتهاء" : "Expires At",
          width: 20,
        },
        {
          key: "main_image",
          header: lan === "ar" ? "رابط الصورة" : "Image URL",
          width: 45,
        },
      ] as const;

      worksheet.columns = columns.map((c) => ({
        header: c.header,
        key: c.key,
        width: c.width,
      }));

      const lastColumnLetter = worksheet.getColumn(columns.length).letter;
      worksheet.mergeCells(`A1:${lastColumnLetter}1`);
      const titleCell = worksheet.getCell("A1");
      titleCell.value =
        lan === "ar"
          ? `منصة قوافل – تقرير العروض (${
              animalType === "camel" ? "الإبل" : "الخيل"
            })`
          : `Qawafel Platform – Offers Report (${animalType})`;
      titleCell.font = { bold: true, size: 16, color: { argb: "FFFFFFFF" } };
      titleCell.alignment = { vertical: "middle", horizontal: "center" };
      titleCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF442518" },
      };
      worksheet.getRow(1).height = 34;

      worksheet.addRow([]);
      worksheet.getRow(2).height = 10;

      const headerRowNumber = 3;
      const headerRow = worksheet.getRow(headerRowNumber);
      headerRow.values = [null, ...columns.map((c) => c.header)];
      headerRow.height = 22;
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.alignment = {
          vertical: "middle",
          horizontal: "center",
          wrapText: true,
        };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF442518" },
        };
        cell.border = {
          top: { style: "thin", color: { argb: "FF1F2937" } },
          left: { style: "thin", color: { argb: "FF1F2937" } },
          bottom: { style: "thin", color: { argb: "FF1F2937" } },
          right: { style: "thin", color: { argb: "FF1F2937" } },
        };
      });

      const startDataRow = headerRowNumber + 1;
      rows.forEach((o) => {
        const exp = asDate((o as any).expired_at);
        const row = worksheet.addRow({
          unique_id: o.unique_id,
          title: o.title,
          status: translateMaybe(`status.${o.status}`, o.status),
          is_group:
            lan === "ar"
              ? o.is_group
                ? t("auctions.group")
                : t("auctions.single")
              : o.is_group
                ? "group"
                : "single",
          price: o.price,
          deposit: o.deposit,
          expired_at: exp ?? "-",
          main_image: o.main_image?.url ?? "",
        });

        row.height = 18;
        row.eachCell((cell) => {
          cell.alignment = {
            vertical: "middle",
            horizontal: "center",
            wrapText: true,
          };
          cell.border = {
            top: { style: "thin", color: { argb: "FFE5E7EB" } },
            left: { style: "thin", color: { argb: "FFE5E7EB" } },
            bottom: { style: "thin", color: { argb: "FFE5E7EB" } },
            right: { style: "thin", color: { argb: "FFE5E7EB" } },
          };
        });

        const statusColIndex = columns.findIndex((c) => c.key === "status") + 1;
        const statusCell = row.getCell(statusColIndex);
        statusCell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: `FF${statusColors[o.status]}` },
        };
      });

      const dateFormat = "yyyy-mm-dd hh:mm";
      const expColIndex = columns.findIndex((c) => c.key === "expired_at") + 1;
      for (let r = startDataRow; r <= worksheet.rowCount; r += 1) {
        const cell = worksheet.getRow(r).getCell(expColIndex);
        if (cell.value instanceof Date) cell.numFmt = dateFormat;
      }

      worksheet.autoFilter = {
        from: { row: headerRowNumber, column: 1 },
        to: { row: headerRowNumber, column: columns.length },
      };

      try {
        const logoRes = await fetch("/images/logo/logo.png");
        const logoBuffer = await logoRes.arrayBuffer();
        const logoId = workbook.addImage({
          buffer: logoBuffer,
          extension: "png",
        });
        const logoCol = columns.length - 1;
        worksheet.addImage(logoId, {
          tl: { col: logoCol, row: 0.15 },
          ext: { width: 140, height: 38 },
        });
      } finally {
        // ignore
      }

      const today = new Date();
      const date = `${today.getFullYear()}-${String(
        today.getMonth() + 1,
      ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const fileName = `${animalType}_offers_${date}.xlsx`;
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        fileName,
      );
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.offers")}`}</title>
      <div className="flex flex-col gap-3 pt-5 px-6 sm:flex-row sm:items-center sm:justify-between">
        <Label className="text-2xl font-extrabold">{t("offers.title")}</Label>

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
                    : status === "inactive"
                      ? "bg-yellow-50 text-yellow-900 focus:bg-yellow-50 focus:text-yellow-900 ring-2 ring-yellow-100"
                      : status === "sold"
                        ? "bg-gray-50 text-gray-900 focus:bg-gray-50 focus:text-gray-900 ring-2 ring-gray-100"
                        : status === "active"
                          ? "bg-success-50 text-success-900 focus:bg-success-50 focus:text-success-900 ring-2 ring-success-100"
                          : "bg-slate-50 text-slate-900 focus:bg-slate-50 focus:text-slate-900 ring-2 ring-slate-100",
                )}
              >
                <SelectValue placeholder={t("status.selectStatus")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("actions.showAll")}</SelectItem>
                {["active", "inactive", "rejected", "sold"].map((item) => (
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

          <Button
            variant={"outline"}
            onClick={exportToExcel}
            isLoading={exportLoading}
            className="bg-[#442518] text-white hover:bg-[#442518]/90"
          >
            <Download className="h-4 w-4" />
            {lan === "ar" ? "تصدير Excel" : "Export Excel"}
          </Button>
        </div>
      </div>

      {offers.length < 1 ? (
        isFetching ? (
          <CardsSkeleton
            repeat={8}
            className="mt-8 grid lg:grid-cols-4 md:grid-cols-3  gap-8 p-5"
          />
        ) : (
          <div className="w-full mt-3 p-10">
            <NoDataCard />
          </div>
        )
      ) : (
        <>
          <div className="mt-8 grid lg:grid-cols-4 md:grid-cols-3 gap-8 p-5">
            {offers.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                className="w-full h-full flex"
              >
                <OfferCard offer={item} onDelete={onDelete} />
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
export default OffersIndex;
