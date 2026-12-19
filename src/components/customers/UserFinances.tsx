import DataTable from "@/modules/dataTable";
import { t } from "i18next";
import { useMemo, useState } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import { Label } from "../ui/label";
import { RangeDatePicker } from "../common/RangeDatePicker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Meta } from "../common/Pagination/types";
import { request } from "@/CubeFetcher";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import TableSkeleton from "../common/TableSkeleton";
import { SaudiRiyal } from "lucide-react";
import TablePagination from "../common/Pagination/TablePagination";
import { userFinances } from "./types";
import { StatusBadge } from "../ui/status-badge";

export default function UserFinances({ id }: { id: string }) {
  const [cursor, setCursor] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [balanceType, setBalanceType] = useState<
    | "available_balance"
    | "pending_balance"
    | "amount_due"
    | "company_commission"
    | ""
  >("");
  const [paymentMethod, setPaymentMethod] = useState<
    "wallet" | "bank_transfer" | "electronic" | "system" | ""
  >("");
  const [operationType, setOptType] = useState<string>("");
  const [range, setRange] = useState<{ from?: string; to?: string }>();

  const ALL_VALUE = "__all__" as const;

  const balanceTypeVAlue = balanceType || ALL_VALUE;
  const paymentMethodValue = paymentMethod || ALL_VALUE;
  const operationTypeValue = operationType || ALL_VALUE;
  const resetFilters = () => {
    setSearch("");
    setBalanceType("");
    setPaymentMethod("");
    setOptType("");
    setRange(undefined);
  };
  const params = useMemo(() => {
    const p = new URLSearchParams();
    p.append("per_page", "7");
    if (cursor) p.append("cursor", cursor);
    if (search) p.append("search", search);
    if (balanceType) p.append("balance_type", balanceType);
    if (paymentMethod) p.append("payment_method", paymentMethod);
    if (operationType) p.append("operation_type", String(operationType));
    if (range?.from) p.append("from_date", range.from);
    if (range?.to) p.append("to_date", range.to);
    return p;
  }, [cursor, search, balanceType, paymentMethod, operationType, range]);
  const lan = localStorage.getItem("language");
  const { data, isLoading } = useQuery({
    queryKey: [
      "financial-transactions",
      id,
      cursor,
      search,
      balanceType,
      paymentMethod,
      operationType,
      range?.from,
      range?.to,
    ],
    queryFn: () =>
      request<{ data: userFinances[]; meta: Meta }>(
        `/admin/users/${id}/balance-transaction?${params.toString()}`,
      ),
    placeholderData: keepPreviousData,
  });
  return (
    <>
      <div className="mt-6 space-y-6 bg-white p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-2">
          <div className="pt-5 px-2 sm:px-6">
            <Label className="text-xl sm:text-2xl font-extrabold">
              {t("logs.title")}
            </Label>
          </div>

          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("actions.search")}
            dir={lan === "ar" ? "rtl" : "ltr"}
            className="bg-white rounded-md px-3 py-2 w-full sm:w-[360px]"
          />
        </div>

        <Accordion
          type="single"
          collapsible
          defaultValue="filters"
          className="px-2"
        >
          <AccordionItem value="filters" className="border rounded-lg px-4">
            <AccordionTrigger className="no-underline hover:no-underline">
              <span className="text-base font-semibold">
                {t("financialTransactions.filtersTitle")}
              </span>
            </AccordionTrigger>
            <AccordionContent className="py-2">
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-start gap-4">
                <div className="space-y-2 w-full">
                  <Label className="text-sm font-semibold text-gray-700">
                    {t("financialTransactions.filters.date")}
                  </Label>
                  <RangeDatePicker
                    value={range}
                    onChange={setRange}
                    className="h-9"
                  />
                </div>
                <div className="space-y-2 w-full">
                  <Label className="text-sm font-semibold text-gray-700">
                    {t("financialTransactions.columns.type")} :
                  </Label>
                  <Select
                    value={operationTypeValue}
                    onValueChange={(v) =>
                      setOptType(v === ALL_VALUE ? "" : (v as any))
                    }
                    dir={lan === "ar" ? "rtl" : "ltr"}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_VALUE}>
                        {t("financialTransactions.filters.all")}
                      </SelectItem>
                      <SelectItem value="1">{t("all.give")}</SelectItem>
                      <SelectItem value="0">{t("all.take")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 w-full">
                  <Label className="text-sm font-semibold text-gray-700">
                    {t("financialTransactions.filters.paymentMethod")}
                  </Label>
                  <Select
                    value={paymentMethodValue}
                    onValueChange={(v) =>
                      setPaymentMethod(v === ALL_VALUE ? "" : (v as any))
                    }
                    dir={lan === "ar" ? "rtl" : "ltr"}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_VALUE}>
                        {t("financialTransactions.filters.all")}
                      </SelectItem>
                      <SelectItem value="cash">{t("recharge.cash")}</SelectItem>
                      <SelectItem value="stcp">{t("recharge.stcp")}</SelectItem>
                      <SelectItem value="wallet">
                        {t("recharge.wallet")}
                      </SelectItem>
                      <SelectItem value="bank_transfer">
                        {t("recharge.bank_transfer")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 w-full">
                  <Label className="text-sm font-semibold text-gray-700">
                    {t("all.balanceType")} :
                  </Label>
                  <Select
                    value={balanceTypeVAlue}
                    onValueChange={(v) =>
                      setBalanceType(v === ALL_VALUE ? "" : (v as any))
                    }
                    dir={lan === "ar" ? "rtl" : "ltr"}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_VALUE}>
                        {t("financialTransactions.filters.all")}
                      </SelectItem>
                      <SelectItem value="available_balance">
                        {t("customer.balance")}
                      </SelectItem>
                      <SelectItem value="pending_balance">
                        {" "}
                        {t("customer.pending")}
                      </SelectItem>
                      <SelectItem value="amount_due">
                        {t("customer.due")}
                      </SelectItem>
                      <SelectItem value="company_commission">
                        {t("customer.comp")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Button variant="outline" onClick={resetFilters}>
                  {t("all.resetFilter")}
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {isLoading ? (
          <TableSkeleton
            cols={[
              "#",
              t("financialTransactions.columns.user"),
              t("financialTransactions.columns.type"),
              t("financialTransactions.columns.amount"),
              t("financialTransactions.columns.transactionDate"),
              t("financialTransactions.columns.detail"),
            ]}
          />
        ) : (
          <>
            <div className="mt-4 bg-white border rounded-xl">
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
                    accessorKey: "balance_type",
                    header: t("all.balanceType"),
                    cell: ({ row }) => {
                      const title =
                        row.original.balance_type === "amount_due"
                          ? "due"
                          : row.original.balance_type === "available_balance"
                            ? "balance"
                            : row.original.balance_type === "company_commission"
                              ? "comp"
                              : "pending";
                      const color =
                        row.original.balance_type === "amount_due"
                          ? "rejected"
                          : row.original.balance_type === "available_balance"
                            ? "approved"
                            : row.original.balance_type === "company_commission"
                              ? "upcoming"
                              : "pending";
                      return (
                        <StatusBadge
                          status={color}
                          label={t(`customer.${title}`)}
                        />
                      );
                    },
                  },
                  {
                    accessorKey: "amount",
                    header: t("financialTransactions.columns.amount"),
                    cell: ({ row }) => (
                      <div>
                        <span className="text-brand-500 font-semibold flex items-center justify-center gap-1">
                          {row.original.amount}
                          <SaudiRiyal className="size-4" />
                        </span>
                        <span className="text-xs">
                          {t("financialTransactions.filters.paymentMethod")}
                          <span className="font-semibold">
                            {t(`recharge.${row.original.payment_method}`)}
                          </span>
                        </span>
                      </div>
                    ),
                  },
                  {
                    accessorKey: "transaction_date",
                    header: t("financialTransactions.columns.transactionDate"),
                  },
                  {
                    accessorKey: "detail",
                    header: t("financialTransactions.columns.detail"),
                    cell: ({ row }) => (
                      <span className="block max-w-[260px] truncate text-start">
                        {row.original.detail || "-"}
                      </span>
                    ),
                  },
                ]}
                data={data?.data?.data || []}
                className="text-center"
                headerClassName="text-center"
              />
            </div>
            {data?.data?.meta && (
              <TablePagination meta={data.data.meta} setCursor={setCursor} />
            )}
          </>
        )}
      </div>
    </>
  );
}
