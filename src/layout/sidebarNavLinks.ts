import {
  Bell,
  // ChartColumnBig,
  ChartLine,
  ClipboardList,
  CreditCard,
  FileText,
  Flag,
  Footprints,
  Hospital,
  IdCard,
  Landmark,
  LayoutGrid,
  Mail,
  Megaphone,
  Package,
  ReceiptText,
  Settings,
  ToggleLeft,
  Trophy,
  Truck,
  User,
  Users,
  Video,
} from "lucide-react";

import type React from "react";

export interface NavItem {
  name: string;
  path: string;
  icon?: React.ElementType;
  permission?: string;
  children?: NavItem[];
}

export const SIDEBAR_NAV_LINKS: { group?: string; items: NavItem[] }[] = [
  {
    items: [
      {
        name: "dashboard",
        path: "/",
        icon: LayoutGrid,
        permission: "dashboard",
      },
    ],
  },
  {
    group: "camelplat",
    items: [
      {
        name: "auctions",
        path: "/camel/auctions",
        icon: ClipboardList,
        permission: "auction.camel",
      },
      {
        name: "offers",
        path: "/camel/livestream",
        icon: Video,
        permission: "offer.camel",
      },
      {
        name: "groupAuctions",
        path: "/camel/group-auctions",
        icon: Trophy,
        permission: "group_auction.camel",
      },
      {
        name: "purchesesSalles",
        path: "/camel/purchases",
        icon: ReceiptText,
        permission: "market_transaction.camel",
      },
      {
        name: "requests",
        path: "/camel/offers/requests",
        icon: FileText,
        permission: "auction_purchase_offer.camel",
      },
      {
        name: "settings",
        path: "/camel/settings",
        icon: Settings,
        permission: "platform_settings.camel",
      },
    ],
  },
  {
    group: "cust",
    items: [
      {
        icon: Users,
        name: "customers",
        path: "/customers",
        permission: "user",
      },
    ],
  },
  {
    group: "walletSec",
    items: [
      /*  {
        icon: Wallet,
        name: "wallet",
        path: "/wallet",
        permission: "wallet",
      }, */
      {
        icon: CreditCard,
        name: "recharge",
        path: "/wallet/recharge",
        permission: "wallet",
      },
      /*  {
        icon: Undo2,
        name: "refunds",
        path: "/wallet/refunds",
        permission: "wallet",
      }, */
    ],
  },
  {
    group: "finances",
    items: [
      {
        icon: ChartLine,
        name: "statements",
        path: "/finances",
        permission: "financial_transaction",
      },
      {
        icon: CreditCard,
        name: "statementsPayments",
        path: "/payments",
        permission: "payment_setting",
      },
      {
        icon: IdCard,
        path: "/payment-settings",
        name: "payments",
        permission: "payment_setting",
      },
      {
        icon: Landmark,
        name: "banks",
        path: "/banks",
        permission: "bank",
      },
    ],
  },
  {
    group: "servicesSec",
    items: [
      {
        icon: Hospital,
        name: "vet",
        path: "/veterinary",
        permission: "medical_service",
      },
      {
        icon: Truck,
        name: "transport",
        path: "/transportations",
        permission: "transport_service",
      },
      {
        icon: Package,
        name: "products",
        path: "/products",
        permission: "product",
      },
    ],
  },
  {
    group: "web",
    items: [
      {
        icon: Flag,
        name: "banners",
        path: "/banners",
        permission: "banner",
      },
      {
        icon: Megaphone,
        name: "advertisements",
        path: "/advertisements",
        permission: "advertisement",
      },
      {
        icon: Footprints,
        name: "footers",
        path: "/footers",
        permission: "footer",
      },
      {
        icon: Bell,
        name: "notifications",
        path: "/notifications",
        permission: "notification_template",
      },
      {
        icon: Bell,
        name: "notificationstemp",
        path: "/template/notification",
        permission: "notification_template",
      },
    ],
  },
  {
    group: "settingsSec",
    items: [
      {
        icon: Settings,
        name: "app",
        path: "/app/settings",
        permission: "general_setting",
      },
      {
        icon: ToggleLeft,
        name: "featureToggles",
        path: "/settings/feature-toggles",
        permission: "general_setting",
      },
      {
        icon: Mail,
        name: "inquiries",
        path: "/inquiries/settings",
        permission: "inquiry",
      },
      {
        icon: User,
        name: "employees",
        path: "/Employees/settings",
        permission: "employee",
      },
    ],
  },
];
