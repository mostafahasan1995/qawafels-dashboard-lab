import { useEffect, useState } from "react";
import { useIsFetching } from "@tanstack/react-query";
import Spinner from "@/components/common/Spinner";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

export default function GlobalLoadingIndicator({
  className,
}: {
  className?: string;
}) {
  const isFetching = useIsFetching();
  const [visible, setVisible] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (isFetching > 0) {
      setVisible(true);
      return;
    }

    const t = window.setTimeout(() => setVisible(false), 250);
    return () => window.clearTimeout(t);
  }, [isFetching]);

  return (
    <div
      className={cn(
        "pointer-events-none fixed top-4 left-1/2 -translate-x-1/2 z-99999 transition-all duration-200",
        visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2",
        className
      )}
      aria-hidden={!visible}
    >
      <div className="flex items-center gap-2 rounded-full border bg-white/90 px-3 py-2 shadow-theme-sm backdrop-blur-sm">
        <Spinner size="sm" />
        <span className="text-xs font-medium text-gray-700">
          {t("actions.loading")}
        </span>
      </div>
    </div>
  );
}
