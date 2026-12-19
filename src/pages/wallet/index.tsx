import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import DataTable from "@/modules/dataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { DatePicker } from "@/components/common/DatePicker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { t } from "i18next";

type WalletOperationType = "buy_paddle" | "receive_payment" | "payments";

type WalletTransaction = {
  id: string;
  type: WalletOperationType;
  date: string;
  actorUser: string;
  clientName: string;
  clientPhone: string;
};

const typeLabel: Record<WalletOperationType, string> = {
  buy_paddle: "شراء مضرب",
  receive_payment: "استلام دفعة",
  payments: "مدفوعات",
};

const typeBadgeClass: Record<WalletOperationType, string> = {
  buy_paddle: "bg-azure/15 text-azure-deep",
  receive_payment: "bg-success-100 text-success-800",
  payments: "bg-amber-100 text-amber-800",
};

const WalletOverview = () => {
  const [selected, setSelected] = useState<WalletTransaction | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState<string | undefined>(undefined);
  const [toDate, setToDate] = useState<string | undefined>(undefined);
  const [typeFilter, setTypeFilter] = useState<WalletOperationType | "all">(
    "all",
  );
  const [actorFilter, setActorFilter] = useState<string | "all">("all");

  const data = useMemo<WalletTransaction[]>(() => {
    const types: WalletOperationType[] = [
      "buy_paddle",
      "receive_payment",
      "payments",
    ];
    const actors = ["Admin", "Ahmad", "Mohammed", "Sara"];
    const clients = [
      { name: "سالم القحطاني", phone: "0501234567" },
      { name: "منيف العتيبي", phone: "0552223344" },
      { name: "بدر المطيري", phone: "0587654321" },
      { name: "عبدالمجيد السبيعي", phone: "0509988776" },
      { name: "مزعـل الحربي", phone: "0556655443" },
    ];

    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");

    return Array.from({ length: 20 }).map((_, i) => {
      const t = types[i % types.length];
      const a = actors[i % actors.length];
      const c = clients[i % clients.length];
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
        d.getDate(),
      )}`;

      return {
        id: `TX-${1000 + i}`,
        type: t,
        date,
        actorUser: a,
        clientName: c.name,
        clientPhone: c.phone,
      };
    });
  }, []);

  const actorOptions = useMemo(
    () => Array.from(new Set(data.map((d) => d.actorUser))),
    [data],
  );

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((row) => {
      if (typeFilter !== "all" && row.type !== typeFilter) return false;
      if (actorFilter !== "all" && row.actorUser !== actorFilter) return false;

      if (fromDate && row.date < fromDate) return false;
      if (toDate && row.date > toDate) return false;

      if (!q) return true;

      const hay = [
        row.id,
        row.date,
        row.actorUser,
        row.clientName,
        row.clientPhone,
        typeLabel[row.type],
      ]
        .join(" ")
        .toLowerCase();

      return hay.includes(q);
    });
  }, [actorFilter, data, fromDate, search, toDate, typeFilter]);

  return (
    <>
      <title>{t("tran.wallet")}</title>
      <div className="mt-4 bg-white border rounded-xl">
        <div className="flex items-center justify-between pt-5 px-6">
          <Label className="text-2xl font-extrabold">{t("logs.title")}</Label>
        </div>

        <div className="px-6 pb-4 pt-3">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-1">
              <Label className="text-sm text-gray-700">{t("tran.from")}</Label>
              <DatePicker
                value={fromDate}
                onChange={setFromDate}
                className="w-full"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm text-gray-700">{t("tran.to")}</Label>
              <DatePicker
                value={toDate}
                onChange={setToDate}
                className="w-full"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm text-gray-700">
                {t("paddle.actionType")}
              </Label>
              <Select
                value={typeFilter}
                onValueChange={(v) =>
                  setTypeFilter(v as WalletOperationType | "all")
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("tran.select")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("tran.all")}</SelectItem>
                  <SelectItem value="buy_paddle">{t("tran.paddle")}</SelectItem>
                  <SelectItem value="receive_payment">
                    {t("tran.resPayment")}
                  </SelectItem>
                  <SelectItem value="payments">{t("tran.payment")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-sm text-gray-700">
                {t("market.user")}
              </Label>
              <Select
                value={actorFilter}
                onValueChange={(v) => setActorFilter(v)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("tran.select")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("tran.all")}</SelectItem>
                  {actorOptions.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-3 flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("actions.search")}
                className="ps-9"
              />
            </div>
            <div className="md:ms-auto">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setFromDate(undefined);
                  setToDate(undefined);
                  setTypeFilter("all");
                  setActorFilter("all");
                }}
              >
                {t("tran.reset")}
              </Button>
            </div>
          </div>
        </div>

        <DataTable
          columns={[
            { accessorKey: "id", header: "#" },
            {
              accessorKey: "type",
              header: t("paddle.actionType"),
              cell: ({ row }) => (
                <Badge
                  className={`${
                    typeBadgeClass[row.original.type]
                  } px-3 py-1 rounded-full text-xs font-bold shadow-sm`}
                >
                  {typeLabel[row.original.type]}
                </Badge>
              ),
            },
            { accessorKey: "date", header: t("tran.date") },
            { accessorKey: "actorUser", header: t("market.user") },
            {
              id: "actions",
              header: t("actions.title"),
              cell: ({ row }) => (
                <Button
                  variant="ghost"
                  size="icon"
                  className="mx-auto"
                  onClick={() => {
                    setSelected(row.original);
                    setOpen(true);
                  }}
                >
                  <Search className="size-5" />
                </Button>
              ),
            },
          ]}
          data={filteredData}
        />
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader className="flex justify-start items-start">
            <DialogTitle className="text-xl">{t("logs.details")}</DialogTitle>
          </DialogHeader>

          <div className="space-y-3 text-gray-800">
            <div className="grid grid-cols-1 gap-2">
              <div>
                <span className="text-gray-600">{t("tran.number")} :</span>{" "}
                {selected?.id}
              </div>
              <div>
                <span className="text-gray-600">
                  {t("paddle.actionType")} :
                </span>{" "}
                {selected ? typeLabel[selected.type] : "-"}
              </div>
              <div>
                <span className="text-gray-600">{t("owner.name")}:</span>{" "}
                {selected?.clientName}
              </div>
              <div dir="ltr">
                <span className="text-gray-600">{t("owner.phone")}:</span>{" "}
                {selected?.clientPhone}
              </div>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t("userProfile.close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WalletOverview;
