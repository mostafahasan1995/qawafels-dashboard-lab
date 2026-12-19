import { useEffect, useMemo, useState } from "react";
import { Label } from "../../components/ui/label";
import DataTable from "../../modules/dataTable";
import { request } from "../../CubeFetcher";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Meta } from "@/components/common/Pagination/types";
import TablePagination from "@/components/common/Pagination/TablePagination";
import { RechargeRequests } from "@/components/wallet/types";
import TableSkeleton from "@/components/common/TableSkeleton";
import { Button } from "@/components/ui/button";
import { Download, SaudiRiyal } from "lucide-react";
import { useTranslation } from "react-i18next";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { StatusBadge } from "@/components/ui/status-badge";
import SettingsButton from "@/components/wallet/RechrgeSettings";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import useDebounce from "@/hooks/useDebounce";
import { parseMoneyValue } from "@/utils/money";

const WalletRechargeRequests = () => {
  const [cursor, setCursor] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("pending");
  const debouncedSearch = useDebounce(search, 800);
  const [exportLoading, setExportLoading] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["rechrage", cursor, status, debouncedSearch],
    queryFn: () => {
      const params = new URLSearchParams({
        per_page: "7",
        cursor,
      });
      if (status) params.append("status", status);
      if (debouncedSearch) {
        params.append("search", debouncedSearch);
      }
      return request<{ data: RechargeRequests[]; meta: Meta }>(
        `/admin/wallet-top-up-requests?${params.toString()}`,
      );
    },
    placeholderData: keepPreviousData,
  });
  const { t } = useTranslation();

  const lan = useMemo(() => localStorage.getItem("language") ?? "ar", []);

  const fetchAllRechargeRequests = async (): Promise<RechargeRequests[]> => {
    const all: RechargeRequests[] = [];
    let nextCursor = "";
    while (true) {
      const res = await request<{ data: RechargeRequests[]; meta: Meta }>(
        `/admin/wallet-top-up-requests?per_page=200&cursor=${nextCursor}`,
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

  const statusColors: Record<RechargeRequests["status"], string> = {
    pending: "FEF3C7",
    approved: "DCFCE7",
    rejected: "FEE2E2",
  };

  const exportToExcel = async () => {
    try {
      setExportLoading(true);
      const rows = await fetchAllRechargeRequests();

      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Qawafel Admin";
      const worksheet = workbook.addWorksheet(
        lan === "ar" ? "طلبات الشحن" : "Recharge Requests",
        { views: [{ rightToLeft: lan === "ar" }] },
      );

      const columns = [
        { key: "unique_id", header: lan === "ar" ? "الرقم" : "ID", width: 14 },
        {
          key: "payment_method",
          header: lan === "ar" ? "طريقة الدفع" : "Payment Method",
          width: 18,
        },
        {
          key: "amount",
          header: lan === "ar" ? "القيمة" : "Amount",
          width: 14,
        },
        {
          key: "top_up_date",
          header: lan === "ar" ? "التاريخ" : "Date",
          width: 20,
        },
        {
          key: "status",
          header: lan === "ar" ? "الحالة" : "Status",
          width: 16,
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
          ? "منصة قوافل – تقرير طلبات شحن المحفظة"
          : "Qawafel Platform – Wallet Top-up Requests";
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
      rows.forEach((r, idx) => {
        const row = worksheet.addRow({
          unique_id: r.unique_id,
          payment_method: t(`recharge.${r.payment_method}`),
          amount: (() => {
            const n = parseMoneyValue(r.amount);
            return n !== undefined ? n : (r.amount ?? "-");
          })(),
          top_up_date: asDate((r as any).top_up_date) ?? "-",
          status: t(`status.${r.status}`),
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

        const statusColIndex = columns.findIndex((c) => c.key === "status") + 1;
        const statusCell = row.getCell(statusColIndex);
        statusCell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: `FF${statusColors[r.status]}` },
        };
      });

      const dateFormat = "yyyy-mm-dd hh:mm";
      const dateColIndex =
        columns.findIndex((c) => c.key === "top_up_date") + 1;
      for (let rr = startDataRow; rr <= worksheet.rowCount; rr += 1) {
        const cell = worksheet.getRow(rr).getCell(dateColIndex);
        if (cell.value instanceof Date) cell.numFmt = dateFormat;
      }

      const amountColIndex = columns.findIndex((c) => c.key === "amount") + 1;
      for (let rr = startDataRow; rr <= worksheet.rowCount; rr += 1) {
        const cell = worksheet.getRow(rr).getCell(amountColIndex);
        if (typeof cell.value === "number") cell.numFmt = "#,##0.00";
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
      const fileName = `wallet_recharge_${date}.xlsx`;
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
  useEffect(() => {
    setCursor("");
  }, [status, debouncedSearch]);
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.recharge")}`}</title>
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 pt-5 px-4 sm:px-6">
        <Label className="text-2xl font-extrabold shrink-0">
          {t("recharge.title")}
        </Label>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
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
                {["pending", "approved", "rejected"].map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`recharge.${item}`)}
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
            className="w-[220px] bg-white border-none  rounded-xl px-3 py-2"
          />

          <Button
            variant="outline"
            onClick={exportToExcel}
            isLoading={exportLoading}
            className="shrink-0 bg-[#442518] text-white hover:bg-[#442518]/90"
          >
            <Download className="h-4 w-4 mr-2" />
            {lan === "ar" ? "تصدير Excel" : "Export Excel"}
          </Button>
        </div>
      </div>
      {isLoading ? (
        <TableSkeleton
          cols={[
            "#",
            t("recharge.paymethod"),
            t("recharge.amount"),
            t("recharge.date"),
            t("recharge.status"),
            t("actions.title"),
          ]}
        />
      ) : (
        <>
          <div className="mt-4  bg-white  border rounded-xl">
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
                  accessorKey: "payment_method",
                  header: t("recharge.paymethod"),
                  cell: ({ row }) => (
                    <span>{t(`recharge.${row.original.payment_method}`)}</span>
                  ),
                },
                {
                  accessorKey: "amount",
                  header: t("recharge.amount"),
                  cell: ({ row }) => (
                    <span className="text-brand-500 font-semibold flex items-center gap-2">
                      {row.original?.amount}
                      <SaudiRiyal className="size-4" />
                    </span>
                  ),
                },
                {
                  accessorKey: "top_up_date",
                  header: t("recharge.date"),
                },
                {
                  accessorKey: "status",
                  header: t("recharge.status"),
                  cell: ({ row }) => (
                    <StatusBadge
                      status={row.original.status}
                      label={t(`recharge.${row.original.status}`)}
                    />
                  ),
                },
                {
                  accessorKey: "actions",
                  header: t("actions.title"),
                  cell: ({ row }) => (
                    <SettingsButton data={row.original} className="max-w-fit" />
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
    </>
  );
};
export default WalletRechargeRequests;
