import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { LOGO_KEYS, settingImageUrl } from "@/lib/settingsImage";

export type GeneralSettingType = "text" | "number" | "object" | "image";

export interface GeneralSetting {
  id: string;
  key: string;
  group: string;
  value: any;
  type: GeneralSettingType;
  is_translatable: boolean;
}

/**
 * One shared cache entry for every general-settings consumer. The settings
 * page invalidates this key after a save, so the sidebar and header logos
 * repaint immediately instead of waiting for a page refresh.
 */
export const GENERAL_SETTINGS_QUERY_KEY = ["general-settings"];

export const useGeneralSettingsQuery = () =>
  useQuery({
    queryKey: GENERAL_SETTINGS_QUERY_KEY,
    queryFn: () => request<GeneralSetting[]>("/admin/general-settings"),
    staleTime: 5 * 60 * 1000,
    // Consumers fall back to bundled assets, so don't hammer the API for an
    // admin whose role cannot read settings.
    retry: 1,
  });

export const useGeneralSettingsList = (): GeneralSetting[] => {
  const { data } = useGeneralSettingsQuery();
  return useMemo(() => data?.data ?? [], [data]);
};

/**
 * URL of the logo shown inside the dashboard, or `undefined` while it loads,
 * when no logo is uploaded, or when the admin may not read settings — callers
 * fall back to the bundled asset.
 */
export const useDashboardLogo = (): string | undefined => {
  const settings = useGeneralSettingsList();
  return useMemo(
    () =>
      settingImageUrl(
        settings.find((s) => s.key === LOGO_KEYS.dashboard)?.value,
      ),
    [settings],
  );
};
