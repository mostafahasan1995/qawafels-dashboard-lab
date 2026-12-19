import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { Bell, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../context/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";
import {
  getNotifications,
  markNotificationsAsRead,
} from "../lib/notifications";
import type { Notification } from "../lib/notifications";

export default function NotificationDropdown() {
  const { t } = useTranslation();
  const auth = useContext(AuthContext);
  const isAuthenticated = auth?.isAuthenticated;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter((n) => n.read_at === null).length;

  useEffect(() => {
    if (isAuthenticated && isOpen) {
      loadNotifications();
    }
    if (!isAuthenticated) {
      setNotifications([]);
    }
  }, [isAuthenticated, isOpen]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      console.log("[Notifications] Loading notifications...");
      const response = await getNotifications(10);
      if (response.success && response.data?.data) {
        setNotifications(response.data.data);
        console.log(
          "[Notifications] Loaded",
          response.data.data.length,
          "notifications",
        );
      }
    } catch (err) {
      console.error("[Notifications] Failed to load:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationIds: string[]) => {
    try {
      console.log("[Notifications] Marking as read:", notificationIds);
      await markNotificationsAsRead(notificationIds);
      setNotifications((prev) =>
        prev.map((n) =>
          notificationIds.includes(n.id)
            ? { ...n, read_at: new Date().toISOString() }
            : n,
        ),
      );
    } catch (err) {
      console.error("[Notifications] Failed to mark as read:", err);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (notification.read_at === null) {
      handleMarkAsRead([notification.id]);
    }
  };

  const getNotificationIcon = (title: string) => {
    const lowerTitle = title.toLowerCase();
    if (
      lowerTitle.includes("accepted") ||
      lowerTitle.includes("approved") ||
      lowerTitle.includes("قبول")
    ) {
      return "✅";
    } else if (
      lowerTitle.includes("rejected") ||
      lowerTitle.includes("error") ||
      lowerTitle.includes("رفض")
    ) {
      return "❌";
    } else if (
      lowerTitle.includes("warning") ||
      lowerTitle.includes("soon") ||
      lowerTitle.includes("تنبيه")
    ) {
      return "⚠️";
    } else {
      return "🔔";
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex items-center justify-center rounded-md p-2 text-gray-600 dark:text-gray-300 hover:text-success-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[10px] leading-[18px] text-center px-1">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-80 max-w-[90vw]" align="end">
        <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {t("notifications.title", "الإشعارات")}
          </h3>
        </div>

        {loading ? (
          <div className="px-3 py-4 text-sm text-gray-500 text-center">
            {t("notifications.loading", "جاري التحميل...")}
          </div>
        ) : notifications.length === 0 ? (
          <div className="px-3 py-4 text-sm text-gray-500 text-center">
            {t("notifications.empty", "لا توجد إشعارات")}
          </div>
        ) : (
          <>
            <div className="max-h-80 overflow-y-auto">
              {notifications.slice(0, 5).map((notification) => (
                <DropdownMenuItem
                  key={notification.id}
                  className="flex items-start gap-3 py-3 px-3 cursor-pointer"
                  onSelect={() => handleNotificationClick(notification)}
                >
                  <span className="text-lg shrink-0 mt-0.5">
                    {getNotificationIcon(notification.title)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={`text-sm ${
                          notification.read_at === null
                            ? "text-gray-900 dark:text-white font-semibold"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {notification.title}
                      </div>
                      {notification.read_at === null && (
                        <div className="w-2 h-2 bg-brand-500 rounded-full shrink-0 mt-1.5" />
                      )}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                      {notification.body}
                    </div>
                  </div>
                </DropdownMenuItem>
              ))}
            </div>

            <DropdownMenuSeparator />

            <div className="px-3 py-2 flex items-center justify-between">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {unreadCount > 0 &&
                  `${unreadCount} ${t("notifications.unread", "غير مقروءة")}`}
              </span>
              <div className="flex items-center gap-3">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="text-xs text-brand-500 hover:text-brand-600 dark:text-apache flex items-center gap-1"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleMarkAsRead(
                        notifications
                          .filter((n) => n.read_at === null)
                          .map((n) => n.id),
                      );
                    }}
                  >
                    <Check size={12} />
                    {t("notifications.markAllRead", "قراءة الكل")}
                  </button>
                )}

                <Link
                  to="/notifications"
                  className="text-xs text-brand-500 hover:text-success-700 dark:text-success-400"
                  onClick={() => setIsOpen(false)}
                >
                  {t("notifications.viewAll", "عرض الكل")}
                </Link>
              </div>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
