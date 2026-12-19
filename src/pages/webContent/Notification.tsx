import { useMemo, useState } from "react";
import { t } from "i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Eye, CheckCircle2 } from "lucide-react";
import { notificationsMock, type NotificationItem } from "./notificationsMock";

const Notifications = () => {
  const navigate = useNavigate();
  const [nots, setNots] = useState<NotificationItem[]>(notificationsMock);

  const items = useMemo(() => {
    // unread first
    return [...nots].sort((a, b) => Number(!!a.isRead) - Number(!!b.isRead));
  }, [nots]);

  const typeLabel = (type: NotificationItem["type"]) =>
    type === "error"
      ? "خطأ"
      : type === "success"
      ? "نجاح"
      : type === "warning"
      ? "تحذير"
      : "معلومات";

  const typeClass = (type: NotificationItem["type"]) =>
    type === "error"
      ? "bg-red-100 text-red-800"
      : type === "success"
      ? "bg-success-100 text-success-800"
      : type === "info"
      ? "bg-azure/15 text-azure-deep"
      : "bg-amber-100 text-amber-800";

  const resolveTargetPath = (not: NotificationItem) => {
    // fallback navigation targets ("افتراضي/عشوائي")
    const targets = [
      "/camel/auctions",
      "/horse/auctions",
      "/camel/purchases",
      "/horse/purchases",
    ];
    const n = Number.parseInt(not.id, 10);
    const idx = Number.isFinite(n) ? n % targets.length : 0;
    return targets[idx];
  };

  const markAsRead = (id: string) => {
    setNots((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.notifications")}`}</title>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">
            {t("sideBar.notifications")}
          </h2>
          <div className="text-sm text-gray-600">
            غير مقروء: {items.filter((n) => !n.isRead).length}
          </div>
        </div>

        <div className="rounded-xl border bg-white">
          <div className="divide-y">
            {items.map((not) => {
              const unread = !not.isRead;
              return (
                <div
                  key={not.id}
                  className={`flex items-start justify-between gap-4 p-4 transition-colors ${
                    unread ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          unread ? "bg-gray-400" : "bg-transparent"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-base font-semibold ${
                              unread ? "text-gray-900" : "text-gray-700"
                            }`}
                          >
                            {not.title}
                          </span>
                          <Badge
                            className={`${typeClass(
                              not.type
                            )} px-3 py-1 rounded-full text-xs font-bold shadow-sm`}
                          >
                            {typeLabel(not.type)}
                          </Badge>
                          {!unread && (
                            <span className="text-xs text-gray-500">مقروء</span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-gray-700 line-clamp-2">
                          {not.body}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => navigate(resolveTargetPath(not))}
                      title="عرض"
                    >
                      <Eye className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-9 w-9 ${
                        unread ? "text-brand-500" : "text-gray-400"
                      }`}
                      onClick={() => markAsRead(not.id)}
                      disabled={!unread}
                      title="تحديد كمقروء"
                    >
                      <CheckCircle2 className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};
export default Notifications;
