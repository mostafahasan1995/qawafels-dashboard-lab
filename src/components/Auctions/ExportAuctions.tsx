import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import * as XLSX from "xlsx-js-style";
import { request } from "@/CubeFetcher";
import { useTranslation } from "react-i18next";
import { IAuction } from "./types";
import { Meta } from "@/components/common/Pagination/types";
import { Download } from "lucide-react";

type AuctionsData = {
  data: IAuction[];
  meta: Meta;
};

export default function ExportAuctions({
  animalType,
  search,
}: {
  animalType: "camel" | "horse";
  search?: string;
}) {
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();
  const lan = useMemo(() => localStorage.getItem("language") ?? "ar", []);

  const fetchAll = async (): Promise<IAuction[]> => {
    const all: IAuction[] = [];
    let cursor = "";

    for (let i = 0; i < 50; i++) {
      const res = await request<AuctionsData>(
        `/admin/auctions?per_page=200&cursor=${cursor}&animal_type=${animalType}`
      );
      const items = res?.data?.data ?? [];
      all.push(...items);
      const next = res?.data?.meta?.next_cursor;
      if (!next) break;
      cursor = next;
    }

    return all;
  };

  const matchesSearch = (a: IAuction, q: string) => {
    const haystack = [
      a.unique_id,
      a.title,
      a.description,
      a.status,
      a.auction_state,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  };

  const handleExport = async () => {
    try {
      setLoading(true);

      const rows = await fetchAll();
      const q = (search ?? "").trim().toLowerCase();
      const filtered = q ? rows.filter((a) => matchesSearch(a, q)) : rows;

      const today = new Date();
      const date = `${today.getDate()}_${
        today.getMonth() + 1
      }_${today.getFullYear()}`;

      const sheetRows = filtered.map((a) => ({
        [lan === "ar" ? "رقم المزاد" : "Auction ID"]: a.unique_id,
        [lan === "ar" ? "العنوان" : "Title"]: a.title,
        [lan === "ar" ? "الحالة" : "Status"]: t(`status.${a.status}`),
        [lan === "ar" ? "وضع المزاد" : "Auction State"]: t(
          `status.${a.auction_state}`
        ),
        [lan === "ar" ? "نوع المزاد" : "Type"]: a.is_group
          ? t("auctions.group")
          : t("auctions.single"),
        [lan === "ar" ? "بداية المزاد" : "Start"]: String(
          (a as any).auction_start_time ?? ""
        ),
        [lan === "ar" ? "نهاية المزاد" : "End"]: String(
          (a as any).auction_end_time ?? ""
        ),
        [lan === "ar" ? "رابط الصورة" : "Image URL"]: a.main_image?.url ?? "",
      }));

      const worksheet = XLSX.utils.json_to_sheet(sheetRows);

      const headerStyle = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "442518" } },
        alignment: { horizontal: "center", vertical: "center" },
      };

      const centerAlign = {
        alignment: { horizontal: "center", vertical: "center" },
      };

      const ref = worksheet["!ref"];
      if (ref) {
        const range = XLSX.utils.decode_range(ref);
        for (let R = 1; R <= range.e.r; ++R) {
          for (let C = 0; C <= range.e.c; ++C) {
            const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
            if (worksheet[cellRef]) {
              worksheet[cellRef].s = {
                ...worksheet[cellRef].s,
                ...centerAlign,
              };
            }
          }
        }

        const headerKeys = Object.keys(sheetRows[0] ?? {});
        headerKeys.forEach((_, index) => {
          const cellRef = XLSX.utils.encode_cell({ r: 0, c: index });
          if (worksheet[cellRef]) worksheet[cellRef].s = headerStyle;
        });

        worksheet["!cols"] = Array(headerKeys.length).fill({ wch: 24 });
      }

      const workbook = XLSX.utils.book_new();
      const sheetName = lan === "ar" ? "المزادات" : "Auctions";
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

      XLSX.writeFile(workbook, `${animalType}_auctions_${date}.xlsx`);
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
      {lan === "ar" ? "تصدير Excel" : "Export Excel"}
    </Button>
  );
}
