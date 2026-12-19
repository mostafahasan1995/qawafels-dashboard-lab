import { useState } from "react";
import { Label } from "../../components/ui/label";
import { Button } from "../../components/ui/button";
import DataTable from "../../modules/dataTable";

export type Purchase = {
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
export const purchases: Purchase[] = [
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
export default function HorsePurchases() {
  const [data] = useState(purchases);
  return (
    <>
      <div className="mt-4  bg-white  border rounded-xl">
        <div className="flex items-center  justify-between  pt-5 px-6">
          <Label className="text-lg font-semibold">المشتريات</Label>
          <Button variant={"secondary"} className="rounded-xl">
            تصدير
          </Button>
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
              header: "اسم الخيل",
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
              header: "مالك الخيل",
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
          data={data}
        />
      </div>
    </>
  );
}
