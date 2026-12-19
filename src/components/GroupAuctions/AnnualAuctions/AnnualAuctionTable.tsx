import DataTable from "@/modules/dataTable";
import { AnnualAuction } from "../types";
import TablePagination from "../../common/Pagination/TablePagination";
import { request } from "@/CubeFetcher";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Meta } from "../../common/Pagination/types";
import { Avatar, AvatarImage } from "../../ui/avatar";
import SettingsButton from "../commmen/SettingsButton";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { Download, MapPin, RotateCcw } from "lucide-react";
import { toast } from "react-toastify";
import { RangeDatePicker } from "@/components/common/RangeDatePicker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";

export default function AnnualAuctionTable({
  animalType,
}: {
  animalType: "camel" | "horse";
}) {
  const [cursor, setCursor] = useState<string>("");
  const [exportLoading, setExportLoading] = useState(false);
  const [search, setSearch] = useState("");

  //   FILTERS
  const [dateRange, setDateRange] = useState<{ from?: string; to?: string }>();
  const [status, setStatus] = useState<string>();

  function resetFilter() {
    setDateRange({ from: undefined, to: undefined });
    setStatus("");
    setSearch("");
  }

  useEffect(() => {
    setCursor("");
  }, [animalType, dateRange, status, search]);

  const params = new URLSearchParams();
  if (cursor) params.append("cursor", cursor);
  if (status) params.append("auction_state", status);
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["auctions", "group", "public", animalType, cursor, status],
    queryFn: () =>
      request<{ data: AnnualAuction[]; meta: Meta }>(
        `/admin/group-auctions?auction_type=public&animal_type=${animalType}&per_page=7&${params.toString()}`,
      ),
    placeholderData: keepPreviousData,
  });
  const { t } = useTranslation();

  const lan = useMemo(() => localStorage.getItem("language") ?? "ar", []);

  const filteredData = useMemo(() => {
    const rows = data?.data?.data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;

    return rows.filter((a) => {
      const haystack = [
        a.unique_id,
        a.sponsor,
        a.title,
        a.description,
        a.country,
        a.state,
        a.auction_state,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [data, search]);

  const fetchAllGroupAuctions = async (): Promise<AnnualAuction[]> => {
    const all: AnnualAuction[] = [];
    let nextCursor = "";
    while (true) {
      const res = await request<{ data: AnnualAuction[]; meta: Meta }>(
        `/admin/group-auctions?auction_type=public&animal_type=${animalType}&per_page=100&cursor=${nextCursor}`,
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

  const stateColors: Record<AnnualAuction["auction_state"], string> = {
    live: "FEE2E2",
    upcoming: "FEF3C7",
    ended: "F3F4F6",
  };

  const exportToExcel = async () => {
    try {
      setExportLoading(true);
      const rows = await fetchAllGroupAuctions();

      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Qawafel Admin";
      const worksheet = workbook.addWorksheet(
        lan === "ar" ? "المزادات السنوية" : "Annual Auctions",
        { views: [{ rightToLeft: lan === "ar" }] },
      );

      const columns = [
        { key: "unique_id", header: lan === "ar" ? "الرقم" : "ID", width: 14 },
        {
          key: "sponsor",
          header: lan === "ar" ? "الراعي" : "Sponsor",
          width: 22,
        },
        {
          key: "title",
          header: lan === "ar" ? "اسم المزاد" : "Auction Name",
          width: 30,
        },
        {
          key: "address",
          header: lan === "ar" ? "العنوان" : "Address",
          width: 22,
        },
        {
          key: "auction_start_date",
          header: lan === "ar" ? "بداية المزاد" : "Start",
          width: 18,
        },
        {
          key: "total_participating_animals",
          header:
            lan === "ar"
              ? animalType === "horse"
                ? "عدد الخيول"
                : "عدد الجِمال"
              : "Participants",
          width: 14,
        },
        {
          key: "timer",
          header: lan === "ar" ? "المؤقت" : "Timer",
          width: 12,
        },
        {
          key: "auction_state",
          header: lan === "ar" ? "الحالة" : "Status",
          width: 14,
        },
        {
          key: "logo",
          header: lan === "ar" ? "شعار الراعي" : "Sponsor Logo",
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
          ? `منصة قوافل – تقرير المزادات السنوية (${
              animalType === "camel" ? "الإبل" : "الخيل"
            })`
          : `Qawafel Platform – Annual Group Auctions (${animalType})`;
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
      headerRow.values = [...columns.map((c) => c.header)];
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
      rows.forEach((a, idx) => {
        const startDate = asDate((a as any).auction_start_date);
        const auctionState = a.auction_state;
        const row = worksheet.addRow({
          unique_id: a.unique_id,
          sponsor: a.sponsor,
          title: a.title,
          address: `${a.country}-${a.state}`,
          auction_start_date: startDate ?? "-",
          total_participating_animals: a.total_participating_animals,
          timer: a.timer ? `${a.timer} min` : "—",
          auction_state: t(`status.${auctionState}`),
          logo: a.logo?.url ?? "",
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

        if (idx % 2 === 1) {
          row.eachCell((cell) => {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "FFF9FAFB" },
            };
          });
        }

        const statusColIndex =
          columns.findIndex((c) => c.key === "auction_state") + 1;
        const statusCell = row.getCell(statusColIndex);
        statusCell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: `FF${stateColors[auctionState]}` },
        };
      });

      const dateColIndex =
        columns.findIndex((c) => c.key === "auction_start_date") + 1;
      for (let r = startDataRow; r <= worksheet.rowCount; r += 1) {
        const cell = worksheet.getRow(r).getCell(dateColIndex);
        if (cell.value instanceof Date) cell.numFmt = "yyyy-mm-dd";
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
      } catch {
        // ignore
      }

      const today = new Date();
      const date = `${today.getFullYear()}-${String(
        today.getMonth() + 1,
      ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const fileName = `${animalType}_group_auctions_annual_${date}.xlsx`;
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        fileName,
      );
    } catch (e: any) {
      const msg =
        e?.errors?.errors?.[0] ||
        e?.message ||
        (lan === "ar" ? "تعذر تصدير الملف" : "Failed to export file");
      toast.error(String(msg));
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <>
      <div className="mt-4  bg-white  border rounded-xl dark:bg-gray-900  dark:text-white">
        <div className="flex flex-col gap-3 pt-5 px-6  sm:flex-row sm:items-center sm:justify-between">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("actions.search")}
            dir={lan === "ar" ? "rtl" : "ltr"}
            className="bg-gray-100 border-none rounded-xl px-3 py-2 sm:w-72"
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
        <div className="flex flex-col md:flex-row items-start sm:items-center gap-4 pt-5 px-6 my-2 w-3/4">
          {/* Date Range */}
          <div className="flex flex-row items-center gap-2 w-full ">
            <span className="font-semibold whitespace-nowrap">
              {t("all.dataRange")}
            </span>
            <RangeDatePicker
              value={dateRange}
              onChange={setDateRange}
              className="sm:min-w-auto min-w-full sm:w-[250px] w-full py-4"
            />
          </div>

          {/* Status */}
          <div className="flex  items-center gap-2 w-full ">
            <span className="font-semibold whitespace-nowrap">
              {t("auctionDetails.auctionStatus")}
            </span>
            <Select
              dir={lan == "ar" ? "rtl" : "ltr"}
              value={status}
              onValueChange={setStatus}
            >
              <SelectTrigger
                className={cn(
                  "sm:min-w-auto min-w-full sm:w-[180px] w-full",
                  status === "live"
                    ? "bg-red-50 text-red-900 focus:bg-red-50 focus:text-red-900 ring-2 ring-red-100"
                    : status === "upcoming"
                      ? "bg-yellow-50 text-yellow-900 focus:bg-yellow-50 focus:text-yellow-900 ring-2 ring-yellow-100"
                      : "bg-gray-50 text-gray-900 focus:bg-gray-50 focus:text-gray-900 ring-2 ring-gray-100",
                )}
              >
                <SelectValue placeholder={t("status.selectStatus")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="upcoming">{t("status.upcoming")}</SelectItem>
                <SelectItem value="live">{t("status.live")}</SelectItem>
                <SelectItem value="ended">{t("status.ended")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center">
            <Button variant="outline" onClick={resetFilter}>
              {t("all.resetFilter")}
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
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
              accessorKey: "sponsor",
              header: t("groupAuction.sponser"),
              cell: ({ cell, row }) => (
                <div className="flex gap-2 items-center">
                  <Avatar className="size-10 rounded-md text-xs">
                    <AvatarImage
                      src={row.original.logo.url}
                      alt="/images/logo/logo.png"
                      className="object-contain size-10"
                    />
                  </Avatar>
                  <span>{cell.getValue() as string}</span>
                </div>
              ),
            },
            {
              accessorKey: "title",
              header: t("groupAuction.auctionName"),
              cell: ({ row }) => {
                const text = row.original.description;
                const truncated =
                  text.length > 70 ? text.slice(0, 70) + "..." : text;
                return (
                  <div className="flex flex-col text-start leading-snug py-1 max-w-[200px] text-balance">
                    <span className="font-bold">{row.original.title}</span>

                    {/* Description */}
                    <p className="text-xs text-gray-600 whitespace-normal wrap-break-word">
                      {truncated}
                    </p>
                  </div>
                );
              },
            },
            {
              header: t("groupAuction.address"),
              accessorKey: t("groupAuction.address"),
              cell: ({ row }) => (
                <div className="flex items-center justify-start gap-2">
                  <div className="p-2 rounded-full bg-azure/10">
                    <MapPin className="size-4 text-azure" />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="font-medium text-gray-800 sm:text-md text-xs ">
                      {row.original.country}
                    </span>
                    <span className="text-gray-500 text-sm ">
                      {row.original.state}
                    </span>
                  </div>
                </div>
              ),
            },
            {
              accessorKey: "auction_start_time",
              header: t("groupAuction.start"),
              cell: ({ row }) => {
                const formatted = new Date(row.original.auction_start_date)
                  .toISOString()
                  .split("T")[0];
                return (
                  <span className="font-medium">
                    {row.original.auction_start_date
                      ? String(formatted)
                      : t("groupAuction.notDefined")}
                  </span>
                );
              },
            },
            {
              accessorKey: "total_participating_animals",
              header:
                animalType == "horse"
                  ? t("groupAuction.hourseCount")
                  : t("groupAuction.camelCount"),
              cell: ({ cell }) => (
                <div className="flex items-center sm:justify-center justify-start">
                  <div className="flex justify-center items-center px-3 h-10 min-w-10 bg-azure/10 rounded-full">
                    <span className="text-azure font-semibold text-base">
                      {String(cell.getValue())}
                    </span>
                  </div>
                </div>
              ),
            },
            {
              accessorKey: "status",
              header: t("groupAuction.auctionStatus"),
              cell: ({ row }) => {
                const state = row.original.auction_state;
                return (
                  <div className="flex sm:justify-center justify-start items-center">
                    <StatusBadge status={state} label={t(`status.${state}`)} />
                  </div>
                );
              },
            },
            {
              accessorKey: "actions",
              header: t("actions.title"),
              cell: ({ row }) => (
                <div className="flex sm:justify-center justify-start items-center">
                  <SettingsButton
                    id={row.original.id}
                    className="max-w-fit"
                    data={row.original}
                  />
                </div>
              ),
            },
          ]}
          data={filteredData}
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
    </>
  );
}
