import { useState, useEffect } from "react";
import { Bell, Check, Trash2, RefreshCw, Eye } from "lucide-react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import {
  getNotifications,
  markNotificationsAsRead,
  deleteNotifications,
} from "@/lib/notifications";
import type { Notification } from "@/lib/notifications";
import { t } from "i18next";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    loadNotifications();
  }, []);

  const getNotificationPath = (not: Notification) => {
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
  const loadNotifications = async () => {
    try {
      setLoading(true);
      console.log("[NotificationsPage] Loading all notifications...");
      const response = await getNotifications(100);
      if (response.success && response.data?.data) {
        setNotifications(response.data.data);
        console.log(
          "[NotificationsPage] Loaded",
          response.data.data.length,
          "notifications",
        );
      }
    } catch (err) {
      console.error("[NotificationsPage] Failed to load:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationIds: string[]) => {
    try {
      console.log("[NotificationsPage] Marking as read:", notificationIds);
      await markNotificationsAsRead(notificationIds);
      setNotifications((prev) =>
        prev.map((n) =>
          notificationIds.includes(n.id)
            ? { ...n, read_at: new Date().toISOString() }
            : n,
        ),
      );
      setSelectedIds([]);
    } catch (err) {
      console.error("[NotificationsPage] Failed to mark as read:", err);
    }
  };

  const handleDelete = async (notificationIds: string[]) => {
    try {
      console.log("[NotificationsPage] Deleting:", notificationIds);
      await deleteNotifications(notificationIds);
      setNotifications((prev) =>
        prev.filter((n) => !notificationIds.includes(n.id)),
      );
      setSelectedIds([]);
    } catch (err) {
      console.error("[NotificationsPage] Failed to delete:", err);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === notifications.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(notifications.map((n) => n.id));
    }
  };

  const handleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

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

  const unreadCount = notifications.filter((n) => n.read_at === null).length;
  console.log(notifications);
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.notifications")}`}</title>
      <PageBreadcrumb pageTitle={t("notifications.pageTitle")} />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 lg:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-azure/10 dark:bg-azure/20">
              <Bell className="h-6 w-6 text-brand-500 dark:text-apache" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {t("notifications.pageTitle")}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {unreadCount > 0
                  ? t("notifications.unreadCount", { count: unreadCount })
                  : t("notifications.noNewNotifications")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadNotifications}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              {t("notifications.refresh")}
            </button>

            {selectedIds.length > 0 && (
              <>
                <button
                  onClick={() => handleMarkAsRead(selectedIds)}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
                >
                  <Check className="h-4 w-4" />
                  {t("notifications.selectAll", {
                    count: notifications.length,
                  })}
                </button>
                <button
                  onClick={() => handleDelete(selectedIds)}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                  {t("notifications.delete", { count: selectedIds.length })}
                </button>
              </>
            )}

            {unreadCount > 0 && selectedIds.length === 0 && (
              <button
                onClick={() =>
                  handleMarkAsRead(
                    notifications
                      .filter((n) => n.read_at === null)
                      .map((n) => n.id),
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg border border-azure/40 bg-azure/10 px-4 py-2 text-sm font-medium text-azure-deep hover:bg-azure/15 dark:border-azure dark:bg-azure/20 dark:text-apache"
              >
                <Check className="h-4 w-4" />
                {t("notifications.markAllAsRead")}
              </button>
            )}
          </div>
        </div>

        {/* Select All */}
        {notifications.length > 0 && (
          <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
            <input
              type="checkbox"
              checked={
                selectedIds.length === notifications.length &&
                notifications.length > 0
              }
              onChange={handleSelectAll}
              className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-apache/50"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t("notifications.selectAll", { count: notifications.length })}
            </span>
          </div>
        )}

        {/* Notifications List */}
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {loading ? (
            <div className="py-12 text-center text-gray-500">
              <RefreshCw className="h-8 w-8 mx-auto mb-3 animate-spin" />
              {t("actions.loading")}...
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              <Bell className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-lg font-medium">
                {t("notifications.noNewNotifications")}
              </p>
              <p className="text-sm mt-1">
                {" "}
                {t("notifications.newNotificationsWillAppear")}
              </p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex items-start gap-4 py-4 px-2 rounded-lg transition-colors ${
                  notification.read_at === null
                    ? "bg-azure/5 dark:bg-azure/10"
                    : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(notification.id)}
                  onChange={() => handleSelect(notification.id)}
                  className="mt-1 h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-apache/50"
                />

                <span className="text-2xl shrink-0">
                  {getNotificationIcon(notification.title)}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className={`text-sm ${
                        notification.read_at === null
                          ? "font-semibold text-gray-900 dark:text-white"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {notification.title}
                    </h3>
                    {notification.read_at === null && (
                      <span className="shrink-0 w-2 h-2 mt-1.5 bg-brand-500 rounded-full" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {notification.body}
                  </p>
                  {notification.created_at && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {t("notifications.sentOn", {
                        date: notification.created_at,
                      })}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {notification.read_at === null && (
                    <button
                      onClick={() => handleMarkAsRead([notification.id])}
                      className="p-2 text-gray-400 hover:text-brand-500 hover:bg-azure/10 rounded-lg dark:hover:bg-azure/20"
                      title={t("notifications.markAsReadTitle")}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  )}
                  {notification.data.source_type && (
                    <a href={getNotificationPath(notification)}>
                      <button
                        className="p-2 text-gray-400 hover:text-tia-maria hover:bg-azure/10 rounded-lg dark:hover:bg-tia-maria/20"
                        title={t("actions.details")}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </a>
                  )}
                  <button
                    onClick={() => handleDelete([notification.id])}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg dark:hover:bg-red-900/20"
                    title={t("notifications.deleteTitle")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
