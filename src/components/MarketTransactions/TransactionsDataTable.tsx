import { useEffect, useMemo, useState } from "react";
import TablePagination from "../common/Pagination/TablePagination";
import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import DataTable from "@/modules/dataTable";
import { SaudiRiyal } from "lucide-react";
import BuyerCard from "./BuyerCard";
import SellerCard from "./SellerCard";
import { t } from "i18next";
import { useQueryClient } from "@tanstack/react-query";
import CompletePaymentModal from "../finance/CompletePaymentModal";
import { StatusBadge } from "../ui/status-badge";
import type { MarketTransactionsListResponse } from "./responseTypes";
import type { Transactions } from "./types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import {
  CheckCircle,
  Clock,
  TrendingUp,
  Receipt,
  Percent,
  Settings,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export default function TransactionsDataTable({
  seller,
  type,
  payment,
  status,
  animal_type,
  search,
  range,
}: {
  seller?: string;
  type?: string;
  payment?: string;
  status?: string;
  animal_type?: "horse" | "camel";
  search?: string;
  range?: { from?: string; to?: string };
}) {
  const [cursor, setCursor] = useState<string>("");
  const [openModalId, setOpenModalId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const params = new URLSearchParams();
  params.append("per_page", "7");
  if (cursor) params.append("cursor", cursor);
  if (seller) params.append("seller", seller);
  if (type) params.append("type", type);
  // API expects payment_type values matching Transactions.payment_type (not "full"/"partial")
  if (payment === "full") params.append("payment_type", "full_payment");
  if (payment === "partial") params.append("payment_type", "deposit");
  if (status) params.append("process_status", status);
  if (animal_type) params.append("animal_type", animal_type);
  if (search) params.append("search", search);
  if (range?.from) params.append("date_from", range.from);
  if (range?.to) params.append("date_to", range.to);

  const { data, isLoading } = useQuery({
    queryKey: [
      "transactions",
      cursor,
      seller,
      type,
      payment,
      status,
      animal_type,
      search,
      range?.from,
      range?.to,
    ],
    queryFn: () =>
      request<MarketTransactionsListResponse>(
        `/admin/market-transactions?${params.toString()}`,
      ),
  });
  useEffect(() => {
    setCursor("");
  }, [seller, type, payment, status, animal_type, search, range?.from, range?.to]);

  const responseData = data as MarketTransactionsListResponse | undefined;
  const tableData = useMemo((): Transactions[] => {
    const inner = responseData?.data?.data;
    const rows = inner?.data ?? [];
    return Array.isArray(rows) ? rows : [];
  }, [responseData?.data?.data?.data]);

  const statistics = responseData?.data?.statistics;
  const paginatedMeta = responseData?.data?.data?.meta;

  return (
    <>
      {statistics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            whileHover={{ scale: 1.03, y: -5 }}
          >
            <Card className="relative overflow-hidden border-0 bg-linear-to-br from-brand-500 to-camel text-white shadow-xl shadow-brand-500/20 hover:shadow-2xl hover:shadow-brand-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
              <CardHeader className="pb-2">
                <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm w-fit">
                  <CheckCircle className="size-5" />
                </div>
                <CardTitle className="text-sm font-medium text-white/90 mt-2">
                  {t("market.statistics.paid")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold flex items-center gap-1">
                  {statistics.paid}
                  <SaudiRiyal className="size-5" />
                </p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ scale: 1.03, y: -5 }}
          >
            <Card className="relative overflow-hidden border-0 bg-linear-to-br from-amber-500 to-orange-600 text-white shadow-xl shadow-amber-500/20 hover:shadow-2xl hover:shadow-amber-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
              <CardHeader className="pb-2">
                <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm w-fit">
                  <Clock className="size-5" />
                </div>
                <CardTitle className="text-sm font-medium text-white/90 mt-2">
                  {t("market.statistics.remaining")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold flex items-center gap-1">
                  {statistics.remaining}
                  <SaudiRiyal className="size-5" />
                </p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            whileHover={{ scale: 1.03, y: -5 }}
          >
            <Card className="relative overflow-hidden border-0 bg-linear-to-br from-azure to-azure-deep text-white shadow-xl shadow-azure/20 hover:shadow-2xl hover:shadow-azure-deep/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
              <CardHeader className="pb-2">
                <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm w-fit">
                  <TrendingUp className="size-5" />
                </div>
                <CardTitle className="text-sm font-medium text-white/90 mt-2">
                  {t("market.statistics.total")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold flex items-center gap-1">
                  {statistics.total}
                  <SaudiRiyal className="size-5" />
                </p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            whileHover={{ scale: 1.03, y: -5 }}
          >
            <Card className="relative overflow-hidden border-0 bg-linear-to-br from-camel to-apache text-white shadow-xl shadow-camel/20 hover:shadow-2xl hover:shadow-camel/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
              <CardHeader className="pb-2">
                <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm w-fit">
                  <Receipt className="size-5" />
                </div>
                <CardTitle className="text-sm font-medium text-white/90 mt-2">
                  {t("market.statistics.commission")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold flex items-center gap-1">
                  {statistics.commission}
                  <SaudiRiyal className="size-5" />
                </p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            whileHover={{ scale: 1.03, y: -5 }}
          >
            <Card className="relative overflow-hidden border-0 bg-linear-to-br from-tia-maria to-camel text-white shadow-xl shadow-tia-maria/20 hover:shadow-2xl hover:shadow-tia-maria/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
              <CardHeader className="pb-2">
                <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm w-fit">
                  <Percent className="size-5" />
                </div>
                <CardTitle className="text-sm font-medium text-white/90 mt-2">
                  {t("market.statistics.tax")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold flex items-center gap-1">
                  {statistics.tax}
                  <SaudiRiyal className="size-5" />
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
      <div className="mt-4 bg-white border rounded-xl">
        <DataTable<Transactions, unknown>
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
              accessorKey: "title",
              header: t("owner.name"),

              cell: ({ row }) => (
                <div className="flex flex-col justify-start gap-2">
                  <span className="font-semibold">{row.original.title}</span>
                  <span className="text-gray-500 text-xs">
                    {row.original.created_at}
                  </span>
                </div>
              ),
            },
            {
              accessorKey: "buyer.name",
              header: t("market.buyer"),
              cell: ({ row }) => <BuyerCard buyer={row.original.buyer} />,
            },
            {
              accessorKey: "seller.name",
              header: t("market.seller"),
              cell: ({ row }) => <SellerCard seller={row.original.seller} />,
            },
            {
              accessorKey: "payment_type",
              header: t("market.payment"),
              cell: ({ row }) =>
                row.original.payment_type === "full_payment"
                  ? t("market.full")
                  : t("market.part"),
            },
            {
              accessorKey: "process_status",
              header: t("market.status"),
              cell: ({ row }) => (
                <StatusBadge
                  status={row.original.process_status}
                  label={t(`status.${row.original.process_status}`)}
                />
              ),
            },
            {
              accessorKey: "paid_amount",
              header: t("market.payed"),
              cell: ({ row }) => (
                <span className="text-brand-500 font-semibold flex items-center justify-between">
                  {row.original.paid_amount}
                  <SaudiRiyal className="size-4" />
                </span>
              ),
            },
            {
              accessorKey: "remaining_amount",
              header: t("market.rem"),
              cell: ({ row }) => (
                <span className="text-brand-500 font-semibold flex items-center justify-between">
                  {row.original.remaining_amount}
                  <SaudiRiyal className="size-4" />
                </span>
              ),
            },
            {
              accessorKey: "total_amount",
              header: t("market.total"),
              cell: ({ row }) => (
                <span className="text-brand-500 font-semibold flex items-center justify-between">
                  {row.original.total_amount}
                  <SaudiRiyal className="size-4" />
                </span>
              ),
            },
            {
              id: "actions",
              header: t("actions.title"),
              cell: ({ row }) => {
                const hasActions = row?.original?.can_paid_price;
                if (!hasActions) return null;
                return (
                  <div className="flex items-center justify-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                          <Settings className="size-4 text-gray-600 dark:text-gray-400" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="min-w-[160px]">
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault();
                            setOpenModalId(row.original.id);
                          }}
                          className="cursor-pointer gap-2 text-success-700 dark:text-success-400"
                        >
                          <Receipt className="size-4" />
                          {t("completePay.trigger")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <CompletePaymentModal
                      transaction={row.original as any}
                      paymentMethod={(row.original as any).payment_method}
                      paymentMethodDetails={
                        (row.original as any).payment_method_details
                      }
                      onPaymentCompleted={() => {
                        queryClient.invalidateQueries({
                          queryKey: ["transactions"],
                          exact: false,
                        });
                      }}
                      open={openModalId === row.original.id}
                      onOpenChange={(v) =>
                        !v && setOpenModalId((prev) =>
                          prev === row.original.id ? null : prev
                        )
                      }
                    />
                  </div>
                );
              },
            },
          ]}
          data={tableData}
          isLoading={isLoading}
        />
      </div>
      {paginatedMeta && (
        <TablePagination meta={paginatedMeta} setCursor={setCursor} />
      )}
    </>
  );
}
