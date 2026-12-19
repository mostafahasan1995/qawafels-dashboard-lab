import { Label } from "@/components/ui/label";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { request } from "@/CubeFetcher";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import Switch from "@/components/form/switch/Switch";
import { emitContentInvalidate } from "@/lib/socket/contentSocket";
import {
  ToggleLeft,
  Globe,
  Smartphone,
  Sparkles,
  Truck,
  Package,
  Stethoscope,
  Video,
} from "lucide-react";

type FeatureSetting = {
  id: string;
  key: string;
  group: string;
  value: boolean;
  type: string;
  is_translatable: boolean;
};

const TOGGLE_KEYS = {
  web: [
    {
      key: "offer_web_enabled",
      labelAr: "عروض الإبل",
      labelEn: "Camel Offers",
      icon: Video,
    },
    {
      key: "product_web_enabled",
      labelAr: "المنتجات",
      labelEn: "Products",
      icon: Package,
    },
    {
      key: "medical_service_web_enabled",
      labelAr: "الخدمات الطبية",
      labelEn: "Medical Services",
      icon: Stethoscope,
    },
    {
      key: "transport_service_web_enabled",
      labelAr: "خدمات النقل",
      labelEn: "Transport Services",
      icon: Truck,
    },
  ],
  app: [
    {
      key: "offer_app_enabled",
      labelAr: "عروض الإبل",
      labelEn: "Camel Offers",
      icon: Video,
    },
    {
      key: "product_app_enabled",
      labelAr: "المنتجات",
      labelEn: "Products",
      icon: Package,
    },
    {
      key: "medical_service_app_enabled",
      labelAr: "الخدمات الطبية",
      labelEn: "Medical Services",
      icon: Stethoscope,
    },
    {
      key: "transport_service_app_enabled",
      labelAr: "خدمات النقل",
      labelEn: "Transport Services",
      icon: Truck,
    },
  ],
} as const;

const FeatureToggles = () => {
  const { t } = useTranslation();
  const uiLanguage = localStorage.getItem("language") === "ar" ? "ar" : "en";

  const settingsQuery = useQuery({
    queryKey: ["general-settings"],
    queryFn: () => request<FeatureSetting[]>("/admin/general-settings"),
  });

  const allSettings = useMemo(
    () => settingsQuery.data?.data ?? [],
    [settingsQuery.data],
  );

  const featureSettings = useMemo(
    () => allSettings.filter((s) => s.group === "feature_availability"),
    [allSettings],
  );

  const settingsMap = useMemo(() => {
    const map = new Map<string, FeatureSetting>();
    featureSettings.forEach((s) => map.set(s.key, s));
    return map;
  }, [featureSettings]);

  const [localValues, setLocalValues] = useState<Record<string, boolean>>({});
  const baselineRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    if (!featureSettings.length) return;
    const next: Record<string, boolean> = {};
    featureSettings.forEach((s) => {
      next[s.key] = Boolean(s.value);
    });
    baselineRef.current = next;
    setLocalValues(next);
  }, [featureSettings]);

  const updateMutation = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: boolean }) => {
      return request(`/admin/general-settings/${id}`, {
        method: "PUT",
        body: { value },
      });
    },
  });

  const handleToggle = useCallback(
    async (key: string, checked: boolean) => {
      const setting = settingsMap.get(key);
      if (!setting) return;

      setLocalValues((prev) => ({ ...prev, [key]: checked }));

      try {
        await updateMutation.mutateAsync({ id: setting.id, value: checked });
        baselineRef.current[key] = checked;
        const token = localStorage.getItem("access_token") ?? undefined;
        emitContentInvalidate([key], token);
        toast.success(t("actions.updated"));
      } catch {
        setLocalValues((prev) => ({
          ...prev,
          [key]: baselineRef.current[key],
        }));
        toast.error(t("actions.error"));
      }
    },
    [settingsMap, updateMutation, t],
  );

  const isInitialLoading = settingsQuery.isLoading && !featureSettings.length;

  const SettingsSkeleton = () => (
    <Card className="mt-4">
      <CardHeader>
        <Skeleton className="h-8 w-48" />
      </CardHeader>
      <CardContent className="space-y-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-6 w-11 rounded-full" />
            <Skeleton className="h-5 w-40" />
          </div>
        ))}
      </CardContent>
    </Card>
  );

  const renderToggleGroup = (
    title: string,
    icon: React.ElementType,
    keys: readonly { key: string; labelAr: string; labelEn: string; icon: React.ElementType }[],
    color: string,
  ) => {
    const Icon = icon;
    return (
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <div className={`p-2 rounded-xl ${color}`}>
              <Icon className="size-5 text-white" />
            </div>
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {keys.map((item) => {
            const setting = settingsMap.get(item.key);
            const isEnabled = localValues[item.key] ?? false;
            const label = uiLanguage === "ar" ? item.labelAr : item.labelEn;

            return (
              <div
                key={item.key}
                className="flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <item.icon className="size-5 text-gray-500" />
                  <Label className="text-gray-800 font-semibold">
                    {label}
                  </Label>
                </div>
                <Switch
                  label=""
                  checked={isEnabled}
                  onChange={(checked) => handleToggle(item.key, checked)}
                  disabled={!setting || updateMutation.isPending}
                />
              </div>
            );
          })}
        </CardContent>
      </Card>
    );
  };

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.settings")}`}</title>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 10 }}
            className="p-3 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 shadow-lg"
          >
            <ToggleLeft className="size-6 text-white" />
          </motion.div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              {t("settingsPage.feature_toggles")}
            </h1>
            <p className="text-sm text-gray-500 flex items-center gap-1">
              <Sparkles className="size-3" />
              {t("settingsPage.feature_toggles_desc")}
            </p>
          </div>
        </div>
      </motion.div>

      {isInitialLoading ? (
        <SettingsSkeleton />
      ) : (
        <>
          {renderToggleGroup(
            t("settingsPage.web_settings"),
            Globe,
            TOGGLE_KEYS.web,
            "bg-gradient-to-br from-azure to-azure-deep",
          )}
          {renderToggleGroup(
            t("settingsPage.app_settings"),
            Smartphone,
            TOGGLE_KEYS.app,
            "bg-gradient-to-br from-brand-500 to-camel",
          )}
        </>
      )}
    </>
  );
};

export default FeatureToggles;
