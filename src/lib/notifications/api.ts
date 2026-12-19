import { request } from "@/CubeFetcher";
import type {
  NotificationsResponse,
  MarkAsReadRequest,
  DeleteNotificationsRequest,
} from "./types";

export const getNotifications = async (perPage: number = 100) => {
  return request<NotificationsResponse["data"]>(
    `/admin/notifications?per_page=${perPage}`
  );
};

export const markNotificationsAsRead = async (notificationIds: string[]) => {
  const body: MarkAsReadRequest = {
    notification_ids: notificationIds,
  };
  return request("/admin/notifications/mark-as-read", {
    method: "PATCH",
    body,
  });
};

export const deleteNotifications = async (notificationIds: string[]) => {
  const body: DeleteNotificationsRequest = {
    notification_ids: notificationIds,
  };
  return request("/admin/notifications", {
    method: "DELETE",
    body,
  });
};
