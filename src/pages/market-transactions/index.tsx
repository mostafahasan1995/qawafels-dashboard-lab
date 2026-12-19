import TransactionsDataTable from "@/components/MarketTransactions/TransactionsDataTable";
import ExportMarketTransactions from "@/components/MarketTransactions/ExportMarketTransactions";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RangeDatePicker } from "@/components/common/RangeDatePicker";
import { Input } from "@/components/ui/input";
import { t } from "i18next";
import { motion } from "framer-motion";
import { useCallback, useState } from "react";
import {
  Search,
  Calendar,
  User,
  ShoppingBag,
  CreditCard,
  Clock,
  Check,
  X,
} from "lucide-react";
import useDebounce from "@/hooks/useDebounce";

const MarketTransactions = ({
  animal_type,
}: {
  animal_type?: "camel" | "horse";
}) => {
  const [seller, setSeller] = useState<"admin" | "user" | "">("");
  const [status, setStatus] = useState<
    "pending_transfer" | "pending_inspection" | "completed" | "cancelled" | ""
  >("");
  const [payment, setPayment] = useState<"full" | "partial" | "">("");
  const [type, setType] = useState<"auction" | "offer" | "">("");
  const [search, setSearch] = useState("");
  /** Picker value — only sent to the table after "Apply". */
  const [dateRangeDraft, setDateRangeDraft] = useState<{
    from?: string;
    to?: string;
  }>();
  /** Passed to API via TransactionsDataTable. */
  const [dateRangeApplied, setDateRangeApplied] = useState<{
    from?: string;
    to?: string;
  }>();

  const applyDateFilter = () => {
    if (!dateRangeDraft?.from && !dateRangeDraft?.to) {
      setDateRangeApplied(undefined);
      return;
    }
    setDateRangeApplied({
      from: dateRangeDraft.from,
      to: dateRangeDraft.to,
    });
  };

  const clearDateFilter = () => {
    setDateRangeDraft(undefined);
    setDateRangeApplied(undefined);
  };
  const toggle = <T extends string>(
    value: T,
    setter: (v: T | "") => void,
    current: T | "",
  ) => setter(current === value ? "" : value);

  const lan = localStorage.getItem("language");
  const debouncedSearch = useDebounce(search, 800);

  const getMarketTransactionExportParams = useCallback(() => {
    const params = new URLSearchParams();
    if (seller) params.append("seller", seller);
    if (type) params.append("type", type);
    if (payment === "full") params.append("payment_type", "full_payment");
    if (payment === "partial") params.append("payment_type", "deposit");
    if (status) params.append("process_status", status);
    if (animal_type) params.append("animal_type", animal_type);
    if (debouncedSearch) params.append("search", debouncedSearch);
    if (dateRangeApplied?.from) params.append("date_from", dateRangeApplied.from);
    if (dateRangeApplied?.to) params.append("date_to", dateRangeApplied.to);
    return params;
  }, [
    seller,
    type,
    payment,
    status,
    animal_type,
    debouncedSearch,
    dateRangeApplied?.from,
    dateRangeApplied?.to,
  ]);

  const exportFileBaseName =
    animal_type === "horse"
      ? "horse_purchases"
      : animal_type === "camel"
        ? "camel_purchases"
        : "market_purchases";

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.sallesPurch")}`}</title>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-gray-100 bg-linear-to-br from-white to-gray-50/50 p-5 lg:p-6 shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 px-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-3"
          >
            <div className="p-3 rounded-xl bg-linear-to-br from-brand-500 to-camel shadow-lg shadow-brand-500/30">
              <ShoppingBag className="size-6 text-white" />
            </div>
            <Label className="text-2xl font-extrabold bg-linear-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              {t("market.title")}
            </Label>
          </motion.div>
          <ExportMarketTransactions
            getBaseParams={getMarketTransactionExportParams}
            fileName={exportFileBaseName}
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mt-6 space-y-6"
        >
          {/* Filters Row */}
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:flex-wrap">
            {/* search */}
            <div className="relative">
              <Search className="absolute end-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("actions.search")}
                dir={lan === "ar" ? "rtl" : "ltr"}
                className="bg-white rounded-xl pe-10 px-3 py-2 sm:w-72 border-gray-200 focus:border-camel focus:ring-camel/20 transition-all"
              />
            </div>

            {/* date range */}
            <div className="flex flex-wrap items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm">
              <Calendar className="size-4 text-brand-500 shrink-0" />
              <span className="font-semibold text-gray-700 shrink-0">
                {t("market.date")}
              </span>
              <RangeDatePicker
                value={dateRangeDraft}
                onChange={setDateRangeDraft}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={applyDateFilter}
                className="rounded-full border-2 border-success-200 bg-linear-to-r from-brand-500 to-camel px-4 py-1 text-white shadow-md shadow-brand-500/25 hover:from-brand-600 hover:to-camel hover:text-white"
              >
                <Check className="size-4 me-1.5 shrink-0" />
                {t("market.apply_date_filter")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearDateFilter}
                disabled={!dateRangeDraft?.from && !dateRangeDraft?.to && !dateRangeApplied?.from && !dateRangeApplied?.to}
                className="rounded-full border-2 border-gray-200 bg-white px-4 py-1 text-gray-700 hover:border-gray-300 hover:bg-gray-50 disabled:opacity-50"
              >
                <X className="size-4 me-1.5 shrink-0" />
                {t("market.clear_date_filter")}
              </Button>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col gap-6 sm:flex-row sm:items-center sm:flex-wrap bg-linear-to-r from-gray-50 to-white p-4 rounded-2xl border border-gray-100"
          >
            {/* Seller */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-gray-700">
                <User className="size-4 text-camel" />
                <span className="font-semibold">{t("market.seller")}</span>
              </div>
              <Button
                onClick={() => toggle("admin", setSeller, seller)}
                variant="outline"
                className={cn(
                  "px-4 py-1 rounded-full border-2 transition-all duration-300",
                  seller === "admin"
                    ? "bg-linear-to-r from-camel to-apache text-white border-apache shadow-lg shadow-camel/30"
                    : "bg-white text-gray-700 border-gray-200 hover:border-apache/50",
                )}
              >
                {t("market.admin")}
              </Button>
              <Button
                onClick={() => toggle("user", setSeller, seller)}
                variant="outline"
                className={cn(
                  "px-4 py-1 rounded-full border-2 transition-all duration-300",
                  seller === "user"
                    ? "bg-linear-to-r from-camel to-apache text-white border-apache shadow-lg shadow-camel/30"
                    : "bg-white text-gray-700 border-gray-200 hover:border-apache/50",
                )}
              >
                {t("market.user")}
              </Button>
            </div>

            {/* Type */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-gray-700">
                <ShoppingBag className="size-4 text-azure" />
                <span className="font-semibold">{t("market.type")}</span>
              </div>
              <Button
                onClick={() => toggle("offer", setType, type)}
                variant="outline"
                className={cn(
                  "px-4 py-1 rounded-full border-2 transition-all duration-300",
                  type === "offer"
                    ? "bg-linear-to-r from-azure to-azure-deep text-white border-azure shadow-lg shadow-azure-deep/30"
                    : "bg-white text-gray-700 border-gray-200 hover:border-azure/40",
                )}
              >
                {t("market.offer")}
              </Button>
              <Button
                onClick={() => toggle("auction", setType, type)}
                variant="outline"
                className={cn(
                  "px-4 py-1 rounded-full border-2 transition-all duration-300",
                  type === "auction"
                    ? "bg-linear-to-r from-azure to-azure-deep text-white border-azure shadow-lg shadow-azure-deep/30"
                    : "bg-white text-gray-700 border-gray-200 hover:border-azure/40",
                )}
              >
                {t("market.auction")}
              </Button>
            </div>

            {/* Payment */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-gray-700">
                <CreditCard className="size-4 text-brand-500" />
                <span className="font-semibold">{t("market.payment")}</span>
              </div>
              <Button
                onClick={() => toggle("full", setPayment, payment)}
                variant="outline"
                className={cn(
                  "px-4 py-1 rounded-full border-2 transition-all duration-300",
                  payment === "full"
                    ? "bg-linear-to-r from-brand-500 to-camel text-white border-apache shadow-lg shadow-brand-500/30"
                    : "bg-white text-gray-700 border-gray-200 hover:border-success-300",
                )}
              >
                {t("market.full")}
              </Button>
              <Button
                onClick={() => toggle("partial", setPayment, payment)}
                variant="outline"
                className={cn(
                  "px-4 py-1 rounded-full border-2 transition-all duration-300",
                  payment === "partial"
                    ? "bg-linear-to-r from-brand-500 to-camel text-white border-apache shadow-lg shadow-brand-500/30"
                    : "bg-white text-gray-700 border-gray-200 hover:border-success-300",
                )}
              >
                {t("market.part")}
              </Button>
            </div>

            {/* Status */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-gray-700">
                <Clock className="size-4 text-amber-500" />
                <span className="font-semibold">{t("market.status")}</span>
              </div>

              <Button
                onClick={() => toggle("pending_transfer", setStatus, status)}
                variant="outline"
                className={cn(
                  "px-4 py-1 rounded-full border-2 transition-all duration-300",
                  status === "pending_transfer"
                    ? "bg-linear-to-r from-amber-500 to-orange-500 text-white border-amber-500 shadow-lg shadow-amber-500/30"
                    : "bg-white text-gray-700 border-gray-200 hover:border-amber-300",
                )}
              >
                {t("status.pending_transfer")}
              </Button>
              <Button
                onClick={() => toggle("pending_inspection", setStatus, status)}
                variant="outline"
                className={cn(
                  "px-4 py-1 rounded-full border-2 transition-all duration-300",
                  status === "pending_inspection"
                    ? "bg-linear-to-r from-amber-500 to-orange-500 text-white border-amber-500 shadow-lg shadow-amber-500/30"
                    : "bg-white text-gray-700 border-gray-200 hover:border-amber-300",
                )}
              >
                {t("status.pending_inspection")}
              </Button>
              <Button
                onClick={() => toggle("completed", setStatus, status)}
                variant="outline"
                className={cn(
                  "px-4 py-1 rounded-full border-2 transition-all duration-300",
                  status === "completed"
                    ? "bg-linear-to-r from-pine-green to-brand-500 text-white border-pine-green shadow-lg shadow-pine-green/30"
                    : "bg-white text-gray-700 border-gray-200 hover:border-success-300",
                )}
              >
                {t("status.completed")}
              </Button>
              <Button
                onClick={() => toggle("cancelled", setStatus, status)}
                variant="outline"
                className={cn(
                  "px-4 py-1 rounded-full border-2 transition-all duration-300",
                  status === "cancelled"
                    ? "bg-linear-to-r from-gray-500 to-gray-600 text-white border-gray-500 shadow-lg shadow-gray-500/30"
                    : "bg-white text-gray-700 border-gray-200 hover:border-gray-300",
                )}
              >
                {t("status.cancelled")}
              </Button>
            </div>
          </motion.div>

          {/* Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <TransactionsDataTable
              animal_type={animal_type}
              seller={seller}
              type={type}
              payment={payment}
              status={status}
              search={debouncedSearch}
              range={dateRangeApplied}
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </>
  );
};

export default MarketTransactions;
