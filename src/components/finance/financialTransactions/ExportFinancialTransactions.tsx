import { useState } from "react";
import { Button } from "@/components/ui/button";
import { request } from "@/CubeFetcher";
import { useTranslation } from "react-i18next";
import { Download } from "lucide-react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { parseMoneyValue } from "@/utils/money";

type FinancialTransaction = {
  unique_id: string;
  status: string;
  direction: string;
  payment_method: string;
  amount: string;
  transaction_date: string;
  created_by: string;
  created_at: string;
  detail: string;
  user?: {
    name: string;
    phone: string;
  };
};

type FinancialTransactionsListResponse = {
  data: {
    amounts?: string;
    data: {
      data: FinancialTransaction[];
      meta: {
        next_cursor: string | null;
      };
    };
  };
};

export default function ExportFinancialTransactions({
  getBaseParams,
  fileName,
}: {
  getBaseParams: () => URLSearchParams;
  fileName: string;
}) {
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const asDate = (value: unknown): Date | null => {
    if (!value) return null;
    const d = value instanceof Date ? value : new Date(String(value));
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const handleExport = async () => {
    try {
      setLoading(true);

      const allRows: FinancialTransaction[] = [];
      let cursor: string | null = "";

      for (let i = 0; i < 50; i++) {
        const params = getBaseParams();
        params.set("per_page", "200");
        if (cursor) params.set("cursor", cursor);
        else params.delete("cursor");

        const res = await request<FinancialTransactionsListResponse>(
          `/admin/financial-transactions?${params.toString()}`
        );

        const inner = res?.data?.data as
          | { data: FinancialTransaction[]; meta?: { next_cursor: string | null } }
          | undefined;
        const pageRows: FinancialTransaction[] = Array.isArray(inner?.data) ? inner.data : [];
        allRows.push(...pageRows);

        cursor = inner?.meta?.next_cursor ?? null;
        if (!cursor) break;
      }

      const lan = localStorage.getItem("language") ?? "ar";
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Qawafel Admin";
      const worksheet = workbook.addWorksheet(
        lan === "ar" ? "المدفوعات" : "Payments",
        { views: [{ rightToLeft: lan === "ar" }] }
      );

      const statusColors: Record<string, string> = {
        pending: "FEF3C7",
        approved: "DCFCE7",
        rejected: "FEE2E2",
      };

      const columns = [
        { key: "unique_id", header: "#", width: 14 },
        {
          key: "user",
          header: t("financialTransactions.columns.user"),
          width: 26,
        },
        {
          key: "phone",
          header: t("financialTransactions.columns.phone"),
          width: 18,
        },
        {
          key: "type",
          header: t("financialTransactions.columns.type"),
          width: 22,
        },
        {
          key: "amount",
          header: t("financialTransactions.columns.amount"),
          width: 14,
        },
        {
          key: "status",
          header: t("financialTransactions.columns.status"),
          width: 16,
        },
        {
          key: "transaction_date",
          header: t("financialTransactions.columns.transactionDate"),
          width: 22,
        },
        {
          key: "detail",
          header: t("financialTransactions.columns.detail"),
          width: 36,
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
          ? "منصة قوافل – تقرير المدفوعات"
          : "Qawafel Platform – Payments Report";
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
      allRows.forEach((r, idx) => {
        const row = worksheet.addRow({
          unique_id: r.unique_id,
          user: r.user?.name ?? "-",
          phone: r.user?.phone ?? "-",
          type: `${t(`financialTransactions.direction.${r.direction}`)} / ${t(
            `recharge.${r.payment_method}`
          )}`,
          amount: (() => {
            const n = parseMoneyValue(r.amount);
            return n !== undefined ? n : (r.amount ?? "-");
          })(),
          status: t(`status.${r.status}`),
          transaction_date:
            asDate(r.transaction_date) ?? String(r.transaction_date ?? "-"),
          detail: r.detail ?? "-",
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
        const statusColor = statusColors[r.status] ?? "FFFFFF";
        statusCell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: `FF${statusColor}` },
        };
      });

      const dateFormat = "yyyy-mm-dd hh:mm";
      const dateColIndex =
        columns.findIndex((c) => c.key === "transaction_date") + 1;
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

      const today = new Date();
      const date = `${today.getFullYear()}-${String(
        today.getMonth() + 1
      ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const outFileName = `${fileName}_${date}.xlsx`;
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        outFileName
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      isLoading={loading}
      className="bg-[#442518] text-white hover:bg-[#442518]/90"
    >
      <Download className="h-4 w-4" />
      {t("financialTransactions.export")}
    </Button>
  );
}
