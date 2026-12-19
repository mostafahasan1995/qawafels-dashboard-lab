import { Permission } from "./types";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ClipboardList,
  Video,
  Trophy,
  ReceiptText,
  Settings,
  Users,
  Wallet,
  CreditCard,
  Landmark,
  Truck,
  Hospital,
  Package,
  Flag,
  Footprints,
  Bell,
  Megaphone,
  User,
  Shield,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PermissionsSelectProps {
  trigger?: React.ReactNode;
  permissions: Permission[];
  selectedValues: string[];
  onChange: React.Dispatch<React.SetStateAction<string[]>>;
}

const getIconForPermission = (key: string) => {
  const iconMap: Record<string, any> = {
    auction: ClipboardList,
    offer: Video,
    group_auction: Trophy,
    market_transaction: ReceiptText,
    platform_settings: Settings,
    general_setting: Settings,
    employee: User,
    partner: Users,
    notification_template: Bell,
    wallet: Wallet,
    financial_transaction: CreditCard,
    transport_service: Truck,
    medical_service: Hospital,
    bank: Landmark,
    banner: Flag,
    advertisement: Megaphone,
    product: Package,
    user: Users,
    footer: Footprints,
    payment_setting: CreditCard,
  };

  const baseKey = key.split(".")[0];
  return iconMap[baseKey] || Shield;
};

const groupPermissions = (permissions: Permission[]) => {
  const lan = localStorage.getItem("language");

  const groups: Record<string, { title: string; items: Permission[] }> = {
    camel: {
      title: lan === "ar" ? "منصة الإبل" : "Camel Platform",
      items: [],
    },
    horse: {
      title: lan === "ar" ? "منصة الخيل" : "Horse Platform",
      items: [],
    },
    finance: {
      title: lan === "ar" ? "المالية" : "Finance",
      items: [],
    },
    services: {
      title: lan === "ar" ? "الخدمات" : "Services",
      items: [],
    },
    settings: {
      title: lan === "ar" ? "الإعدادات" : "Settings",
      items: [],
    },
    content: {
      title: lan === "ar" ? "محتوى الموقع" : "Website Content",
      items: [],
    },
    users: {
      title: lan === "ar" ? "المستخدمين" : "Users",
      items: [],
    },
  };

  permissions.forEach((perm) => {
    const key = perm.key;

    if (key.endsWith(".camel")) {
      groups.camel.items.push(perm);
    } else if (key.endsWith(".horse")) {
      groups.horse.items.push(perm);
    } else if (
      ["wallet", "financial_transaction", "bank", "payment_setting"].includes(
        key,
      )
    ) {
      groups.finance.items.push(perm);
    } else if (
      ["transport_service", "medical_service", "product"].includes(key)
    ) {
      groups.services.items.push(perm);
    } else if (["general_setting", "employee"].includes(key)) {
      groups.settings.items.push(perm);
    } else if (
      ["banner", "advertisement", "footer", "notification_template"].includes(
        key,
      )
    ) {
      groups.content.items.push(perm);
    } else if (["user", "partner"].includes(key)) {
      groups.users.items.push(perm);
    } else {
      groups.settings.items.push(perm);
    }
  });

  return Object.entries(groups).filter(([, group]) => group.items.length > 0);
};

const PermissionsSelect = ({
  trigger,
  permissions,
  selectedValues,
  onChange,
}: PermissionsSelectProps) => {
  const lan = localStorage.getItem("language");

  // const permissionByKey = permissions.reduce<Record<string, Permission>>(
  //   (acc, perm) => {
  //     acc[perm.key] = perm;
  //     return acc;
  //   },
  //   {},
  // );

  // const resolvePermission = (sidebarKey?: string) => {
  //   if (!sidebarKey) return undefined;

  //   const exact = permissionByKey[sidebarKey];
  //   if (exact) return exact;

  //   const sidebarParts = sidebarKey.split(".").filter(Boolean);
  //   let best: Permission | undefined;
  //   let bestScore = 0;

  //   for (const perm of permissions) {
  //     const permParts = perm.key.split(".").filter(Boolean);
  //     let score = 0;
  //     for (
  //       let i = 0;
  //       i < Math.min(sidebarParts.length, permParts.length);
  //       i++
  //     ) {
  //       if (sidebarParts[i] !== permParts[i]) break;
  //       score++;
  //     }

  //     if (score > bestScore) {
  //       bestScore = score;
  //       best = perm;
  //     } else if (score === bestScore && score > 0 && best) {
  //       if (perm.key.length > best.key.length) best = perm;
  //     }
  //   }

  //   return bestScore > 0 ? best : undefined;
  // };

  const handleSelect = (id: string, checked: boolean) => {
    if (checked) {
      onChange([...selectedValues, id]);
    } else {
      onChange(selectedValues.filter((val) => val !== id));
    }
  };

  const handleSelectAll = (groupItems: Permission[], checked: boolean) => {
    const groupIds = groupItems.map((item) => item.id);
    if (checked) {
      const newValues = [...new Set([...selectedValues, ...groupIds])];
      onChange(newValues);
    } else {
      onChange(selectedValues.filter((val) => !groupIds.includes(val)));
    }
  };

  const isGroupFullySelected = (groupItems: Permission[]) => {
    return groupItems.every((item) => selectedValues.includes(item.id));
  };

  const isGroupPartiallySelected = (groupItems: Permission[]) => {
    const selected = groupItems.filter((item) =>
      selectedValues.includes(item.id),
    );
    return selected.length > 0 && selected.length < groupItems.length;
  };

  const groupedPermissions = groupPermissions(permissions);

  return (
    <div className="space-y-4">
      {trigger && (
        <div className="flex items-center justify-between mb-4">
          {trigger}
          <div className="text-sm text-muted-foreground">
            {selectedValues.length} / {permissions.length}{" "}
            {lan === "ar" ? "محدد" : "selected"}
          </div>
        </div>
      )}

      {/* <Card className="shadow-sm dark:bg-gray-900 dark:text-white transition-all hover:shadow-md">
        <CardHeader className="px-4 py-3 pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Shield className="h-4 w-4 text-brand-500" />
              {lan === "ar" ? "قائمة السايدبار" : "Sidebar"}
            </CardTitle>
            <div className="text-sm text-muted-foreground">
              {lan === "ar" ? "اختر ما تريد ظهوره" : "Choose what to show"}
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          <div className="space-y-4">
            {sidebarGroups.map((group) => (
              <div key={group.group || "root"} className="space-y-2">
                {group.group && (
                  <div className="text-xs font-semibold text-muted-foreground">
                    {t(`sideBar.${group.group}`)}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.items
                    .filter((item) => item.name !== "dashboard")
                    .map((item) => {
                      const perm = resolvePermission(item.permission);
                      const isSelected = perm
                        ? selectedValues.includes(perm.id)
                        : false;

                      return (
                        <label
                          key={`${item.path}-${item.name}`}
                          className={cn(
                            "group rounded-lg border bg-white p-3 transition-all dark:bg-muted-foreground/10",
                            perm
                              ? "cursor-pointer hover:shadow-sm"
                              : "opacity-70 cursor-not-allowed",
                            isSelected
                              ? "border-brand-500 bg-brand-50/50 dark:bg-brand-900/20"
                              : "border-gray-200 dark:border-gray-700",
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <Checkbox
                              checked={isSelected}
                              disabled={!perm}
                              onCheckedChange={(checked) => {
                                if (!perm) return;
                                handleSelect(perm.id, !!checked);
                              }}
                              className="shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <div
                                className={cn(
                                  "font-medium text-sm truncate",
                                  isSelected
                                    ? "text-brand-700 dark:text-brand-300"
                                    : "text-gray-700 dark:text-gray-300",
                                )}
                              >
                                {t(`sideBar.${item.name}`)}
                              </div>
                              <div className="text-xs text-muted-foreground truncate">
                                {item.permission || "-"}
                              </div>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className="h-4 w-4 text-brand-500 shrink-0" />
                            )}
                          </div>
                        </label>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card> */}

      <div className="space-y-4">
        {groupedPermissions.map(([groupKey, group]) => (
          <Card
            key={groupKey}
            className="shadow-sm dark:bg-gray-900 dark:text-white transition-all hover:shadow-md border-0"
          >
            <CardHeader className="px-4 py-3 pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Shield className="h-4 w-4 text-brand-500" />
                  {group.title}
                </CardTitle>
                <label className="flex items-center gap-2 cursor-pointer text-xs">
                  <Checkbox
                    checked={isGroupFullySelected(group.items)}
                    className={cn(
                      isGroupPartiallySelected(group.items) && "opacity-50",
                    )}
                    onCheckedChange={(checked) =>
                      handleSelectAll(group.items, !!checked)
                    }
                  />
                  <span className="text-muted-foreground">
                    {lan === "ar" ? "تحديد الكل" : "Select All"}
                  </span>
                </label>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.items.map((item) => {
                  const Icon = getIconForPermission(item.key);
                  const isSelected = selectedValues.includes(item.id);

                  return (
                    <label
                      key={item.id}
                      className={cn(
                        "group rounded-lg bg-gray-50/60 p-3 cursor-pointer transition-all hover:shadow-sm dark:bg-muted-foreground/10",
                        isSelected
                          ? "border-brand-500 bg-brand-50/50 dark:bg-brand-900/20"
                          : "",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) =>
                            handleSelect(item.id, !!checked)
                          }
                          className="shrink-0"
                        />
                        <div
                          className={cn(
                            "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
                            isSelected
                              ? "bg-brand-100 dark:bg-brand-900/30"
                              : "bg-gray-100 dark:bg-gray-800",
                          )}
                        >
                          <Icon
                            className={cn(
                              "h-4 w-4",
                              isSelected
                                ? "text-brand-600 dark:text-brand-400"
                                : "text-gray-500 dark:text-gray-400",
                            )}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div
                            className={cn(
                              "font-medium text-sm truncate",
                              isSelected
                                ? "text-brand-700 dark:text-brand-300"
                                : "text-gray-700 dark:text-gray-300",
                            )}
                          >
                            {item.name}
                          </div>
                          {/* <div className="text-xs text-muted-foreground truncate">
                            {item.key}
                          </div> */}
                        </div>
                        {isSelected && (
                          <CheckCircle2 className="h-4 w-4 text-brand-500 shrink-0" />
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </CardContent>
            <CardFooter className="px-4 py-2">
              <div className="text-xs text-muted-foreground">
                {
                  group.items.filter((item) => selectedValues.includes(item.id))
                    .length
                }{" "}
                / {group.items.length}{" "}
                {lan === "ar" ? "صلاحية محددة" : "permissions selected"}
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default PermissionsSelect;
