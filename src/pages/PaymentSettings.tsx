import PaymentCard from "@/components/PaymentSettings/PaymentCard";
import { paySetting } from "@/components/PaymentSettings/types";
import { request } from "@/CubeFetcher";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { t } from "i18next";
import { motion } from "framer-motion";

export default function PaymentSettings() {
  const { data, isLoading } = useQuery({
    queryKey: ["payment-settings"],
    queryFn: () => request<paySetting[]>("/admin/payment-settings"),
    placeholderData: keepPreviousData,
  });

  return (
    <div>
      {/* Header */}
      <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-500">
            {t("paymentSettings.title")}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {t("paymentSettings.desc")}
          </p>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 150 }}
              >
                <div className="rounded-3xl border shadow-sm bg-white backdrop-blur-md p-6 animate-pulse space-y-4 border-gray-200">
                  {/* Logo */}
                  <div className="w-14 h-14 rounded-2xl bg-gray-300/30 border border-gray-200" />
                  {/* Name */}
                  <div className="h-6 w-3/4 bg-gray-300/30 rounded-lg" />
                  {/* Payment badges */}
                  <div className="flex flex-wrap gap-2 mt-2">
                    <div className="h-5 w-16 bg-gray-300/30 rounded-full" />
                    <div className="h-5 w-20 bg-gray-300/30 rounded-full" />
                  </div>
                  {/* Edit button */}
                  <div className="h-10 w-full bg-gray-300/30 rounded-2xl mt-4" />
                </div>
              </motion.div>
            ))
          : data?.data?.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                className="w-full h-full flex"
              >
                <PaymentCard key={item.id} data={item} />
              </motion.div>
            ))}
      </div>
    </div>
  );
}
