export interface Notification {
  id: string;
  title: string;
  body: string;
  read_at: string | null;
  created_at?: string;
  data: {
    source_type: string;
    source_id: string;
    group_auction_id?: string;
    animal_type: "camel" | "horse";
  };
}

export interface NotificationsResponse {
  success: boolean;
  message: string;
  data: {
    data: Notification[];
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
  };
}

export interface MarkAsReadRequest {
  notification_ids: string[];
}

export interface DeleteNotificationsRequest {
  notification_ids: string[];
}
