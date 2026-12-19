import { PaymentMethodDetails } from "@/components/wallet/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { t } from "i18next";
export default function PaymentMethodDetailsCard({
  details,
  method,
}: {
  details: PaymentMethodDetails;
  method: string;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <span className="cursor-pointer text-brand-500 underline font-semibold">
          {method}
          🔎
        </span>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="flex justify-start items-start">
          <DialogTitle className="text-xl">
            {t("recharge.paymentMethodinfo")}
          </DialogTitle>
        </DialogHeader>
        <div className="w-full space-y-3">
          <div>
            <span className="text-gray-800 font-medium text-lg">
              {" "}
              {t("recharge.paymethod")}
            </span>
            <Input
              className="bg-muted rounded-lg p-2 mt-2 h-10 text-lg"
              value={method}
              readOnly
            />
          </div>
          <div>
            <span className="text-gray-800 font-medium text-lg ">
              {t("recharge.accountHolder")}
            </span>
            <Input
              className="bg-muted rounded-lg p-2 mt-2 h-10 text-lg"
              value={details.account_holder_name}
              readOnly
            />
          </div>
          <div>
            <span className="text-gray-800 font-medium text-lg ">
              {t("recharge.accountNumber")}
            </span>
            <Input
              className="bg-muted rounded-lg p-2 mt-2 h-10 text-lg"
              value={details.account_number}
              readOnly
            />
          </div>
          <div>
            <span className="text-gray-800 font-medium text-lg ">iban</span>
            <Input
              className="bg-muted rounded-lg p-2 mt-2 h-10 text-lg"
              value={details.iban}
              readOnly
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
