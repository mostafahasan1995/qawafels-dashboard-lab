import { t } from "i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Seller } from "./types";

export default function SellerCard({ seller }: { seller: Seller }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <span className="cursor-pointer text-brand-500 underline font-semibold">
          {seller.name}
        </span>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="flex justify-start items-start">
          <DialogTitle className="text-xl">{t("all.sellerInfo")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <p>
            <strong>{t("animal.name")}:</strong> {seller.name}
          </p>

          <p className="flex gap-2">
            <strong>{t("owner.name")}:</strong>
            <span dir="ltr" className="font-medium">
              {seller.phone}
            </span>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
