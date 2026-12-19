import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  // SidebarMenuSub,
  // SidebarMenuSubButton,
  // SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { AuthContext } from "@/context/AuthContext";
import {
  ChevronDown,
  // Earth,
  // Plus,
} from "lucide-react";
import { useContext, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
  // NavItem,
  SIDEBAR_NAV_LINKS,
} from "@/layout/sidebarNavLinks";
import { useDashboardLogo } from "@/hooks/useGeneralSettings";

const FALLBACK_LOGO = "/images/logo/logo.png";

const AppSideBar = () => {
  const lan = localStorage.getItem("language");
  const user = useContext(AuthContext)?.user;
  const location = useLocation();

  const canView = (permission?: string): boolean => {
    if (!permission) return true;
    if (permission === "dashboard") return true;
    if (user?.role === "admin") return true;
    return user?.permissions?.some((p) => p.key === permission) ?? false;
  };
  const { t } = useTranslation();

  const isActivePath = (path: string): boolean => {
    if (path === "/") return location.pathname === "/";
    if (path === "/wallet") return location.pathname === "/wallet";
    return (
      location.pathname === path || location.pathname.startsWith(path + "/")
    );
  };

  const linkClass = (active: boolean) =>
    cn(
      "flex items-center gap-2 w-full rounded-md px-2 py-2 transition ",
      active
        ? "group-data-[collapsible=full]:bg-brand-50 text-brand-500 font-bold "
        : "text-gray-800 hover:bg-gray-100  dark:hover:bg-brand-500",
    );

  const iconClass = (active: boolean) =>
    cn(
      "h-5 w-5 shrink-0 group-data-[collapsible=icon]:-ms-2.5 dark:text-white",
      active ? "text-brand-500" : "text-gray-600",
    );

  const textClass = (active: boolean) =>
    cn(
      "group-data-[collapsible=icon]:hidden whitespace-nowrap dark:text-white",
      active ? "font-bold" : "font-medium",
    );

  // const groupHasActiveChild = (item: NavItem): boolean => {
  //   if (!item.children?.length) return false;
  //   return item.children.some((c) => isActivePath(c.path));
  // };
  const [groupStates, setGroupStates] = useState<Record<string, boolean>>(
    SIDEBAR_NAV_LINKS.reduce(
      (acc, group, idx) => {
        const key = group.group || `group-${idx}`;
        acc[key] = true;
        return acc;
      },
      {} as Record<string, boolean>,
    ),
  );
  const { state } = useSidebar();
  // Uploaded in Settings -> Main -> Dashboard logo; falls back to the bundled
  // asset while it loads or when no logo has been uploaded.
  const dashboardLogo = useDashboardLogo();
  return (
    <Sidebar
      side={lan === "ar" ? "right" : "left"}
      collapsible="icon"
      className="min-h-screen dark:bg-gray-900 dark:text-white"
    >
      <SidebarContent
        className="overflow-y-auto text-gray-800 group-data-[collapsible=icon]:overflow-y-auto dark:bg-gray-900 dark:text-white"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        <SidebarHeader className="flex justify-center items-center my-6 group-data-[collapsible=icon]:hidden dark:bg-gray-900 dark:text-white">
          <NavLink to="/" className="cursor-pointer">
            <img
              src={dashboardLogo ?? FALLBACK_LOGO}
              alt="Logo"
              className="h-36 w-auto object-contain"
              onError={(e) => {
                // Guard against a loop if the bundled asset is missing too.
                if (!e.currentTarget.src.endsWith(FALLBACK_LOGO)) {
                  e.currentTarget.src = FALLBACK_LOGO;
                }
              }}
            />
          </NavLink>
        </SidebarHeader>

        {SIDEBAR_NAV_LINKS.filter((group) =>
          group.items.some((item) => canView(item.permission)),
        ).map((group, gIdx) => {
          const hasChildren = group.items.length > 1 || !!group.group;
          const groupKey = group.group || `group-${gIdx}`;
          return (
            <SidebarGroup key={gIdx}>
              {hasChildren ? (
                <Collapsible
                  open={
                    state === "collapsed"
                      ? true
                      : groupStates[groupKey] || false
                  }
                  onOpenChange={(open) =>
                    setGroupStates((prev) => ({ ...prev, [groupKey]: open }))
                  }
                >
                  <CollapsibleTrigger
                    asChild
                    className="group-data-[collapsible=icon]:hidden"
                  >
                    <SidebarGroupLabel className="cursor-pointer flex justify-between items-center ">
                      <span className={textClass(false)}>
                        {group.group ? t(`sideBar.${group.group}`) : ""}
                      </span>
                      <ChevronDown
                        className={cn(
                          "w-5 h-5 transition-transform duration-200 text-gray-500",
                          groupStates[groupKey] ? "rotate-180" : "",
                        )}
                      />
                    </SidebarGroupLabel>
                  </CollapsibleTrigger>

                  <CollapsibleContent asChild>
                    <AnimatePresence initial={false}>
                      {(state === "collapsed" || groupStates[groupKey]) && (
                        <motion.div
                          key="content"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeInOut" }}
                          style={{ overflow: "hidden" }}
                        >
                          <SidebarMenu>
                            {group.items
                              .filter((item) => canView(item.permission))
                              .map((item, idx) => (
                                <SidebarMenuItem
                                  key={idx}
                                  className={
                                    isActivePath(item.path)
                                      ? "bg-brand-50 dark:bg-brand-500 hover:dark:bg-brand-500"
                                      : ""
                                  }
                                >
                                  <SidebarMenuButton
                                    tooltip={t(`sideBar.${item.name}`)}
                                  >
                                    <NavLink
                                      to={item.path}
                                      end={
                                        item.path === "/" ||
                                        item.path === "/wallet"
                                      }
                                      className={({ isActive }) =>
                                        linkClass(
                                          isActivePath(item.path) || isActive,
                                        )
                                      }
                                    >
                                      {item.icon && (
                                        <item.icon
                                          className={iconClass(
                                            isActivePath(item.path),
                                          )}
                                        />
                                      )}
                                      <span
                                        className={textClass(
                                          isActivePath(item.path),
                                        )}
                                      >
                                        {t(`sideBar.${item.name}`)}
                                      </span>
                                    </NavLink>
                                  </SidebarMenuButton>
                                </SidebarMenuItem>
                              ))}
                          </SidebarMenu>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CollapsibleContent>
                </Collapsible>
              ) : (
                // Single item groups render normally
                <SidebarMenu>
                  {group.items
                    .filter((item) => canView(item.permission))
                    .map((item, idx) => (
                      <SidebarMenuItem
                        key={idx}
                        className={
                          isActivePath(item.path)
                            ? "bg-brand-50 dark:bg-brand-500 hover:dark:bg-brand-500"
                            : ""
                        }
                      >
                        <SidebarMenuButton tooltip={t(`sideBar.${item.name}`)}>
                          <NavLink
                            to={item.path}
                            end={item.path === "/" || item.path === "/wallet"}
                            className={({ isActive }) =>
                              linkClass(isActivePath(item.path) || isActive)
                            }
                          >
                            {item.icon && (
                              <item.icon
                                className={iconClass(isActivePath(item.path))}
                              />
                            )}
                            <span
                              className={textClass(isActivePath(item.path))}
                            >
                              {t(`sideBar.${item.name}`)}
                            </span>
                          </NavLink>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                </SidebarMenu>
              )}
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
};

export default AppSideBar;
