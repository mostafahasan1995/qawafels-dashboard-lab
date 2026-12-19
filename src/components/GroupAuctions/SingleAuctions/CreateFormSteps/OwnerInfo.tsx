import { useFormContext, useWatch } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { PhoneInput } from "@/components/common/PhoneInput";
// import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useConfig } from "@/components/Config/configRequest";
import { useEffect, useMemo } from "react";
import SelectWithSearch from "@/components/common/SelectWithSearch";

export default function SingleAuctionOwnerInfo({
  state,
  country,
}: {
  country?: string;
  state?: string;
}) {
  const form = useFormContext();
  const { control } = useFormContext();
  const { t } = useTranslation();
  const countries = useConfig({ countries: true });
  const countryId = useWatch({
    control,
    name: "owner.country_id",
  });

  const statesParams = useMemo(
    () => ({ states: true, country_id: countryId }),
    [countryId],
  );

  const states = useConfig(statesParams);

  useEffect(() => {
    if (!countries.data?.data?.countries || !country) return;

    const match = countries.data.data.countries.find((c) => c.name === country);

    if (!match) return;

    const current = form.getValues("owner.country_id");

    if (String(match.id) !== current) {
      form.setValue("owner.country_id", String(match.id), {
        shouldDirty: false,
        shouldTouch: false,
      });
    }
  }, [countries.data?.data?.countries, country]);
  useEffect(() => {
    if (!states.data?.data?.states || !state) return;

    const match = states.data.data.states.find((s) => s.name === state);

    if (!match) return;

    const current = form.getValues("owner.state_id");

    if (String(match.id) !== current) {
      form.setValue("owner.state_id", String(match.id), {
        shouldDirty: false,
        shouldTouch: false,
      });
    }
  }, [states.data?.data?.states, state]);
  return (
    <>
      {/* <span className="text-base text-yellow-700 flex items-center justify-start gap-2">
        <Info className="size-4" />
        {t("owner.skip")}
      </span> */}
      <FormField
        name="owner.name"
        control={form.control}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="block mb-1">{t("owner.ownerName")}</FormLabel>
            <FormControl>
              <input
                className="w-full h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        name="owner.phone"
        control={form.control}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="block mb-1">{t("owner.phone")}</FormLabel>
            <FormControl>
              <PhoneInput {...field} international defaultCountry="SA" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="grid sm:grid-cols-2 gap-4">
        <FormField
          name="owner.country_id"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("create.country")}</FormLabel>
              <FormControl>
                <SelectWithSearch
                  buttonClass="w-full h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 border border-white/20"
                  placeholder={t("create.selectCountry")}
                  value={field.value || ""}
                  setValue={field.onChange}
                  items={countries.data?.data?.countries || []}
                  isLoading={countries.isPending}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="owner.state_id"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("create.state")} </FormLabel>
              <FormControl>
                <SelectWithSearch
                  buttonClass="w-full h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 border border-white/20"
                  placeholder={t("create.selectState")}
                  value={field.value}
                  setValue={field.onChange}
                  items={states.data?.data?.states || []}
                  isLoading={states.isPending}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
}
