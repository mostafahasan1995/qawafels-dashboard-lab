import { useEffect, useMemo, useState } from "react";
import DataTable from "../../modules/dataTable";
import { t } from "i18next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import TableSkeleton from "@/components/common/TableSkeleton";
import TablePagination from "@/components/common/Pagination/TablePagination";
import { Meta } from "@/components/common/Pagination/types";
import { request } from "@/CubeFetcher";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { RangeDatePicker } from "@/components/common/RangeDatePicker";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { SaudiRiyal } from "lucide-react";
import ExportFinancialTransactions from "@/components/finance/financialTransactions/ExportFinancialTransactions";
// import CreatePaymentModal from "@/components/finance/financialTransactions/CreatePaymentModal";
import { StatusBadge } from "@/components/ui/status-badge";
import PaymentDetails from "./PaymentDetails";
import { IFile } from "@/components/Auctions/types";

type FinancialTransactionStatus = "pending" | "approved" | "rejected";
type FinancialTransactionDirection = "user_to_company" | "company_to_user";
type FinancialTransactionPaymentMethod =
  | "cash"
  | "stcp"
  | "wallet"
  | "bank_transfer"
  | "electronic";
type FinancialTransactionCreatedBy = "user" | "admin";
type FinancialTransactionDateFilterType = "transaction_date" | "created_at";

const ALL_VALUE = "__all__" as const;

export type FinancialTransaction = {
  id: string;
  unique_id: string;
  status: FinancialTransactionStatus;
  direction: FinancialTransactionDirection;
  payment_method: FinancialTransactionPaymentMethod;
  payment_method_details: Record<string, any>;
  amount: string;
  transaction_date: string;
  created_by: FinancialTransactionCreatedBy;
  created_at: string;
  detail: string;
  payable_id: string;
  payable_type: string;
  balance_channel: string;
  user?: {
    name: string;
    phone: string;
    available_balance: string;
  };
  media_file?: IFile[];
};

/** API response payload (the `data` field of the response) */
interface FinancialTransactionsListResponse {
  amounts?: string;
  data: {
    data: FinancialTransaction[];
    links: { first: string | null; last: string | null; prev: string | null; next: string | null };
    meta: Meta;
  };
}

// type FinancialTransactionShowResponse = {
//   success: boolean;
//   message: string;
//   data: FinancialTransaction;
// };

const Payments = () => {
  const [cursor, setCursor] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [status, setStatus] = useState<FinancialTransactionStatus | "">("");
  const [direction, setDirection] = useState<
    FinancialTransactionDirection | ""
  >("");
  const [paymentMethod, setPaymentMethod] = useState<
    FinancialTransactionPaymentMethod | ""
  >("");
  const [createdBy, setCreatedBy] = useState<
    FinancialTransactionCreatedBy | ""
  >("");
  const [dateFilterType, setDateFilterType] =
    useState<FinancialTransactionDateFilterType>("transaction_date");
  const [range, setRange] = useState<{ from?: string; to?: string }>();
  const [balanceChannel, setBalanceChannel] = useState<string>("");

  const statusValue = status || ALL_VALUE;
  const directionValue = direction || ALL_VALUE;
  const paymentMethodValue = paymentMethod || ALL_VALUE;
  const createdByValue = createdBy || ALL_VALUE;
  const balanceChannelValue = balanceChannel || ALL_VALUE;

  useEffect(() => {
    setCursor("");
  }, [
    search,
    status,
    direction,
    paymentMethod,
    createdBy,
    dateFilterType,
    range,
    balanceChannel,
  ]);

  const resetFilters = () => {
    setSearch("");
    setStatus("");
    setDirection("");
    setPaymentMethod("");
    setCreatedBy("");
    setDateFilterType("transaction_date");
    setRange(undefined);
    setBalanceChannel("");
  };

  const getBaseParamsForExport = () => {
    const p = new URLSearchParams();
    if (search) p.append("search", search);
    if (status) p.append("status", status);
    if (direction) p.append("direction", direction);
    if (paymentMethod) p.append("payment_method", paymentMethod);
    if (createdBy) p.append("created_by", createdBy);
    if (dateFilterType) p.append("date_filter_type", dateFilterType);
    if (range?.from) p.append("from_date", range.from);
    if (range?.to) p.append("to_date", range.to);
    if (balanceChannel) p.append("balance_channel", balanceChannel);
    return p;
  };

  const params = useMemo(() => {
    const p = new URLSearchParams();
    p.append("per_page", "7");
    if (cursor) p.append("cursor", cursor);
    if (search) p.append("search", search);
    if (status) p.append("status", status);
    if (direction) p.append("direction", direction);
    if (paymentMethod) p.append("payment_method", paymentMethod);
    if (createdBy) p.append("created_by", createdBy);
    if (dateFilterType) p.append("date_filter_type", dateFilterType);
    if (range?.from) p.append("from_date", range.from);
    if (range?.to) p.append("to_date", range.to);
    if (balanceChannel) p.append("balance_channel", balanceChannel);
    return p;
  }, [
    cursor,
    search,
    status,
    direction,
    paymentMethod,
    createdBy,
    dateFilterType,
    range,
    balanceChannel,
  ]);

  const { data, isLoading } = useQuery({
    queryKey: [
      "financial-transactions",
      cursor,
      search,
      status,
      direction,
      paymentMethod,
      createdBy,
      dateFilterType,
      range?.from,
      range?.to,
      balanceChannel,
    ],
    queryFn: () =>
      request<FinancialTransactionsListResponse>(
        `/admin/financial-transactions?${params.toString()}`,
      ),
  });

  const lan = useMemo(() => localStorage.getItem("language") ?? "ar", []);

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.pay")}`}</title>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6">
        <div className="flex items-center justify-between pt-5 px-6">
          <Label className="text-2xl font-extrabold">
            {t("financialTransactions.title")}
          </Label>

          <div className="flex items-center gap-2">
            <ExportFinancialTransactions
              fileName="financial_transactions"
              getBaseParams={getBaseParamsForExport}
            />
            {/* <CreatePaymentModal /> */}
          </div>
        </div>

        {data?.data?.amounts != null && (
          <div className="mt-4 px-6">
            <Card className="border-0 bg-linear-to-br from-brand-500 to-camel text-white shadow-lg">
              <CardContent className="flex items-center gap-2 py-4">
                <SaudiRiyal className="size-5" />
                <span className="font-medium">{t("financialTransactions.amounts")}:</span>
                <span className="font-bold text-lg">{data.data.amounts}</span>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="mt-6 space-y-6">
          <div className="flex items-center justify-between gap-4 px-2">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("actions.search")}
              dir={lan === "ar" ? "rtl" : "ltr"}
              className="bg-white rounded-md px-3 py-2 w-full sm:w-[360px]"
            />

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setDirection("user_to_company")}
                className={cn(
                  "h-10",
                  direction === "user_to_company" &&
                    "bg-[#442518] text-white hover:bg-[#442518]/90",
                )}
              >
                {lan === "ar" ? "مستحقات" : "Receivables"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setDirection("company_to_user")}
                className={cn(
                  "h-10",
                  direction === "company_to_user" &&
                    "bg-[#442518] text-white hover:bg-[#442518]/90",
                )}
              >
                {lan === "ar" ? "مدفوعات" : "Payments"}
              </Button>
            </div>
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
              <AccordionContent className="pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">
                      {t("financialTransactions.filters.date")}
                    </Label>
                    <RangeDatePicker
                      value={range}
                      onChange={setRange}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">
                      {t("financialTransactions.filters.dateFilterType")}
                    </Label>
                    <Select
                      value={dateFilterType}
                      onValueChange={(v) =>
                        setDateFilterType(
                          v as FinancialTransactionDateFilterType,
                        )
                      }
                      dir={lan === "ar" ? "rtl" : "ltr"}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="transaction_date">
                          {t(
                            "financialTransactions.dateFilterType.transaction_date",
                          )}
                        </SelectItem>
                        <SelectItem value="created_at">
                          {t("financialTransactions.dateFilterType.created_at")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">
                      {t("financialTransactions.filters.status")}
                    </Label>
                    <Select
                      value={statusValue}
                      onValueChange={(v) =>
                        setStatus(v === ALL_VALUE ? "" : (v as any))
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
                        <SelectItem value="pending">
                          {t("financialTransactions.status.pending")}
                        </SelectItem>
                        <SelectItem value="approved">
                          {t("financialTransactions.status.approved")}
                        </SelectItem>
                        <SelectItem value="rejected">
                          {t("financialTransactions.status.rejected")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">
                      {t("financialTransactions.filters.direction")}
                    </Label>
                    <Select
                      value={directionValue}
                      onValueChange={(v) =>
                        setDirection(v === ALL_VALUE ? "" : (v as any))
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
                        <SelectItem value="user_to_company">
                          {t("financialTransactions.direction.user_to_company")}
                        </SelectItem>
                        <SelectItem value="company_to_user">
                          {t("financialTransactions.direction.company_to_user")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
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
                        <SelectItem value="cash">
                          {t("recharge.cash")}
                        </SelectItem>
                        <SelectItem value="stcp">
                          {t("recharge.stcp")}
                        </SelectItem>
                        <SelectItem value="wallet">
                          {t("recharge.wallet")}
                        </SelectItem>
                        <SelectItem value="bank_transfer">
                          {t("recharge.bank_transfer")}
                        </SelectItem>
                        <SelectItem value="electronic">
                          {t("recharge.electronic")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">
                      {t("financialTransactions.filters.createdBy")}
                    </Label>
                    <Select
                      value={createdByValue}
                      onValueChange={(v) =>
                        setCreatedBy(v === ALL_VALUE ? "" : (v as any))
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
                        <SelectItem value="admin">
                          {t("financialTransactions.createdBy.admin")}
                        </SelectItem>
                        <SelectItem value="user">
                          {t("financialTransactions.createdBy.user")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">
                      {t("financialTransactions.filters.balanceChannel")}
                    </Label>
                    <Select
                      value={balanceChannelValue}
                      onValueChange={(v) =>
                        setBalanceChannel(v === ALL_VALUE ? "" : v)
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
                        {/* No horse platform: the project is camels only. */}
                        {["ataya", "desert_caravans"].map((channel) => (
                          <SelectItem key={channel} value={channel}>
                            {t(`financialTransactions.balanceChannel.${channel}`)}
                          </SelectItem>
                        ))}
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
                <DataTable<FinancialTransaction, unknown>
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
                      accessorKey: "user.name",
                      header: t("financialTransactions.columns.user"),
                      cell: ({ row }) => (
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="max-w-40 truncate font-medium">
                            {row.original.user?.name ?? "-"}
                          </span>
                          <span
                            dir="ltr"
                            className="text-xs text-muted-foreground"
                          >
                            {row.original.user?.phone ?? "-"}
                          </span>
                        </div>
                      ),
                    },
                    {
                      accessorKey: "direction",
                      header: t("financialTransactions.columns.type"),
                      cell: ({ row }) => (
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="max-w-[200px] truncate">
                            {t(
                              `financialTransactions.direction.${row.original.direction}`,
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {t(`recharge.${row.original.payment_method}`)}
                          </span>
                        </div>
                      ),
                    },
                    {
                      accessorKey: "amount",
                      header: t("financialTransactions.columns.amount"),
                      cell: ({ row }) => (
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-brand-500 font-semibold flex items-center justify-center gap-1">
                            {row.original.amount}
                            <SaudiRiyal className="size-4" />
                          </span>
                          <StatusBadge
                            status={row.original.status}
                            label={t(
                              `financialTransactions.status.${row.original.status}`,
                            )}
                          />
                        </div>
                      ),
                    },
                    {
                      accessorKey: "transaction_date",
                      header: t(
                        "financialTransactions.columns.transactionDate",
                      ),
                    },

                    {
                      id: "details",
                      header: t("financialTransactions.columns.detail"),
                      cell: ({ row }) => (
                        <div className="flex items-center justify-center">
                          <PaymentDetails
                            id={row.original.id}
                            key={row.original.id}
                          />
                        </div>
                      ),
                    },
                  ]}
                  data={(data?.data?.data?.data ?? []) as FinancialTransaction[]}
                />
              </div>
              {data?.data?.data?.meta && (
                <TablePagination
                  meta={data.data.data.meta}
                  setCursor={setCursor}
                />
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};
export default Payments;
