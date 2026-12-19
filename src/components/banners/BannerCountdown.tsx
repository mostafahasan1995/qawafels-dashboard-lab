import { format } from "date-fns";
import { AlarmClock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCountdown } from "@/hooks/useCountDown";
import { parseCountdownEndAt } from "@/lib/banners";
import { cn } from "@/lib/utils";

/** Counts down from now to a banner's `countdown_end_at`; hidden once it has passed. */
export default function BannerCountdown({
  endAt,
  className,
}: {
  endAt: string;
  className?: string;
}) {
  const { t } = useTranslation();
  const target = parseCountdownEndAt(endAt);
  // useCountdown only understands local "YYYY-MM-DD HH:mm:ss"
  const { hours, minutes, seconds } = useCountdown(
    target ? format(target, "yyyy-MM-dd HH:mm:ss") : "",
  );

  if (!target || target <= new Date()) return null;

  const days = Math.floor(hours / 24);

  return (
    <div
      className={cn(
        "flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-full text-xs shadow",
        className,
      )}
    >
      <AlarmClock className="w-4 h-4" />
      <span>{t("banners.countdown.endsIn")}</span>
      {days > 0 && (
        <span>
          {days} {t("banners.countdown.days")}
        </span>
      )}
      <span dir="ltr" className="font-mono">
        {[hours % 24, minutes, seconds]
          .map((v) => String(v).padStart(2, "0"))
          .join(":")}
      </span>
    </div>
  );
}
