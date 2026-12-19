import { useMemo, useState } from "react";
import { Label } from "../../components/ui/label";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import DataTable from "../../modules/dataTable";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { Download } from "lucide-react";

type Purchase = {
  id: string;
  buyerName: string;
  adNumber: string;
  horseName: string;
  location: string;
  phone: string;
  ownerName: string;
  paymentStatus: string;
  action: string;
};
const purchases: Purchase[] = [
  {
    id: "P-10011",
    buyerName: "سالم القحطاني",
    adNumber: "AD-9932",
    horseName: "الهيثم",
    location: "الرياض",
    phone: "0501234567",
    ownerName: "مالك: خالد",
    paymentStatus: "بانتظار تأكيد الفحص",
    action: "تفاصيل",
  },
  {
    id: "P-10012",
    buyerName: "منيف العتيبي",
    adNumber: "AD-8821",
    horseName: "صهيل",
    location: "جدة",
    phone: "0552223344",
    ownerName: "مالك: فهد",
    paymentStatus: "بانتظار تأكيد النقل",
    action: "تفاصيل",
  },
  {
    id: "P-10013",
    buyerName: "بدر المطيري",
    adNumber: "AD-8700",
    horseName: "السناني",
    location: "الدمام",
    phone: "0587654321",
    ownerName: "مالك: مشعل",
    paymentStatus: "مكتمل",
    action: "فاتورة",
  },
];
export default function CamelPurchases() {
  const [data] = useState(purchases);
  const [exportLoading, setExportLoading] = useState(false);
  const [search, setSearch] = useState("");
  const lan = useMemo(() => localStorage.getItem("language") ?? "ar", []);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data;

    return data.filter((p) => {
      const haystack = [
        p.id,
        p.buyerName,
        p.adNumber,
        p.horseName,
        p.location,
        p.phone,
        p.ownerName,
        p.paymentStatus,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [data, search]);

  const exportToExcel = async () => {
    try {
      setExportLoading(true);

      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Qawafel Admin";
      const worksheet = workbook.addWorksheet(
        lan === "ar" ? "المشتريات" : "Purchases",
        { views: [{ rightToLeft: lan === "ar" }] }
      );

      const columns = [
        { key: "id", header: lan === "ar" ? "الرقم" : "ID", width: 14 },
        {
          key: "buyerName",
          header: lan === "ar" ? "اسم المشترك" : "Buyer Name",
          width: 24,
        },
        {
          key: "adNumber",
          header: lan === "ar" ? "رقم الإعلان" : "Ad Number",
          width: 16,
        },
        {
          key: "horseName",
          header: lan === "ar" ? "اسم الإبل" : "Camel Name",
          width: 18,
        },
        {
          key: "location",
          header: lan === "ar" ? "العنوان" : "Location",
          width: 18,
        },
        {
          key: "phone",
          header: lan === "ar" ? "الجوال" : "Phone",
          width: 16,
        },
        {
          key: "ownerName",
          header: lan === "ar" ? "مالك الإبل" : "Owner",
          width: 22,
        },
        {
          key: "paymentStatus",
          header: lan === "ar" ? "حالة الدفع" : "Payment Status",
          width: 22,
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
          ? "منصة قوافل – تقرير المشتريات (الإبل)"
          : "Qawafel Platform – Purchases Report (Camel)";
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

      data.forEach((p, idx) => {
        const row = worksheet.addRow({
          id: p.id,
          buyerName: p.buyerName,
          adNumber: p.adNumber,
          horseName: p.horseName,
          location: p.location,
          phone: p.phone,
          ownerName: p.ownerName,
          paymentStatus: p.paymentStatus,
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
      });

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
        today.getMonth() + 1
      ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const fileName = `camel_purchases_${date}.xlsx`;
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        fileName
      );
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <>
      <div className="mt-4  bg-white  border rounded-xl">
        <div className="flex flex-col gap-3 pt-5 px-6 sm:flex-row sm:items-center sm:justify-between">
          <Label className="text-lg font-semibold">المشتريات</Label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lan === "ar" ? "بحث سريع" : "Quick search"}
              dir={lan === "ar" ? "rtl" : "ltr"}
              className="bg-gray-100 border-none rounded-xl px-3 py-2 sm:w-72"
            />

            <Button
              variant={"outline"}
              className="rounded-xl bg-[#442518] text-white hover:bg-[#442518]/90"
              onClick={exportToExcel}
              isLoading={exportLoading}
            >
              <Download className="h-4 w-4" />
              {lan === "ar" ? "تصدير Excel" : "Export Excel"}
            </Button>
          </div>
        </div>
        <DataTable
          columns={[
            {
              accessorKey: "id",
              header: "#",
            },
            {
              accessorKey: "buyerName",
              header: "اسم المشترك",
            },
            {
              accessorKey: "adNumber",
              header: "رقم الإعلان",
            },
            {
              accessorKey: "horseName",
              header: "اسم الإبل",
            },
            {
              accessorKey: "location",
              header: "العنوان",
            },
            {
              accessorKey: "phone",
              header: "الجوال",
            },
            {
              accessorKey: "ownerName",
              header: "مالك الإبل",
            },
            {
              accessorKey: "paymentStatus",
              header: "حالة الدفع",
            },
            {
              accessorKey: "action",
              header: "الإجراء",
            },
          ]}
          data={filteredData}
        />
      </div>
    </>
  );
}
