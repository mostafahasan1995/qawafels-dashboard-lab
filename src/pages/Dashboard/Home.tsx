import { useRef, useState, useEffect, useContext } from "react";
import { Label } from "../../components/ui/label";
import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { Partner } from "@/components/partners/types";
import Loading from "@/components/common/Loading";
import PartnerCard from "@/components/partners/PartnerCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import CreatePartner from "@/components/partners/CreatePartner";
import { useTranslation } from "react-i18next";
import { AuthContext } from "@/context/AuthContext";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  LayoutGrid,
  ClipboardList,
  Video,
  Trophy,
  ReceiptText,
  Settings,
  Users,
  Wallet,
  CreditCard,
  Undo2,
  ChartLine,
  ChartColumnBig,
  Landmark,
  Truck,
  Hospital,
  Package,
  Earth,
  Flag,
  Footprints,
  Bell,
  Mail,
  User,
  ArrowUpRight,
} from "lucide-react";

export default function Home() {
  const lan = localStorage.getItem("language");
  const auth = useContext(AuthContext);
  const user = auth?.user;
  const { data, isLoading } = useQuery({
    queryKey: ["partners"],
    queryFn: () => request<Partner[]>("/admin/partners"),
  });

  const carouselRef = useRef<HTMLDivElement>(null);
  const [overflowing, setOverflowing] = useState(false);
  const { t } = useTranslation();

  const canView = (permission?: string): boolean => {
    if (!permission) return true;
    if (user?.role === "admin") return true;
    return user?.permissions?.some((p: any) => p.key === permission) ?? false;
  };

  const quickAccessGroups = [
    {
      key: "dashboard",
      title: lan === "ar" ? "الرئيسية" : "Dashboard",
      items: [
        {
          title: lan === "ar" ? "لوحة التحكم" : "Home",
          description:
            lan === "ar"
              ? "نظرة عامة سريعة + وصول مباشر للأقسام"
              : "Overview + quick access to the platform",
          path: "/",
          icon: LayoutGrid,
          permission: "dashboard",
        },
      ],
    },
    {
      key: "camel",
      title: lan === "ar" ? "منصة الإبل" : "Camel Platform",
      items: [
        {
          title: lan === "ar" ? "المزادات" : "Auctions",
          description:
            lan === "ar"
              ? "إدارة مزادات الإبل ومتابعتها"
              : "Manage and monitor camel auctions",
          path: "/camel/auctions",
          icon: ClipboardList,
          permission: "auctions.list",
        },
        {
          title: lan === "ar" ? "العروض" : "Live Offers",
          description:
            lan === "ar"
              ? "مراقبة البث المباشر والعروض"
              : "Livestream offers and monitoring",
          path: "/camel/livestream",
          icon: Video,
          permission: "live.offers",
        },
        {
          title: lan === "ar" ? "مزادات جماعية" : "Group Auctions",
          description:
            lan === "ar"
              ? "المزادات الجماعية وإعداداتها"
              : "Group auctions management",
          path: "/camel/group-auctions",
          icon: Trophy,
          permission: "auctions.list",
        },
        {
          title: lan === "ar" ? "المبيعات/المشتريات" : "Transactions",
          description:
            lan === "ar" ? "عمليات البيع والشراء" : "Sales & purchases",
          path: "/camel/purchases",
          icon: ReceiptText,
          permission: "sales",
        },
        {
          title: lan === "ar" ? "إعدادات المنصة" : "Settings",
          description:
            lan === "ar" ? "إعدادات منصة الإبل" : "Camel platform settings",
          path: "/camel/settings",
          icon: Settings,
          permission: "settings",
        },
      ],
    },
    {
      key: "customers",
      title: lan === "ar" ? "العملاء" : "Customers",
      items: [
        {
          title: lan === "ar" ? "إدارة العملاء" : "Customers",
          description:
            lan === "ar"
              ? "ملفات العملاء ومتابعة نشاطهم"
              : "Customers profiles and activity",
          path: "/customers",
          icon: Users,
        },
      ],
    },
    {
      key: "wallet",
      title: lan === "ar" ? "المحفظة" : "Wallet",
      items: [
        {
          title: lan === "ar" ? "المحفظة" : "Wallet",
          description:
            lan === "ar" ? "إدارة بيانات المحفظة" : "Wallet overview",
          path: "/wallet",
          icon: Wallet,
          permission: "wallet",
        },
        {
          title: lan === "ar" ? "طلبات الشحن" : "Recharge Requests",
          description:
            lan === "ar" ? "مراجعة طلبات شحن المحفظة" : "Review wallet top-ups",
          path: "/wallet/recharge",
          icon: CreditCard,
          permission: "wallet.recharge.requests",
        },
        {
          title: lan === "ar" ? "طلبات الاسترجاع" : "Refund Requests",
          description:
            lan === "ar" ? "مراجعة طلبات الاسترجاع" : "Review refunds",
          path: "/wallet/refunds",
          icon: Undo2,
          permission: "wallet.refund.requests",
        },
      ],
    },
    {
      key: "finance",
      title: lan === "ar" ? "المالية" : "Finance",
      items: [
        {
          title: lan === "ar" ? "تقارير المبيعات" : "Sales Statements",
          description:
            lan === "ar" ? "تحليل وتقارير المبيعات" : "Sales reports",
          path: "/sales/statements",
          icon: ChartLine,
          permission: "finance.sales.report",
        },
        {
          title: lan === "ar" ? "تقارير المشتريات" : "Purchases Statements",
          description:
            lan === "ar" ? "تحليل وتقارير المشتريات" : "Purchases reports",
          path: "/purchases/statements",
          icon: ChartColumnBig,
          permission: "finance.sales.report",
        },
        {
          title: lan === "ar" ? "المدفوعات" : "Payments",
          description:
            lan === "ar"
              ? "إدارة المستحقات والمدفوعات"
              : "Manage receivables & payments",
          path: "/payments",
          icon: CreditCard,
          permission: "finance.payments",
        },
        {
          title: lan === "ar" ? "البنوك" : "Banks",
          description: lan === "ar" ? "إدارة حسابات البنوك" : "Manage banks",
          path: "/banks",
          icon: Landmark,
          permission: "finance.banks",
        },
      ],
    },
    {
      key: "services",
      title: lan === "ar" ? "الخدمات" : "Services",
      items: [
        {
          title: lan === "ar" ? "النقل" : "Transport",
          description:
            lan === "ar" ? "إدارة خدمات النقل" : "Transport services",
          path: "/transportations",
          icon: Truck,
          permission: "transport.services",
        },
        {
          title: lan === "ar" ? "البيطري" : "Veterinary",
          description:
            lan === "ar" ? "الخدمات البيطرية" : "Veterinary services",
          path: "/veterinary",
          icon: Hospital,
          permission: "vet.services",
        },
        {
          title: lan === "ar" ? "المنتجات" : "Products",
          description: lan === "ar" ? "إدارة المنتجات" : "Manage products",
          path: "/products",
          icon: Package,
          permission: "products",
        },
      ],
    },
    {
      key: "web",
      title: lan === "ar" ? "محتوى الموقع" : "Website Content",
      items: [
        {
          title: lan === "ar" ? "الدول" : "Countries",
          description: lan === "ar" ? "إدارة قائمة الدول" : "Manage countries",
          path: "/countries",
          icon: Earth,
          permission: "countries",
        },
        {
          title: lan === "ar" ? "البنرات" : "Banners",
          description:
            lan === "ar"
              ? "إدارة البنرات حسب أقسام الموقع"
              : "Manage banners by site section",
          path: "/banners",
          icon: Flag,
          permission: "banner",
        },
        {
          title: lan === "ar" ? "القوائم" : "Lists",
          description: lan === "ar" ? "إدارة القوائم" : "Manage lists",
          path: "/lists",
          icon: ClipboardList,
        },
        {
          title: lan === "ar" ? "الفوتر" : "Footers",
          description: lan === "ar" ? "إعدادات الفوتر" : "Footer settings",
          path: "/footers",
          icon: Footprints,
        },
        {
          title: lan === "ar" ? "الإشعارات" : "Notifications",
          description:
            lan === "ar" ? "إدارة الإشعارات" : "Manage notifications",
          path: "/notification",
          icon: Bell,
        },
      ],
    },
    {
      key: "settings",
      title: lan === "ar" ? "الإعدادات" : "Settings",
      items: [
        {
          title: lan === "ar" ? "إعدادات التطبيق" : "App Settings",
          description:
            lan === "ar" ? "إعدادات عامة للتطبيق" : "General settings",
          path: "/app/settings",
          icon: Settings,
          permission: "settings",
        },
        {
          title: lan === "ar" ? "الاستفسارات" : "Inquiries",
          description:
            lan === "ar" ? "إدارة استفسارات العملاء" : "Contact & inquiries",
          path: "/inquiries/settings",
          icon: Mail,
          permission: "settings",
        },
        {
          title: lan === "ar" ? "الموظفين" : "Employees",
          description:
            lan === "ar"
              ? "إدارة الموظفين والصلاحيات"
              : "Manage employees and permissions",
          path: "/Employees/settings",
          icon: User,
          permission: "employee.manage",
        },
      ],
    },
  ];
  // Check if the carousel content overflows its container
  useEffect(() => {
    const checkOverflow = () => {
      if (carouselRef.current) {
        setOverflowing(
          carouselRef.current.scrollWidth > carouselRef.current.clientWidth,
        );
      }
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);

    return () => window.removeEventListener("resize", checkOverflow);
  }, [data]);

  return isLoading ? (
    <Loading />
  ) : (
    <>
      <title>{`${t("titles.ataya")}${t("titles.home")}`}</title>

      <Card className="mb-6 overflow-hidden border-0 shadow-sm dark:bg-gray-900 dark:text-white transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600">
        <div className="bg-linear-to-br from-[#442518] via-[#442518]/90 to-[#442518]/70 text-white">
          <CardHeader className="px-6 py-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="text-2xl font-bold">
                  {lan === "ar" ? "لوحة إدارة قوافل" : "Qawafel Admin Dashboard"}
                </CardTitle>
                <CardDescription className="text-white/80">
                  {lan === "ar"
                    ? "نظرة عامة + وصول سريع لأهم الأقسام، حسب صلاحيات حسابك."
                    : "Overview and quick access to key modules, based on your permissions."}
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="text-sm text-white/80">
                  {lan === "ar" ? "مرحباً" : "Welcome"}
                </div>
                <div className="font-semibold" dir="ltr">
                  {user?.phone || user?.id || "-"}
                </div>
              </div>
            </div>
          </CardHeader>
        </div>
        <CardContent className="px-6 pt-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-muted-foreground">
              {lan === "ar"
                ? "سهولة الوصول: اختر القسم الذي تريد الوصول إليه بسرعة."
                : "Quick access: jump directly to the module you need."}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="bg-[#442518] text-white hover:bg-[#442518]/90"
                asChild
              >
                <NavLink to="/payments">
                  <ArrowUpRight className="h-4 w-4" />
                  {lan === "ar" ? "الانتقال للمدفوعات" : "Go to Payments"}
                </NavLink>
              </Button>
              <Button
                variant="outline"
                asChild
                className="dark:text-gray-900 dark:bg-muted-foreground/50 hover:dark:bg-muted-foreground/40"
              >
                <NavLink to="/wallet/recharge">
                  <ArrowUpRight className="h-4 w-4" />
                  {lan === "ar" ? "طلبات الشحن" : "Recharge Requests"}
                </NavLink>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {quickAccessGroups
          .map((g) => ({
            ...g,
            items: g.items.filter((it: any) => canView(it.permission)),
          }))
          .filter((g) => g.items.length > 0)
          .map((group) => (
            <Card
              key={group.key}
              className="shadow-sm dark:bg-gray-900 dark:text-white transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600"
            >
              <CardHeader className="px-6 pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold">
                    {group.title}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="px-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.items.map((item: any) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        cn(
                          "group rounded-xl border bg-white p-4 hover:shadow-sm dark:bg-muted-foreground dark:text-gray-900 transition-all hover:scale-[1.02] duration-300  dark:hover:shadow-gray-600",
                          isActive && "border-brand-200",
                        )
                      }
                    >
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-lg bg-brand-50 flex items-center justify-center">
                          {item.icon ? (
                            <item.icon className="h-5 w-5 text-brand-500 dark:text-brand-900" />
                          ) : (
                            <LayoutGrid className="h-5 w-5 text-brand-500 dark:text-brand-900" />
                          )}
                        </div>
                        <div className="flex-1 ">
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-semibold text-gray-900">
                              {item.title}
                            </div>
                            <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-gray-700" />
                          </div>
                          <div className="text-sm text-muted-foreground mt-1 dark:text-gray-900">
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </NavLink>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="px-6">
                <div className="text-xs text-muted-foreground">
                  {lan === "ar"
                    ? "العناصر المعروضة تعتمد على صلاحيات حسابك."
                    : "Visible items depend on your account permissions."}
                </div>
              </CardFooter>
            </Card>
          ))}
      </div>

      {/* Dashboard Stats */}
      {/* <div className="grid lg:grid-cols-4 grid-cols-2 gap-4 mt-5 md:gap-6 max-w-screen">
        <SectionCard
          title="SAR 532,000"
          description={t("home.sallesTotal")}
          footer={<p>خلال آخر 30 يوم</p>}
          badge={<p className="text-success-700 text-xs">+11.0%</p>}
          className="gap-1 py-4 shadow-none dark:bg-gray-900 dark:text-white transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600"
        />
        <SectionCard
          title="125"
          description={t("home.auctionsCount")}
          footer={<p>نشِط الآن 12</p>}
          badge={<p className="text-success-700 text-xs">+5.2%</p>}
          className="gap-1 py-4 shadow-none dark:bg-gray-900 dark:text-white transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600"
        />
        <SectionCard
          title="3,782"
          description={t("home.users")}
          footer={<p>+173 هذا الأسبوع</p>}
          badge={<p className="text-success-700 text-xs">+9.7%</p>}
          className="gap-1 py-4 shadow-none dark:bg-gray-900 dark:text-white transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600"
        />
        <SectionCard
          title="SAR 94,350"
          description={t("home.wallet")}
          footer={<p>{t("home.usersbalance")}</p>}
          badge={<p className="text-success-700 text-xs">سليمة</p>}
          className="gap-1 py-4 shadow-none dark:bg-gray-900 dark:text-white transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600"
        />
      </div> */}

      {/* Partners Carousel */}
      {(user?.role === "admin" ||
        user?.permissions?.some((item) => item.key === "partner")) && (
        <div className="mt-4 py-4 bg-white border rounded-xl max-w-screen dark:bg-gray-900 dark:text-white transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600">
          <div className="flex items-center justify-between pt-5 px-6">
            <Label className="text-lg font-semibold">
              {t("home.partners")}
            </Label>
            <CreatePartner />
          </div>

          <div className="max-w-full px-16">
            <Carousel
              opts={{
                align: "start",
                direction: lan === "ar" ? "rtl" : "ltr",
              }}
              orientation="horizontal"
            >
              <CarouselContent ref={carouselRef} className="flex max-w-screen ">
                {data?.data?.map((item, idx) => (
                  <CarouselItem key={idx} className="pt-1 basis-auto ">
                    <div className="p-1">
                      <PartnerCard partner={item} className="dark:bg-white" />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>

              {/* Show buttons only if content overflows */}
              {overflowing && (
                <>
                  <CarouselPrevious />
                  <CarouselNext />
                </>
              )}
            </Carousel>
          </div>
        </div>
      )}
    </>
  );
}
