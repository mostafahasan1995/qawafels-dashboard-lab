import { Card, CardContent } from "../ui/card";
import { paySetting } from "./types";
import { motion } from "framer-motion";
import EditPaymentSetting from "./EditPaymentSetting";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { ImageIcon } from "lucide-react";
import { t } from "i18next";

export default function PaymentCard({ data }: { data: paySetting }) {
  return (
    <motion.div
      key={data.id}
      whileHover={{ y: -3 }}
      transition={{ type: "spring" }}
      className="flex-1"
    >
      <Card className="rounded-3xl border shadow-sm hover:shadow-xl transition-all bg-white/70 backdrop-blur">
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border bg-muted flex items-center justify-center">
              <Avatar className="size-16 rounded-xl ring-2 ring-gray-100 shadow-lg overflow-hidden order-1">
                <AvatarImage
                  src={data.media_files.logo.url}
                  alt={data.name}
                  className="object-cover size-16"
                />
                <AvatarFallback className="bg-linear-to-br from-gin to-dawn-pink">
                  <ImageIcon className="size-6 text-brand-500" />
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="flex-1">
              <h2 className="font-semibold text-lg">{data.name}</h2>
              <p className="text-xs text-muted-foreground mt-1">
                {data.payment_methods.length} {t("paymentSettings.active")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 ">
            {data.payment_methods.map((item) => (
              <Badge
                key={item.id}
                className={`rounded-full px-3 py-1 text-xs  ${
                  item.status
                    ? "bg-brand-500/10 text-brand-600"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {item.name}
              </Badge>
            ))}
          </div>
          <EditPaymentSetting data={data} />
        </CardContent>
      </Card>
    </motion.div>
  );
}
