export type NotificationType = "success" | "error" | "warning" | "info";

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  type: NotificationType;
  isRead?: boolean;
};

export const notificationsMock: NotificationItem[] = [
  {
    id: "1",
    title: "🎉 فوز بالمزاد",
    body: "تهانينا! لقد فزت بالمزاد على ساعة يد فاخرة. سيتواصل معك البائع قريبًا.",
    type: "success",
    isRead: false,
  },
  {
    id: "2",
    title: "خسارة المزاد",
    body: "للأسف، تمت المزايدة بسعر أعلى على السيارة الكلاسيكية. لا تقلق، مزادات جديدة ستبدأ قريبًا.",
    type: "error",
    isRead: true,
  },
  {
    id: "3",
    title: "تمت إضافة مزايدة جديدة",
    body: "تمت إضافة مزايدتك بنجاح على الشقة الفاخرة. أنت حاليًا أعلى مزايد.",
    type: "info",
    isRead: false,
  },
  {
    id: "4",
    title: "تنبيه: تمت المزايدة عليك",
    body: "قام شخص آخر بتقديم مزايدة أعلى على اللوحة الفنية التي تتابعها.",
    type: "warning",
    isRead: false,
  },
  {
    id: "5",
    title: "⏰ المزاد ينتهي قريبًا",
    body: "ينتهي مزاد مجموعة العملات النادرة خلال أقل من ساعة. سارع بتقديم مزايدتك النهائية.",
    type: "warning",
    isRead: true,
  },
  {
    id: "6",
    title: "إلغاء المزاد",
    body: "تم إلغاء مزاد المكتب الفاخر من قبل البائع.",
    type: "error",
    isRead: false,
  },
  {
    id: "7",
    title: "الدفع مطلوب",
    body: "يرجى إتمام عملية الدفع لتأكيد فوزك بالمزاد على حقيبة المصمم.",
    type: "info",
    isRead: false,
  },
];
