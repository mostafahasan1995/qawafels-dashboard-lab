import { useState, useEffect, useContext, useCallback, useRef } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Check } from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import { getNotifications, markNotificationsAsRead } from "@/lib/notifications";
import type { Notification } from "@/lib/notifications";
import { t } from "i18next";

export default function NotificationDropdown() {
  const lan = localStorage.getItem("language");
  const auth = useContext(AuthContext);
  const isAuthenticated = auth?.isAuthenticated;

  const lastFetchedAtRef = useRef<number>(0);
  const inFlightRef = useRef(false);
  const refreshDebounceRef = useRef<number | null>(null);
  const STALE_MS = 30_000;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      if (inFlightRef.current) return;
      setLoading(true);
      inFlightRef.current = true;
      console.log("[Notifications] Loading notifications...");
      const response = await getNotifications(10);
      if (response.success && response.data?.data) {
        setNotifications(response.data.data);
        lastFetchedAtRef.current = Date.now();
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
      inFlightRef.current = false;
    }
  }, []);

  const ensureFreshNotifications = useCallback(
    (reason: string) => {
      if (!isAuthenticated) return;

      const isStale = Date.now() - lastFetchedAtRef.current > STALE_MS;
      if (!isStale) return;

      console.log("[Notifications] Refreshing notifications (stale):", reason);
      void loadNotifications();
    },
    [isAuthenticated, loadNotifications],
  );

  const unreadCount = notifications.filter((n) => n.read_at === null).length;

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      lastFetchedAtRef.current = 0;
      return;
    }

    ensureFreshNotifications("auth");
  }, [isAuthenticated, ensureFreshNotifications]);

  useEffect(() => {
    if (isAuthenticated && isOpen) {
      ensureFreshNotifications("open");
    }
  }, [isAuthenticated, isOpen, ensureFreshNotifications]);

  // Listen for new notifications from Firebase push messages
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleNewNotification = (event: CustomEvent) => {
      console.log(
        "[Notifications] New notification received via event:",
        event.detail,
      );

      // Debounce refresh to avoid spamming requests if multiple messages arrive.
      if (refreshDebounceRef.current) {
        window.clearTimeout(refreshDebounceRef.current);
      }
      refreshDebounceRef.current = window.setTimeout(() => {
        refreshDebounceRef.current = null;
        // If dropdown is open, refresh sooner; otherwise, only refresh when stale.
        if (isOpen) {
          console.log("[Notifications] Refreshing notifications (open): event");
          void loadNotifications();
        } else {
          ensureFreshNotifications("event");
        }
      }, 600);
    };

    window.addEventListener(
      "new-notification",
      handleNewNotification as EventListener,
    );

    return () => {
      if (refreshDebounceRef.current) {
        window.clearTimeout(refreshDebounceRef.current);
        refreshDebounceRef.current = null;
      }
      window.removeEventListener(
        "new-notification",
        handleNewNotification as EventListener,
      );
    };
  }, [ensureFreshNotifications, isAuthenticated, isOpen, loadNotifications]);

  const handleMarkAsRead = async (notificationIds: string[]) => {
    try {
      console.log("[Notifications] Marking as read:", notificationIds);
      await markNotificationsAsRead(notificationIds);
      setNotifications((prev) => {
        const updated = prev.map((n) =>
          notificationIds.includes(n.id)
            ? { ...n, read_at: new Date().toISOString() }
            : n,
        );
        const newUnreadCount = updated.filter((n) => n.read_at === null).length;
        console.log("[Notifications] Updated unread count:", newUnreadCount);
        return updated;
      });
    } catch (err) {
      console.error("[Notifications] Failed to mark as read:", err);
    }
  };
  const navigate = useNavigate();
  const getNotificationPath = (not: Notification) => {
    if (!not.data.source_type) return "/";
    const type: string = not.data.source_type.split("\\").pop() ?? "";
    switch (type) {
      case "SingleAuction":
        return `/group-auctions/single-auctions/${not.data.source_id}`;
      case "Offer":
        return `/${not.data.animal_type}/livestream/${not.data.source_id}`;
      case "Auction":
        return `/${not.data.animal_type}/auctions/${not.data.source_id}`;
      case "WalletTopUpRequest":
        return `/wallet/recharge/${not.data.source_id}`;
      case "FinancialTransaction":
        return "/payments";
      default:
        return "/";
    }
  };
  const handleNotificationClick = (notification: Notification) => {
    if (notification.read_at === null) {
      handleMarkAsRead([notification.id]);
    }
    if (notification.data.source_type)
      navigate(getNotificationPath(notification));
  };
  console.log(notifications);
  const getNotificationIcon = (title: string) => {
    const lowerTitle = title.toLowerCase();
    if (
      lowerTitle.includes("قبول") ||
      lowerTitle.includes("accepted") ||
      lowerTitle.includes("approved")
    ) {
      return "✅";
    } else if (
      lowerTitle.includes("رفض") ||
      lowerTitle.includes("rejected") ||
      lowerTitle.includes("error")
    ) {
      return "❌";
    } else if (
      lowerTitle.includes("تنبيه") ||
      lowerTitle.includes("warning") ||
      lowerTitle.includes("soon")
    ) {
      return "⚠️";
    } else if (
      lowerTitle.includes("إضافة") ||
      lowerTitle.includes("جديد") ||
      lowerTitle.includes("new")
    ) {
      return "🆕";
    } else {
      return "🔔";
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <DropdownMenu
      dir={lan == "ar" ? "rtl" : "ltr"}
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      {/* 🔔 Trigger */}
      <DropdownMenuTrigger asChild>
        <button className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white">
          {/* Notification dot */}
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 z-10 min-w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[10px] leading-[18px] text-center px-1">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}

          {/* Bell icon */}
          <Bell className="size-5" />
        </button>
      </DropdownMenuTrigger>

      {/* 📥 Content */}
      <DropdownMenuContent
        sideOffset={10}
        className="w-[360px] rounded-2xl p-3"
      >
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <h5 className="text-lg font-semibold">
            {t("notifications.pageTitle")}
          </h5>
          {unreadCount > 0 && (
            <span className="text-xs text-gray-500">
              {t("notifications.unread", { count: unreadCount })}
            </span>
          )}
        </div>

        <DropdownMenuSeparator />

        {/* Notifications */}
        <div className="max-h-[360px] overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="px-3 py-8 text-sm text-gray-500 text-center">
              {t("actions.loading")}
            </div>
          ) : notifications.length === 0 ? (
            <div className="px-3 py-8 text-sm text-gray-500 text-center">
              {t("notifications.noNotifications")}
            </div>
          ) : (
            notifications.slice(0, 5).map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className="flex items-start gap-3 rounded-lg px-3 py-3 text-right focus:bg-gray-100 dark:focus:bg-white/5 cursor-pointer"
                onSelect={() => handleNotificationClick(notification)}
              >
                {/* Icon */}
                <span className="text-xl shrink-0 mt-0.5">
                  {getNotificationIcon(notification.title)}
                </span>

                {/* Text */}
                <span className="block flex-1 min-w-0">
                  <span className="flex items-start justify-between gap-2">
                    <span
                      className={`block text-sm ${
                        notification.read_at === null
                          ? "font-semibold text-gray-900 dark:text-white"
                          : "text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      {notification.title}
                    </span>
                    {notification.read_at === null && (
                      <span className="w-2 h-2 bg-brand-500 rounded-full shrink-0 mt-1.5" />
                    )}
                  </span>
                  <span className="block text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                    {notification.body}
                  </span>
                  {notification.created_at && (
                    <span className="block text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                      {notification.created_at}
                    </span>
                  )}
                </span>
              </DropdownMenuItem>
            ))
          )}
        </div>

        <DropdownMenuSeparator />

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 pt-2">
          {unreadCount > 0 && (
            <button
              type="button"
              className="flex items-center gap-1 text-xs text-brand-500 hover:text-brand-600 dark:text-apache"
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
              {t("notifications.markAllAsRead")}
            </button>
          )}
          <Link
            to="/notifications"
            className="flex-1 block rounded-lg border border-gray-300 px-4 py-2 text-center text-sm font-medium hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
            onClick={() => setIsOpen(false)}
          >
            {t("actions.showAll")}
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
