import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CreateNotification from "./CreateNotification";
import { t } from "i18next";
import { useState, useEffect } from "react";

interface NotificationsCardProps {
  groupAuctionId?: string;
  onSendAnnouncement?: (payload: {
    groupAuctionId: string;
    message: string;
    level?: string;
    title?: string;
  }) => void;
}

export default function NotificationsCard({
  groupAuctionId,
  onSendAnnouncement,
}: NotificationsCardProps) {
  const [nots, setNots] = useState<string[]>([]);

  // Listen for incoming announcements via socket
  useEffect(() => {
    const handleAnnouncement = (payload: {
      message?: string | null;
      level?: string;
      title?: string;
      clear?: boolean;
    }) => {
      // Handle clear announcements
      if (payload.clear === true || payload.message === null) {
        setNots([]);
        return;
      }

      // Add new announcement if message exists
      if (payload.message) {
        setNots((prev) => [payload.message!, ...prev]);
      }
      // Toast is already shown by parent component's onAnnouncement callback
    };
    // Store handler for parent to call when socket receives announcement
    (window as any).__handleAnnouncement = handleAnnouncement;
    return () => {
      delete (window as any).__handleAnnouncement;
    };
  }, []);

  const addNotification = (text: string) => {
    setNots((prev) => [text, ...prev]); // 👈 add to TOP
  };

  return (
    <Card className="bg-brand-500/5  min-h-full">
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-brand-500">{t("noti.title")}</CardTitle>
      </CardHeader>
      <CardContent className=" space-y-2">
        {nots.map((item, idx) => (
          <div className="rounded-full w-full bg-white p-1" key={idx}>
            <span className="py-2 px-3 text-sm">{item}</span>
          </div>
        ))}

        <CreateNotification
          onAdd={addNotification}
          groupAuctionId={groupAuctionId}
          onSendAnnouncement={onSendAnnouncement}
        />
      </CardContent>
    </Card>
  );
}
