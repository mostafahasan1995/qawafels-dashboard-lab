import DataTable from "@/modules/dataTable";
import { t } from "i18next";
import { Button } from "../ui/button";
import { ReceiptText } from "lucide-react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

export default function LogsDataTable() {
  const data = [
    {
      payment_id: "PAY-1000",
      payment_type: "شراء عرض",
      payment_method: "تحويل بنك",
      details: "سداد دفعة",
      date: "2023-01-15",
    },
    {
      payment_id: "PAY-1001",
      payment_type: "شراء مزاد",
      payment_method: "stc pay",
      details: "سداد دفعة",
      date: "2023-02-20",
    },
    {
      payment_id: "PAY-1002",
      payment_type: "دفعة",
      payment_method: "كاش",
      details: "سداد دفعة",
      date: "2023-03-05",
    },
    {
      payment_id: "PAY-1003",
      payment_type: "عربون",
      payment_method: "تحويل بنك",
      details: "سداد دفعة",
      date: "2023-04-12",
    },
    {
      payment_id: "PAY-1004",
      payment_type: "شراء عرض",
      payment_method: "stc pay",
      details: "سداد دفعة",
      date: "2023-05-18",
    },
    {
      payment_id: "PAY-1005",
      payment_type: "دفعة",
      payment_method: "كاش",
      details: "سداد دفعة",
      date: "2023-06-25",
    },
    {
      payment_id: "PAY-1006",
      payment_type: "عربون",
      payment_method: "تحويل بنك",
      details: "سداد دفعة",
      date: "2023-07-10",
    },
    {
      payment_id: "PAY-1007",
      payment_type: "شراء مزاد",
      payment_method: "stc pay",
      details: "سداد دفعة",
      date: "2023-08-02",
    },
    {
      payment_id: "PAY-1008",
      payment_type: "شراء عرض",
      payment_method: "كاش",
      details: "سداد دفعة",
      date: "2023-09-14",
    },
    {
      payment_id: "PAY-1009",
      payment_type: "دفعة",
      payment_method: "تحويل بنك",
      details: "سداد دفعة",
      date: "2023-10-30",
    },
  ];

  return (
    <div className="mt-4 bg-white border rounded-xl shadow-xl">
      <div className="flex flex-col gap-3 pt-5 px-6 sm:flex-row sm:items-center sm:justify-between mb-3">
        <Label className="text-2xl font-extrabold">{t("logs.title")}</Label>
        <Input
          //   value={search}
          //   onChange={(e) => setSearch(e.target.value)}
          placeholder={t("actions.search")}
          //   dir={lan === "ar" ? "rtl" : "ltr"}
          className="bg-gray-100 border-none rounded-xl px-3 py-2 sm:w-72"
        />
      </div>
      <DataTable
        columns={[
          { accessorKey: "payment_id", header: "#" },
          { accessorKey: "payment_type", header: t("logs.type") },
          { accessorKey: "payment_method", header: t("market.method") },
          { accessorKey: "details", header: t("logs.details") },
          { accessorKey: "date", header: t("logs.date") },
          {
            accessorKey: "actions",
            header: t("actions.title"),
            cell: () => (
              <div className="flex items-center justify-center">
                <Button
                  variant="ghost"
                  className="bg-dawn-pink text-brand-700 hover:bg-pearl-bush hover:text-brand-700  text-sm  py-1 px-2 rounded-sm flex justify-between"
                  size={"sm"}
                >
                  {t("logs.res")}
                  <ReceiptText className="size-3.5" />
                </Button>
              </div>
            ),
          },
        ]}
        data={data}
      />
    </div>
  );
}
