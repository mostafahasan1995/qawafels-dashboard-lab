import { useState } from "react";
import { Button } from "@/components/ui/button";
import { request } from "@/CubeFetcher";
import { useTranslation } from "react-i18next";
import { Download } from "lucide-react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { toast } from "react-toastify";
import type { MarketTransactionsListResponse } from "./responseTypes";
import type { Transactions } from "./types";

function formatPaddleNumber(value: unknown): string {
  if (value === null || value === undefined) return "";
  const s = String(value).trim();
  return s === "" ? "" : s;
}

export default function ExportMarketTransactions({
  getBaseParams,
  fileName,
}: {
  getBaseParams: () => URLSearchParams;
  fileName: string;
}) {
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const handleExport = async () => {
    try {
      setLoading(true);

      const allRows: Transactions[] = [];
      let cursor: string | null = "";

      for (let i = 0; i < 50; i++) {
        const params = getBaseParams();
        params.set("per_page", "100");
        if (cursor) params.set("cursor", cursor);
        else params.delete("cursor");

        const res = await request<MarketTransactionsListResponse>(
          `/admin/market-transactions?${params.toString()}`,
        );

        // `request` returns ApiResponse<T>; paginated list lives at res.data.data.data
        const paginated = res?.data?.data?.data;
        const pageRows: Transactions[] = Array.isArray(paginated?.data)
          ? paginated.data
          : [];
        allRows.push(...pageRows);

        cursor = paginated?.meta?.next_cursor ?? null;
        if (!cursor) break;
      }

      if (allRows.length === 0) {
        toast.info(t("market.export_empty"));
        return;
      }

      const lan = localStorage.getItem("language") ?? "ar";
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Qawafel Admin";
      const worksheet = workbook.addWorksheet(
        lan === "ar" ? "المشتريات" : "Purchases",
        { views: [{ rightToLeft: lan === "ar" }] },
      );

      const statusColors: Record<string, string> = {
        completed: "DCFCE7",
        pending_payment: "FEF9C3",
        pending_inspection: "FEF3C7",
        pending_transfer: "FED7AA",
        cancelled: "E5E7EB",
      };

      const columns = [
        { key: "unique_id", header: "#", width: 14 },
        { key: "title", header: t("owner.name"), width: 28 },
        { key: "created_at", header: t("market.export_created_at"), width: 20 },
        { key: "buyer_name", header: t("market.buyer"), width: 22 },
        { key: "buyer_phone", header: t("owner.phone"), width: 16 },
        { key: "paddle", header: t("paddle.paddleNumber"), width: 12 },
        { key: "seller_name", header: t("market.seller"), width: 22 },
        { key: "seller_phone", header: t("ParticipatingUsers.phone"), width: 16 },
        { key: "type", header: t("market.type"), width: 14 },
        { key: "payment", header: t("market.payment"), width: 14 },
        { key: "status", header: t("market.status"), width: 22 },
        { key: "paid", header: t("market.payed"), width: 14 },
        { key: "remaining", header: t("market.rem"), width: 14 },
        { key: "total", header: t("market.total"), width: 14 },
      ];

      worksheet.columns = columns.map((c) => ({
        key: c.key,
        header: c.header,
        width: c.width,
      }));

      const headerRowNumber = 1;
      const headerRow = worksheet.getRow(headerRowNumber);
      headerRow.height = 22;
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF442518" },
        };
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

      allRows.forEach((r, idx) => {
        const row = worksheet.addRow({
          unique_id: r.unique_id ?? r.id,
          title: r.title,
          created_at: r.created_at,
          buyer_name: r.buyer?.name ?? "",
          buyer_phone: r.buyer?.phone ?? "",
          paddle: formatPaddleNumber(r.buyer?.paddle_number),
          seller_name: r.seller?.name ?? "",
          seller_phone: r.seller?.phone ?? "",
          type: t(`market.${r.type}`),
          payment:
            r.payment_type === "full_payment"
              ? t("market.full")
              : t("market.part"),
          status: t(`status.${r.process_status}`),
          paid: r.paid_amount,
          remaining: r.remaining_amount ?? "",
          total: r.total_amount,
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
        const statusColor = statusColors[r.process_status] ?? "F3F4F6";
        statusCell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: `FF${statusColor}` },
        };
      });

      worksheet.autoFilter = {
        from: { row: headerRowNumber, column: 1 },
        to: { row: headerRowNumber, column: columns.length },
      };

      const today = new Date();
      const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const outFileName = `${fileName}_${date}.xlsx`;
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        outFileName,
      );
      toast.success(t("market.export_success"));
    } catch (e) {
      console.error(e);
      toast.error(t("market.export_failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleExport}
      isLoading={loading}
      className="rounded-xl border-2 border-success-200 bg-linear-to-r from-brand-500 to-camel px-4 py-2 text-white shadow-md shadow-brand-500/25 hover:from-brand-600 hover:to-camel hover:text-white"
    >
      <Download className="h-4 w-4 me-2 shrink-0" />
      {t("market.export_excel")}
    </Button>
  );
}
