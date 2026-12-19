import { t } from "i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Buyer } from "./types";

function formatPaddleNumber(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const s = String(value).trim();
  return s === "" ? null : s;
}

export default function BuyerCard({
  buyer,
  title,
}: {
  buyer: Buyer;
  title?: string;
}) {
  const paddleDisplay = formatPaddleNumber(buyer.paddle_number);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex flex-col items-center gap-0.5 max-w-full bg-transparent border-0 p-0 cursor-pointer text-center"
        >
          <span className="text-brand-500 underline font-semibold">
            {buyer.name}
          </span>
          {paddleDisplay != null && (
            <span
              className="text-xs text-muted-foreground font-normal"
              dir="ltr"
            >
              {t("paddle.paddleNumber")}: {paddleDisplay}
            </span>
          )}
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="flex justify-start items-start">
          <DialogTitle className="text-xl">
            {title ?? t("all.buyerInfo")}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <p>
            <strong>{t("animal.name")}:</strong> {buyer.name}
          </p>
          {paddleDisplay != null && (
            <p className="flex gap-2">
              <strong>{t("paddle.paddleNumber")}:</strong>
              <span dir="ltr" className="font-medium">
                {paddleDisplay}
              </span>
            </p>
          )}
          <p className="flex gap-2">
            <strong>{t("owner.phone")}:</strong>
            <span dir="ltr" className="font-medium">
              {buyer.phone}
            </span>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
