import FaqCategoriesCard from "@/components/faqs/FaqCategoriesCard";
import PrivacyCard from "@/components/privacy/PrivacyCard";
import TermsAndConditionsCard from "@/components/Terms&Conditions/TermsAndConditionsCard";
import { Label } from "@/components/ui/label";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { request } from "@/CubeFetcher";
import { emitContentInvalidate } from "@/lib/socket/contentSocket";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  GENERAL_SETTINGS_QUERY_KEY,
  useGeneralSettingsQuery,
  type GeneralSetting,
} from "@/hooks/useGeneralSettings";
import { LOGO_KEYS, extractSettingImage } from "@/lib/settingsImage";
import { toast } from "react-toastify";
import FileUpload from "@/components/form/form-elements/FileInputExample";
import { motion } from "framer-motion";
import {
  Settings,
  Home,
  Mail,
  User,
  Smartphone,
  BarChart3,
  Layout,
  FileText,
  Sparkles,
} from "lucide-react";

/**
 * The four logo slots, in the order they are shown. `key` is the stored
 * setting key and never changes; only the label says where the logo is used.
 */
const LOGO_FIELDS = [
  {
    key: LOGO_KEYS.main,
    labelKey: "settingsPage.main_logo",
    hintKey: "settingsPage.main_logo_hint",
  },
  {
    key: LOGO_KEYS.dashboard,
    labelKey: "settingsPage.colored_logo",
    hintKey: "settingsPage.colored_logo_hint",
  },
  {
    key: LOGO_KEYS.app,
    labelKey: "settingsPage.white_logo",
    hintKey: "settingsPage.white_logo_hint",
  },
  {
    key: LOGO_KEYS.inverted,
    labelKey: "settingsPage.inverted_logo",
    hintKey: "settingsPage.inverted_logo_hint",
  },
] as const;

// Logos and platform images are uploaded files; every other setting is text.
const isImageKey = (key: string) =>
  key.endsWith("_logo") || key.endsWith("_image");

// Translatable settings are edited as {ar, en}. A plain string from the API is
// the same text in both languages (spreading it would add a key per letter).
const asTranslations = (raw: any): { ar: string; en: string } =>
  typeof raw === "object" && raw !== null
    ? { ar: String(raw.ar ?? ""), en: String(raw.en ?? "") }
    : { ar: String(raw ?? ""), en: String(raw ?? "") };

// The website reads platform_1_* for camels and platform_2_* for horses.
const platformKey = (id: "camel" | "horse", field: string) =>
  `platform_${id === "camel" ? 1 : 2}_${field}`;

const AppSettings = () => {
  const [tab, setTab] = useState<
    "home" | "mail" | "account" | "apps" | "stats" | "platforms" | "pages"
  >("pages");
  const [step, setStep] = useState(1);

  const queryClient = useQueryClient();
  // Shared with the sidebar logo, so invalidating after a save repaints it too.
  const settingsQuery = useGeneralSettingsQuery();

  const settingsList = useMemo(
    () => settingsQuery.data?.data ?? [],
    [settingsQuery.data],
  );

  const [values, setValues] = useState<Record<string, any>>({});
  const baselineValuesRef = useRef<Record<string, any>>({});
  const [dirtyKeys, setDirtyKeys] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!settingsList.length) return;
    setValues((prev) => {
      if (Object.keys(prev).length) return prev;
      const next: Record<string, any> = {};
      settingsList.forEach((s) => {
        next[s.key] =
          s.type === "image"
            ? extractSettingImage(s.value) ?? s.value
            : s.value;
      });
      baselineValuesRef.current = next;
      setDirtyKeys({});
      return next;
    });
  }, [settingsList]);

  const getValue = useCallback((key: string) => values[key], [values]);
  const setValue = (key: string, next: any) => {
    setValues((prev) => ({ ...prev, [key]: next }));

    const base = baselineValuesRef.current[key];
    const isDirty =
      typeof next === "object" || typeof base === "object"
        ? JSON.stringify(next ?? null) !== JSON.stringify(base ?? null)
        : String(next ?? "") !== String(base ?? "");

    setDirtyKeys((prev) => {
      if (!isDirty) {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      }
      if (prev[key]) return prev;
      return { ...prev, [key]: true };
    });
  };

  const updateSettingMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      return request(`/admin/general-settings/${id}`, {
        method: "PATCH",
        body: payload,
      });
    },
  });

  const createSettingMutation = useMutation({
    mutationFn: async (payload: any) => {
      return request(`/admin/general-settings`, {
        method: "POST",
        body: payload,
      });
    },
  });

  const toUpdatePayload = (setting: GeneralSetting, nextValue: any) => {
    if (setting.type === "image") {
      const url = nextValue?.url ?? nextValue;
      if (!url) return { value: [] };
      return {
        value: [
          {
            collection_name: "logo",
            url,
          },
        ],
      };
    }
    return { value: nextValue };
  };

  // Build a create payload for a setting key that does not exist on the server yet
  const buildCreatePayload = (key: string, group: string) => {
    const raw = values[key];
    if (isImageKey(key)) {
      const url = raw?.url ?? raw;
      return {
        key,
        group,
        type: "image",
        is_translatable: false,
        value: url ? [{ collection_name: "logo", url }] : [],
      };
    }
    // Only {ar, en} values are translatable; phones, emails, links and
    // numbers are the same in both languages.
    const isObjectValue = typeof raw === "object" && raw !== null;
    return {
      key,
      group,
      type: isObjectValue ? "object" : "text",
      is_translatable: isObjectValue,
      value: raw ?? "",
    };
  };

  const saveGroup = async (group: string) => {
    // Rows are matched by key, not by their group on the server, so a row
    // stored under another group name is updated instead of created again.
    const groupKeys = Object.keys(dirtyKeys).filter(
      (k) => dirtyKeys[k] && keyToGroupMap[k] === group,
    );
    const toUpdate = settingsList.filter((s) => groupKeys.includes(s.key));
    const missingKeys = groupKeys.filter(
      (k) => !settingsList.some((s) => s.key === k),
    );
    if (!toUpdate.length && !missingKeys.length) return;

    const results = await Promise.allSettled([
      ...toUpdate.map((s) =>
        updateSettingMutation.mutateAsync({
          id: s.id,
          payload: toUpdatePayload(s, values[s.key]),
        }),
      ),
      ...missingKeys.map((key) =>
        createSettingMutation.mutateAsync(buildCreatePayload(key, group)),
      ),
    ]);

    const allKeys = [...toUpdate.map((s) => s.key), ...missingKeys];
    const failedKeys = allKeys.filter(
      (_, i) => results[i].status === "rejected",
    );
    const succeededKeys = allKeys.filter(
      (k) => !failedKeys.includes(k),
    );

    if (!failedKeys.length) {
      toast.success(t("actions.updated"));
    } else {
      toast.error(
        `${t("actions.error")}: ${failedKeys.join(", ")}`,
        { autoClose: 6000 },
      );
    }

    succeededKeys.forEach((k) => {
      baselineValuesRef.current[k] = values[k];
    });
    setDirtyKeys((prev) => {
      const next = { ...prev };
      succeededKeys.forEach((k) => {
        delete next[k];
      });
      return next;
    });

    await queryClient.invalidateQueries({
      queryKey: GENERAL_SETTINGS_QUERY_KEY,
    });
    if (succeededKeys.length) {
      void emitContentInvalidate(
        succeededKeys,
        localStorage.getItem("access_token") ?? undefined,
      );
    }
  };

  // Map of setting keys to their groups (for settings that may not exist in API yet)
  const keyToGroupMap: Record<string, string> = {
    // main group
    site_name: "main",
    site_description: "main",
    site_type: "main",
    main_logo: "main",
    white_logo: "main",
    colored_logo: "main",
    inverted_logo: "main",
    // mail_settings group
    smtp_host: "mail_settings",
    smtp_port: "mail_settings",
    smtp_username: "mail_settings",
    smtp_password: "mail_settings",
    mail_from_address: "mail_settings",
    mail_from_name: "mail_settings",
    // account_settings group
    account_name: "account_settings",
    company_name: "account_settings",
    commercial_register: "account_settings",
    // app_links group
    android_app_url: "app_links",
    ios_app_url: "app_links",
    // statistics group
    statistic_1_text: "statistics",
    statistic_1_number: "statistics",
    statistic_2_text: "statistics",
    statistic_2_number: "statistics",
    statistic_3_text: "statistics",
    statistic_3_number: "statistics",
    // platforms group
    platform_1_name: "platforms",
    platform_1_sponsor_name: "platforms",
    platform_1_image: "platforms",
    platform_1_sponsor_image: "platforms",
    platform_2_name: "platforms",
    platform_2_sponsor_name: "platforms",
    platform_2_image: "platforms",
    platform_2_sponsor_image: "platforms",
    // contact_info group
    phone: "contact_info",
    whatsapp: "contact_info",
    email: "contact_info",
    address: "contact_info",
    working_hours: "contact_info",
  };

  const hasDirtyInGroup = (group: string) =>
    Object.keys(dirtyKeys).some(
      (key) => dirtyKeys[key] && keyToGroupMap[key] === group,
    );

  const isSaving =
    updateSettingMutation.isPending || createSettingMutation.isPending;

  const isInitialLoading = settingsQuery.isLoading && !settingsList.length;
  const SettingsSkeleton = () => (
    <Card className="mt-4">
      <CardHeader>
        <Skeleton className="h-8 w-48" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        </div>

        <div className="flex justify-end">
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );

  const { t } = useTranslation();
  const uiLanguage = localStorage.getItem("language") === "ar" ? "ar" : "en";

  const getTranslation = (key: string, lang: "ar" | "en") =>
    asTranslations(getValue(key))[lang];
  const setTranslation = (key: string, lang: "ar" | "en", text: string) =>
    setValue(key, { ...asTranslations(getValue(key)), [lang]: text });

  // Built from the form values rather than only from rows the API returned, so
  // every statistic and platform can be filled in before it exists on the server.
  const stats = useMemo(
    () =>
      [1, 2, 3].map((n) => ({
        id: String(n),
        label: asTranslations(values[`statistic_${n}_text`])[uiLanguage],
        value: String(values[`statistic_${n}_number`] ?? ""),
      })),
    [values, uiLanguage],
  );

  const platforms = useMemo(
    () =>
      (["camel", "horse"] as const).map((id) => ({
        id,
        platformTitle: asTranslations(values[platformKey(id, "name")])[
          uiLanguage
        ],
        sponsorText: asTranslations(values[platformKey(id, "sponsor_name")])[
          uiLanguage
        ],
        platformImage: extractSettingImage(values[platformKey(id, "image")])
          ?.url,
        sponsorImage: extractSettingImage(
          values[platformKey(id, "sponsor_image")],
        )?.url,
      })),
    [values, uiLanguage],
  );

  const tabLabelClass = (active: boolean) =>
    `pb-1 mb-3 inline-block w-fit border-b cursor-pointer text-xl hover:border-gray-800 hover:text-gray-800 h-8 transition-all duration-300 ${
      active
        ? "text-gray-900 border-gray-900 dark:text-white font-bold "
        : "text-gray-400 border-gray-200 dark:text-gray-400 font-semibold"
    }`;

  const tabs = [
    {
      key: "home",
      label: t("settingsPage.home"),
      icon: Home,
      color: "from-azure to-azure-deep",
    },
    {
      key: "mail",
      label: t("settingsPage.mail_settings"),
      icon: Mail,
      color: "from-tia-maria to-camel",
    },
    {
      key: "account",
      label: t("settingsPage.account"),
      icon: User,
      color: "from-camel to-apache",
    },
    {
      key: "apps",
      label: t("settingsPage.apps"),
      icon: Smartphone,
      color: "from-brand-500 to-camel",
    },
    {
      key: "stats",
      label: t("settingsPage.stats"),
      icon: BarChart3,
      color: "from-amber-500 to-orange-600",
    },
    {
      key: "platforms",
      label: t("settingsPage.platforms"),
      icon: Layout,
      color: "from-azure to-azure-deep",
    },
    {
      key: "pages",
      label: t("settingsPage.pages"),
      icon: FileText,
      color: "from-pine-green to-brand-500",
    },
  ] as const;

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
            className="p-3 rounded-xl bg-gradient-to-br from-gray-700 to-gray-900 shadow-lg"
          >
            <Settings className="size-6 text-white" />
          </motion.div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              {t("titles.settings")}
            </h1>
            <p className="text-sm text-gray-500 flex items-center gap-1">
              <Sparkles className="size-3" />
              {t("settingsPage.decs")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {tabs.map((tabItem, index) => {
            const Icon = tabItem.icon;
            const isActive = tab === tabItem.key;
            return (
              <motion.button
                key={tabItem.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTab(tabItem.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all duration-300 ${
                  isActive
                    ? `bg-gradient-to-r ${tabItem.color} text-white shadow-lg`
                    : "bg-white text-gray-600 border border-gray-200 hover:border-gray-300 hover:shadow-md"
                }`}
              >
                <Icon className="size-4" />
                <span className="text-sm">{tabItem.label}</span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* FAQs, terms and privacy load their own data; only contact info needs settings */}
      {isInitialLoading && (tab !== "pages" || step === 4) ? (
        <SettingsSkeleton />
      ) : null}

      {!isInitialLoading && tab === "home" && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-2xl">{t("settingsPage.home")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.site_name")}
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    className="bg-white rounded-md px-3 py-2"
                    value={getTranslation("site_name", "ar")}
                    onChange={(e) =>
                      setTranslation("site_name", "ar", e.target.value)
                    }
                    placeholder="ar"
                  />
                  <Input
                    className="bg-white rounded-md px-3 py-2"
                    value={getTranslation("site_name", "en")}
                    onChange={(e) =>
                      setTranslation("site_name", "en", e.target.value)
                    }
                    placeholder="en"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.site_description")}
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    className="bg-white rounded-md px-3 py-2"
                    value={getTranslation("site_description", "ar")}
                    onChange={(e) =>
                      setTranslation("site_description", "ar", e.target.value)
                    }
                    placeholder="ar"
                  />
                  <Input
                    className="bg-white rounded-md px-3 py-2"
                    value={getTranslation("site_description", "en")}
                    onChange={(e) =>
                      setTranslation("site_description", "en", e.target.value)
                    }
                    placeholder="en"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.site_type")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("site_type") ?? ""}
                  onChange={(e) => setValue("site_type", e.target.value)}
                />
              </div>
            </div>

            {/* Ordered by where each logo appears. The keys are historical and
                must not be renamed — `colored_logo` is the dashboard logo and
                `white_logo` the home-page app logo. The website FOOTER logo is
                not here: it lives on the Footers screen. */}
            <div className="grid md:grid-cols-2 gap-4">
              {LOGO_FIELDS.map(({ key, labelKey, hintKey }) => (
                <div key={key} className="space-y-2">
                  <Label className="text-gray-800 font-semibold">
                    {t(labelKey)}
                  </Label>
                  <p className="text-xs text-gray-500">{t(hintKey)}</p>
                  <FileUpload
                    modelName="GeneralSetting"
                    setValue={(file: any) => setValue(key, file)}
                    collection="logo"
                    file={extractSettingImage(getValue(key))}
                    enableCrop={false}
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                className={`rounded-xl bg-brand-500 hover:bg-brand-600 ${
                  !hasDirtyInGroup("main")
                    ? "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"
                    : ""
                }`}
                onClick={() => saveGroup("main")}
                isLoading={isSaving}
                disabled={!hasDirtyInGroup("main") || isSaving}
              >
                {t("actions.save")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!isInitialLoading && tab === "platforms" && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-2xl">
              {t("settingsPage.platforms")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {platforms.map((p) => (
                <div key={p.id} className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-900">
                    {t(`settingsPage.${p.id}_platform`)}
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-gray-800 font-semibold">
                        {t("settingsPage.platform_name")}
                      </Label>
                      <Input
                        value={p.platformTitle}
                        onChange={(e) =>
                          setTranslation(
                            platformKey(p.id, "name"),
                            uiLanguage,
                            e.target.value,
                          )
                        }
                        className="bg-white rounded-md px-3 py-2"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-800 font-semibold">
                        {t("settingsPage.sponsor_text")}
                      </Label>
                      <Input
                        value={p.sponsorText}
                        onChange={(e) =>
                          setTranslation(
                            platformKey(p.id, "sponsor_name"),
                            uiLanguage,
                            e.target.value,
                          )
                        }
                        className="bg-white rounded-md px-3 py-2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-gray-800 font-semibold">
                        {t("settingsPage.platform_name_ar")}
                      </Label>
                      <Input
                        value={getTranslation(platformKey(p.id, "name"), "ar")}
                        onChange={(e) =>
                          setTranslation(
                            platformKey(p.id, "name"),
                            "ar",
                            e.target.value,
                          )
                        }
                        className="bg-white rounded-md px-3 py-2"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-800 font-semibold">
                        {t("settingsPage.platform_name_en")}
                      </Label>
                      <Input
                        value={getTranslation(platformKey(p.id, "name"), "en")}
                        onChange={(e) =>
                          setTranslation(
                            platformKey(p.id, "name"),
                            "en",
                            e.target.value,
                          )
                        }
                        className="bg-white rounded-md px-3 py-2"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-800 font-semibold">
                        {t("settingsPage.sponsor_text_ar")}
                      </Label>
                      <Input
                        value={getTranslation(
                          platformKey(p.id, "sponsor_name"),
                          "ar",
                        )}
                        onChange={(e) =>
                          setTranslation(
                            platformKey(p.id, "sponsor_name"),
                            "ar",
                            e.target.value,
                          )
                        }
                        className="bg-white rounded-md px-3 py-2"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-800 font-semibold">
                        {t("settingsPage.sponsor_text_en")}
                      </Label>
                      <Input
                        value={getTranslation(
                          platformKey(p.id, "sponsor_name"),
                          "en",
                        )}
                        onChange={(e) =>
                          setTranslation(
                            platformKey(p.id, "sponsor_name"),
                            "en",
                            e.target.value,
                          )
                        }
                        className="bg-white rounded-md px-3 py-2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-800 font-semibold">
                        {t("settingsPage.platform_image")}
                      </Label>
                      <FileUpload
                        modelName="GeneralSetting"
                        setValue={(file: any) =>
                          setValue(platformKey(p.id, "image"), file)
                        }
                        collection="logo"
                        file={extractSettingImage(
                          getValue(platformKey(p.id, "image")),
                        )}
                        enableCrop={false}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-800 font-semibold">
                        {t("settingsPage.sponsor_image")}
                      </Label>
                      <FileUpload
                        modelName="GeneralSetting"
                        setValue={(file: any) =>
                          setValue(platformKey(p.id, "sponsor_image"), file)
                        }
                        collection="logo"
                        file={extractSettingImage(
                          getValue(platformKey(p.id, "sponsor_image")),
                        )}
                        enableCrop={false}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <Label className="text-xl font-extrabold">
                {t("settingsPage.preview")}
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {platforms.map((p) => (
                  <div
                    key={`preview-${p.id}`}
                    className="rounded-2xl border shadow-sm bg-white overflow-hidden"
                  >
                    <div className="relative h-44 bg-gray-100">
                      {p.platformImage ? (
                        <img
                          src={p.platformImage}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-gray-400 font-medium">
                          {t("settingsPage.platform_image")}
                        </div>
                      )}
                      <div className="absolute start-4 bottom-4">
                        <div className="h-14 w-14 rounded-full bg-white shadow flex items-center justify-center overflow-hidden">
                          {p.sponsorImage ? (
                            <img
                              src={p.sponsorImage}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <div className="text-[10px] text-gray-400 text-center px-1">
                              {t("settingsPage.sponsor_image")}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="text-lg font-bold text-gray-900">
                        {p.platformTitle || "-"}
                      </div>
                      <div className="flex flex-wrap gap-2 items-center">
                        <span className="px-3 py-1 rounded-full bg-gray-100 text-sm text-gray-700">
                          {p.sponsorText || "-"}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-gray-100 text-sm text-gray-700">
                          {t("settingsPage.auction")}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-brand-500 text-sm text-white">
                          {t("settingsPage.offers")}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                className={`rounded-xl bg-brand-500 hover:bg-brand-600 ${
                  !hasDirtyInGroup("platforms")
                    ? "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"
                    : ""
                }`}
                onClick={() => saveGroup("platforms")}
                isLoading={isSaving}
                disabled={!hasDirtyInGroup("platforms") || isSaving}
              >
                {t("actions.save")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!isInitialLoading && tab === "mail" && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-2xl">
              {t("settingsPage.mail_settings")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.smtp_host")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("smtp_host") ?? ""}
                  onChange={(e) => setValue("smtp_host", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.smtp_port")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("smtp_port") ?? ""}
                  onChange={(e) => setValue("smtp_port", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.smtp_username")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("smtp_username") ?? ""}
                  onChange={(e) => setValue("smtp_username", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.smtp_password")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  type="password"
                  value={getValue("smtp_password") ?? ""}
                  onChange={(e) => setValue("smtp_password", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.mail_from_address")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("mail_from_address") ?? ""}
                  onChange={(e) =>
                    setValue("mail_from_address", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.mail_from_name")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("mail_from_name") ?? ""}
                  onChange={(e) => setValue("mail_from_name", e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                className={`rounded-xl bg-brand-500 hover:bg-brand-600 ${
                  !hasDirtyInGroup("mail_settings")
                    ? "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"
                    : ""
                }`}
                onClick={() => saveGroup("mail_settings")}
                isLoading={isSaving}
                disabled={!hasDirtyInGroup("mail_settings") || isSaving}
              >
                {t("actions.save")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!isInitialLoading && tab === "account" && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-2xl">
              {t("settingsPage.account")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.account_name")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("account_name") ?? ""}
                  onChange={(e) => setValue("account_name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.company_name")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("company_name") ?? ""}
                  onChange={(e) => setValue("company_name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.commercial_register")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("commercial_register") ?? ""}
                  onChange={(e) =>
                    setValue("commercial_register", e.target.value)
                  }
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                className={`rounded-xl bg-brand-500 hover:bg-brand-600 ${
                  !hasDirtyInGroup("account_settings")
                    ? "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"
                    : ""
                }`}
                onClick={() => saveGroup("account_settings")}
                isLoading={isSaving}
                disabled={!hasDirtyInGroup("account_settings") || isSaving}
              >
                {t("actions.save")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!isInitialLoading && tab === "apps" && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-2xl">{t("settingsPage.apps")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.android_url")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("android_app_url") ?? ""}
                  onChange={(e) => setValue("android_app_url", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-800 font-semibold">
                  {t("settingsPage.ios_url")}
                </Label>
                <Input
                  className="bg-white rounded-md px-3 py-2"
                  value={getValue("ios_app_url") ?? ""}
                  onChange={(e) => setValue("ios_app_url", e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                className={`rounded-xl bg-brand-500 hover:bg-brand-600 ${
                  !hasDirtyInGroup("app_links")
                    ? "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"
                    : ""
                }`}
                onClick={() => saveGroup("app_links")}
                isLoading={isSaving}
                disabled={!hasDirtyInGroup("app_links") || isSaving}
              >
                {t("actions.save")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!isInitialLoading && tab === "stats" && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-2xl">
              {t("settingsPage.stats")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4">
              {stats.map((s) => (
                <div key={s.id} className="grid sm:grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label className="text-gray-800 font-semibold">
                      {t("settingsPage.text_ar")}
                    </Label>
                    <Input
                      value={getTranslation(`statistic_${s.id}_text`, "ar")}
                      onChange={(e) =>
                        setTranslation(
                          `statistic_${s.id}_text`,
                          "ar",
                          e.target.value,
                        )
                      }
                      className="bg-white rounded-md px-3 py-2"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-800 font-semibold">
                      {t("settingsPage.text_en")}
                    </Label>
                    <Input
                      value={getTranslation(`statistic_${s.id}_text`, "en")}
                      onChange={(e) =>
                        setTranslation(
                          `statistic_${s.id}_text`,
                          "en",
                          e.target.value,
                        )
                      }
                      className="bg-white rounded-md px-3 py-2"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-800 font-semibold">
                      {t("settingsPage.number")}
                    </Label>
                    <Input
                      value={s.value}
                      onChange={(e) =>
                        setValue(`statistic_${s.id}_number`, e.target.value)
                      }
                      className="bg-white rounded-md px-3 py-2"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                className={`rounded-xl bg-brand-500 hover:bg-brand-600 ${
                  !hasDirtyInGroup("statistics")
                    ? "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"
                    : ""
                }`}
                onClick={() => saveGroup("statistics")}
                isLoading={isSaving}
                disabled={!hasDirtyInGroup("statistics") || isSaving}
              >
                {t("actions.save")}
              </Button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xl font-extrabold">
                  {t("settingsPage.launch_stats")}
                </Label>
                <span className="text-sm text-muted-foreground">
                  {t("settingsPage.last_30_days")}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.map((s) => (
                  <div
                    key={`card-${s.id}`}
                    className="rounded-2xl border bg-[#F7F1EA] shadow-sm px-6 py-6"
                  >
                    <div className="text-3xl font-extrabold text-success-700">
                      {s.value || "0"}
                    </div>
                    <div className="mt-2 text-sm text-gray-700 font-semibold">
                      {s.label || "-"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "pages" && (
        <>
          <div className="flex flex-wrap items-center justify-start space-y-2 space-x-6 pt-5 px-6">
            <Label
              className={tabLabelClass(step === 1)}
              onClick={() => setStep(1)}
            >
              {t("settingsPage.faqs")}
            </Label>
            <Label
              className={tabLabelClass(step === 2)}
              onClick={() => setStep(2)}
            >
              {t("settingsPage.terms")}
            </Label>
            <Label
              className={tabLabelClass(step === 3)}
              onClick={() => setStep(3)}
            >
              {t("settingsPage.privacy")}
            </Label>
            <Label
              className={tabLabelClass(step === 4)}
              onClick={() => setStep(4)}
            >
              {t("settingsPage.contact")}
            </Label>
          </div>
          {step === 1 && <FaqCategoriesCard />}
          {step === 2 && <TermsAndConditionsCard />}
          {step === 3 && <PrivacyCard />}
          {step === 4 && !isInitialLoading && (
            <Card>
              <CardHeader>
                <div className="flex sm:items-center sm:justify-between sm:flex-row flex-col space-y-2 justify-start items-start">
                  <CardTitle className="text-lg">
                    {t("contact.title")}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-3 gap-7">
                  <div className="space-y-2">
                    <Label className="text-gray-600 ">
                      {" "}
                      {t("owner.phone")}
                    </Label>
                    <Input
                      type="string"
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      value={getValue("phone") ?? ""}
                      onChange={(e) => setValue("phone", e.target.value)}
                      dir="ltr"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">{t("vet.whatsNum")}</Label>
                    <Input
                      type="string"
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      value={getValue("whatsapp") ?? ""}
                      onChange={(e) => setValue("whatsapp", e.target.value)}
                      dir="ltr"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">
                      {t("recharge.email")}
                    </Label>
                    <Input
                      type="string"
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      value={getValue("email") ?? ""}
                      onChange={(e) => setValue("email", e.target.value)}
                      dir="ltr"
                    />
                  </div>
                  <div className="space-y-2 ">
                    <Label className="text-gray-600">
                      {t("auctionDetails.address")}{" "}
                    </Label>
                    <Input
                      type="string"
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      value={getValue("address") ?? ""}
                      onChange={(e) => setValue("address", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 ">
                    <Label className="text-gray-600">
                      {t("settingsPage.working_hours")}
                    </Label>
                    <Input
                      type="string"
                      className="w-full px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      value={getValue("working_hours") ?? ""}
                      onChange={(e) =>
                        setValue("working_hours", e.target.value)
                      }
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button
                    className={`rounded-xl bg-brand-500 hover:bg-brand-600 ${
                      !hasDirtyInGroup("contact_info")
                        ? "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"
                        : ""
                    }`}
                    onClick={() => saveGroup("contact_info")}
                    isLoading={isSaving}
                    disabled={!hasDirtyInGroup("contact_info") || isSaving}
                  >
                    {t("actions.save")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </>
  );
};

export default AppSettings;
