import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { useSidebar } from "../context/SidebarContext";
import SidebarWidget from "./SidebarWidget";
import {
  Bell,
  ChartColumnBig,
  ChartLine,
  ChevronDown,
  ClipboardList,
  CreditCard,
  Earth,
  Ellipsis,
  FileText,
  Flag,
  Footprints,
  Hospital,
  LayoutGrid,
  Package,
  Plus,
  ReceiptText,
  Settings,
  ShoppingBag,
  Trophy,
  Truck,
  Undo2,
  Video,
  Wallet,
} from "lucide-react";
type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

// const main: NavItem[] = [
//   {
//     icon: <GridIcon />,
//     name: "dashboard",
//     subItems: [{ name: "ecommerce", path: "/", pro: false }],
//   },
//   {
//     icon: <CalenderIcon />,
//     name: "calendar",
//     path: "/calendar",
//   },
//   {
//     icon: <UserCircleIcon />,
//     name: "userProfile",
//     path: "/profile",
//   },
//   {
//     name: "forms",
//     icon: <ListIcon />,
//     subItems: [{ name: "formElements", path: "/form-elements", pro: false }],
//   },
//   {
//     name: "tables",
//     icon: <TableIcon />,
//     subItems: [{ name: "basicTables", path: "/basic-tables", pro: false }],
//   },
//   {
//     name: "pages",
//     icon: <PageIcon />,
//     subItems: [
//       { name: "blankPage", path: "/blank", pro: false },
//       { name: "404Error", path: "/error-404", pro: false },
//     ],
//   },
// ];

// const others: NavItem[] = [
//   {
//     icon: <PieChartIcon />,
//     name: "charts",
//     subItems: [
//       { name: "lineChart", path: "/line-chart", pro: false },
//       { name: "barChart", path: "/bar-chart", pro: false },
//     ],
//   },
//   {
//     icon: <BoxCubeIcon />,
//     name: "UIElements",
//     subItems: [
//       { name: "alerts", path: "/alerts", pro: false },
//       { name: "avatar", path: "/avatars", pro: false },
//       { name: "badge", path: "/badge", pro: false },
//       { name: "buttons", path: "/buttons", pro: false },
//       { name: "images", path: "/images", pro: false },
//       { name: "videos", path: "/videos", pro: false },
//     ],
//   },
//   {
//     icon: <PlugInIcon />,
//     name: "auth",
//     subItems: [
//       { name: "signIn", path: "/signin", pro: false },
//       { name: "signUp", path: "/signup", pro: false },
//     ],
//   },
// ];

const camelPlatform: NavItem[] = [
  {
    icon: <Plus className="w-5 h-5" />,
    name: "اضافة اعلان / مزاد",
    path: "/camel/add",
  },
  {
    icon: <ClipboardList className="w-5 h-5" />,
    name: "قائمة المزادات",
    path: "/camel/auctions",
  },
  {
    icon: <Video className="w-5 h-5" />,
    name: "قائمة العروض المباشرة",
    path: "/camel/livestream",
  },
  {
    icon: <Trophy className="w-5 h-5" />,
    name: "المزاد السنوي",
    path: "/camel/auction/annual",
  },
  {
    icon: <ReceiptText className="w-5 h-5" />,
    name: "المشتريات",
    path: "/camel/purchases",
  },
  {
    icon: <ShoppingBag className="w-5 h-5" />,
    name: "المبيعات",
    path: "/camel/sells",
  },
  {
    icon: <Settings className="w-5 h-5" />,
    name: "الاعدادات",
    path: "/camel/settings",
  },
];
const horsePlatform: NavItem[] = [
  {
    icon: <Plus className="w-5 h-5" />,
    name: "اضافة اعلان / مزاد",
    path: "/horse/add",
  },
  {
    icon: <ClipboardList className="w-5 h-5" />,
    name: "قائمة المزادات",
    path: "/horse/auchtions",
  },
  {
    icon: <Video className="w-5 h-5" />,
    name: "قائمة العروض المباشرة",
    path: "/horse/livestream",
  },
  {
    icon: <Trophy className="w-5 h-5" />,
    name: "المزاد السنوي",
    path: "/horse/auction/annual",
  },
  {
    icon: <ReceiptText className="w-5 h-5" />,
    name: "المشتريات",
    path: "/horse/purchases",
  },
  {
    icon: <ShoppingBag className="w-5 h-5" />,
    name: "المبيعات",
    path: "/horse/sells",
  },
  {
    icon: <Settings className="w-5 h-5" />,
    name: "الاعدادات",
    path: "/horse/settings",
  },
];
const wallet: NavItem[] = [
  {
    icon: <Wallet className="w-5 h-5" />,
    name: "المحفظة",
    path: "/wallet",
  },
  {
    icon: <CreditCard className="w-5 h-5" />,
    name: "طلبات شحن المحفظة",
    path: "/wallet/deposit",
  },
  {
    icon: <Undo2 className="w-5 h-5" />,
    name: "طلبات الاسترداد",
    path: "/wallet/refunds",
  },
];

const finance: NavItem[] = [
  {
    icon: <ChartLine className="w-5 h-5" />,
    name: "كشف حساب المشتريات",
    path: "/sells/statements",
  },
  {
    icon: <ChartColumnBig className="w-5 h-5" />,
    name: "كشف حساب المبيعات",
    path: "/purchases/statements",
  },
  {
    icon: <CreditCard className="w-5 h-5" />,
    name: "المدفوعات والمستحقات",
    path: "/payments",
  },
];
const services: NavItem[] = [
  {
    icon: <ClipboardList className="w-5 h-5" />,
    name: "الاقسام",
    path: "/sections",
  },
  {
    icon: <Hospital className="w-5 h-5" />,
    name: "الخدمات البيطرية",
    path: "/veterinary",
  },
  {
    icon: <Truck className="w-5 h-5" />,
    name: "خدمات النقل",
    path: "/transportations",
  },
  {
    icon: <Package className="w-5 h-5" />,
    name: "المنتجات",
    path: "/products",
  },
];
const contents: NavItem[] = [
  {
    icon: <Earth className="w-5 h-5" />,
    name: "الدول",
    path: "/countries",
  },
  {
    icon: <Flag className="w-5 h-5" />,
    name: "البنرات",
    path: "/banners",
  },
  {
    icon: <ClipboardList className="w-5 h-5" />,
    name: "القوائم",
    path: "/lists",
  },
  {
    icon: <Footprints className="w-5 h-5" />,
    name: "الفوتر",
    path: "/footers",
  },
  {
    icon: <Bell className="w-5 h-5" />,
    name: "رسائل الاشعارات",
    path: "/notification",
  },
];
const settings: NavItem[] = [
  {
    icon: <Settings className="w-5 h-5" />,
    name: "اعدادات الأقسام ",
    path: "/app/settings",
  },
  {
    icon: <FileText className="w-5 h-5" />,
    name: "الصفحات",
    path: "/pages/settings",
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type:
      | "main"
      | "others"
      | "camelPlatform"
      | "horsePlatform"
      | "wallet"
      | "finance"
      | "services"
      | "contents"
      | "settings";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {}
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // const isActive = (path: string) => location.pathname === path;
  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  // useEffect(() => {
  //   let submenuMatched = false;
  //   [
  //     "main",
  //     "others",
  //     "camelPlatform",
  //     "horsePlatform",
  //     "wallet",
  //     "finance",
  //     "services",
  //     "contents",
  //     "settings",
  //   ].forEach((menuType) => {
  //     const items = menuType === "main" ? main : others;
  //     items.forEach((nav, index) => {
  //       if (nav.subItems) {
  //         nav.subItems.forEach((subItem) => {
  //           if (isActive(subItem.path)) {
  //             setOpenSubmenu({
  //               type: menuType as
  //                 | "main"
  //                 | "others"
  //                 | "camelPlatform"
  //                 | "horsePlatform"
  //                 | "wallet"
  //                 | "finance"
  //                 | "services"
  //                 | "contents"
  //                 | "settings",
  //               index,
  //             });
  //             submenuMatched = true;
  //           }
  //         });
  //       }
  //     });
  //   });

  //   if (!submenuMatched) {
  //     setOpenSubmenu(null);
  //   }
  // }, [location, isActive]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (
    index: number,
    menuType:
      | "main"
      | "others"
      | "camelPlatform"
      | "horsePlatform"
      | "wallet"
      | "finance"
      | "services"
      | "contents"
      | "settings"
  ) => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const renderMenuItems = (
    items: NavItem[],
    menuType:
      | "main"
      | "others"
      | "camelPlatform"
      | "horsePlatform"
      | "wallet"
      | "finance"
      | "services"
      | "contents"
      | "settings"
  ) => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`menu-item group ${
                openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
              } cursor-pointer ${
                !isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "lg:justify-start"
              }`}
            >
              <span
                className={` ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDown
                  className={`ms-auto w-5 h-5 transition-transform duration-200 ${
                    openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                      ? "rotate-180 text-brand-500"
                      : ""
                  }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                to={nav.path}
                className={`menu-item group ${
                  isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span
                  className={`  ${
                    isActive(nav.path)
                      ? "menu-item-icon-active"
                      : "menu-item-icon-inactive"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text"> {nav.name}</span>
                )}
              </Link>
            )
          )}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      to={subItem.path}
                      className={`menu-dropdown-item ${
                        isActive(subItem.path)
                          ? "menu-dropdown-item-active"
                          : "menu-dropdown-item-inactive"
                      }`}
                    >
                      {subItem.name}
                      <span className="flex items-center gap-1 ml-auto">
                        {subItem.new && (
                          <span
                            className={`ml-auto ${
                              isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                            } menu-dropdown-badge`}
                          >
                            new
                          </span>
                        )}
                        {subItem.pro && (
                          <span
                            className={`ml-auto ${
                              isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                            } menu-dropdown-badge`}
                          >
                            pro
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
  const lan = localStorage.getItem("language");

  const renderSection = (
    items: NavItem[],
    menuType:
      | "main"
      | "others"
      | "camelPlatform"
      | "horsePlatform"
      | "wallet"
      | "finance"
      | "services"
      | "contents"
      | "settings",
    title: string
  ) => {
    return (
      <div className="">
        <h2
          className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
            !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
          }`}
        >
          {isExpanded || isHovered || isMobileOpen ? (
            title
          ) : (
            <Ellipsis className="me-1.5" />
          )}
        </h2>
        {renderMenuItems(items, menuType)}
      </div>
    );
  };
  return (
    <aside
      dir={lan == "ar" ? "rtl" : "ltr"}
      className={` fixed mt-16 flex flex-col h-screen lg:mt-0 top-0 px-5 start-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 min-h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${
          isExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
       ${
         isMobileOpen
           ? "translate-x-0"
           : lan === "ar"
           ? "translate-x-full"
           : "-translate-x-full"
       }

        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link to="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <img
              className=" "
              src="/images/logo/logo.png"
              alt="Logo"
              width={150}
              height={40}
            />
          ) : (
            <></>
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <Link
              to="/"
              className={`menu-item group ${
                isActive("/") ? "menu-item-active" : "menu-item-inactive"
              }`}
            >
              <span className="">
                <LayoutGrid className="w-5 h-5" />
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">الصفحة الرئيسية</span>
              )}
            </Link>
            {renderSection(camelPlatform, "camelPlatform", "منصة الإبل")}
            {renderSection(horsePlatform, "horsePlatform", "منصة الخيل")}
            {renderSection(wallet, "wallet", "قسم المحفظة")}
            {renderSection(finance, "finance", "العمليات المالية")}
            {renderSection(services, "services", "قسم الخدمات")}
            {renderSection(contents, "contents", "محتوى الموقع")}
            {renderSection(settings, "settings", "الاعدادات و الصفحات ")}
          </div>
        </nav>
        {isExpanded || isHovered || isMobileOpen ? <SidebarWidget /> : null}
      </div>
    </aside>
  );
};

export default AppSidebar;
