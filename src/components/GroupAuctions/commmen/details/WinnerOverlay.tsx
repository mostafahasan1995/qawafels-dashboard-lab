import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Trophy, XCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

interface WinnerOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  winnerName?: string | null;
  winnerPaddle?: string | number | null;
  finalPrice?: number;
  reason?: string;
}

const getReasonLabel = (reason?: string, t?: (key: string) => string): string => {
  if (!t) {
    // Fallback if translation not available
    if (!reason) return "Auction closed";
    const lower = reason.toLowerCase();
    if (lower.includes("admin_sold_immediate"))
      return "Closed as sold (admin)";
    if (lower.includes("time")) return "Time expired";
    if (lower.includes("withdraw")) return "Withdrawn";
    if (lower.includes("market")) return "Entered market";
    if (lower.includes("price") || lower.includes("reserve")) return "Reserve reached";
    if (lower.includes("skip") || lower.includes("skipped")) return "Skipped";
    return "Auction closed";
  }
  
  if (!reason) return t("WINNER_OVERLAY.reason_time");
  const lower = reason.toLowerCase();
  if (lower.includes("admin_sold_immediate"))
    return t("WINNER_OVERLAY.reason_admin_sold_immediate");
  if (lower.includes("time")) return t("WINNER_OVERLAY.reason_time");
  if (lower.includes("withdraw")) return t("WINNER_OVERLAY.reason_withdraw");
  if (lower.includes("market")) return t("WINNER_OVERLAY.reason_market");
  if (lower.includes("price") || lower.includes("reserve")) return t("WINNER_OVERLAY.reason_reached_price");
  if (lower.includes("skip") || lower.includes("skipped")) return t("WINNER_OVERLAY.reason_skipped");
  return t("WINNER_OVERLAY.reason_time");
};

export default function WinnerOverlay({
  isOpen,
  onClose,
  winnerName,
  winnerPaddle,
  finalPrice,
  reason,
}: WinnerOverlayProps) {
  const { t } = useTranslation();
  
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000); // 5 seconds

      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  const winnerLabel =
    winnerName == null ? "" : String(winnerName).trim();
  const hasWinner =
    winnerLabel.length > 0 && winnerLabel !== "null";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-gradient-to-br from-dawn-pink to-gin border-2 border-success-200">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center flex items-center justify-center gap-2">
            {hasWinner ? (
              <>
                <Trophy className="size-8 text-brand-500" />
                <span className="text-success-700">{t("WINNER_OVERLAY.title")}</span>
              </>
            ) : (
              <>
                <XCircle className="size-8 text-gray-600" />
                <span className="text-gray-700">{t("WINNER_OVERLAY.no_winner")}</span>
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {hasWinner ? (
            <div className="text-center space-y-3">
              <div>
                <p className="text-lg font-semibold text-gray-800">
                  {winnerLabel}
                </p>
              </div>
              {winnerPaddle && (
                <div>
                  <Badge className="bg-brand-500 text-white text-sm px-4 py-2 text-base font-semibold">
                    {t("YEARLY_AUCTION_LIVE.paddle_number")}: {winnerPaddle}
                    {hasWinner && ` - ${winnerLabel}`}
                  </Badge>
                </div>
              )}
            </div>
          ) : (
            <p className="text-center text-gray-600">{t("WINNER_OVERLAY.no_winner")}</p>
          )}

          {finalPrice !== undefined && finalPrice !== null && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground">{t("YEARLY_AUCTION_LIVE.last_price_label")}</p>
              <p className="text-3xl font-bold text-success-700">
                {finalPrice.toLocaleString()} {t("YEARLY_AUCTION_LIVE.currency")}
              </p>
            </div>
          )}

          {reason && (
            <div className="text-center">
              <Badge variant="secondary" className="text-xs">
                {getReasonLabel(reason, t)}
              </Badge>
            </div>
          )}

          <p className="text-xs text-center text-muted-foreground mt-4">
            {t("WINNER_OVERLAY.auto_close_in", { seconds: 5 })}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

