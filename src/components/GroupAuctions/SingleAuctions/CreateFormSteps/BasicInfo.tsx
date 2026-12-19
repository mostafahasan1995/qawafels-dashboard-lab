import { useFormContext, useWatch } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { useEffect, useMemo, useState } from "react";
import { SingleAuction } from "../../types";
import { Input } from "@/components/ui/input";
import SelectWithSearch from "@/components/common/SelectWithSearch";
import { useConfig } from "@/components/Config/configRequest";
import { Label } from "@/components/ui/label";
import { t } from "i18next";
import type { SingleAuctionFormValues } from "../CreateSingleAuctionForm";
import { SaudiRiyal } from "lucide-react";
import { toMoneyNumber } from "@/utils/money";

export default function SingleAuctionBasicInfo({
  data,
}: {
  data?: SingleAuction;
}) {
  const form = useFormContext<SingleAuctionFormValues>();
  const { control } = useFormContext();

  const countries = useConfig({ countries: true });

  const countryId = useWatch({
    control,
    name: "country_id",
  });

  const statesParams = useMemo(
    () => ({ states: true, country_id: countryId }),
    [countryId],
  );

  const states = useConfig(statesParams);

  const [showStartingPrice, setShowStartingPrice] = useState(
    toMoneyNumber(form.getValues("starting_price"), 0) > 0,
  );

  const [showEntryPrice, setShowEntryPrice] = useState(
    toMoneyNumber(form.getValues("market_entry_price"), 0) > 0,
  );

  useEffect(() => {
    if (!countries.data?.data?.countries || !data?.country) return;

    const match = countries.data.data.countries.find(
      (c) => c.name === data.country,
    );

    if (!match) return;

    const current = form.getValues("country_id");

    if (String(match.id) !== current) {
      form.setValue("country_id", String(match.id), {
        shouldDirty: false,
        shouldTouch: false,
      });
    }
  }, [countries.data?.data?.countries, data?.country]);

  /** ---------------- PREFILL STATE ---------------- */
  useEffect(() => {
    if (!states.data?.data?.states || !data?.state) return;

    const match = states.data.data.states.find((s) => s.name === data.state);

    if (!match) return;

    const current = form.getValues("state_id");

    if (String(match.id) !== current) {
      form.setValue("state_id", String(match.id), {
        shouldDirty: false,
        shouldTouch: false,
      });
    }
  }, [states.data?.data?.states, data?.state]);

  return (
    <div className="space-y-4">
      {/* Description */}
      <FormField
        name="description"
        control={form.control}
        render={({ field }) => (
          <FormItem>
            <FormLabel> {t("auctionDetails.desc")}</FormLabel>
            <FormControl>
              <textarea
                className="w-full min-h-[100px] px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 border border-white/20 resize-none"
                value={field.value ?? ""}
                onChange={field.onChange}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Country & State */}
      <div className="grid sm:grid-cols-2 gap-4">
        <FormField
          name="country_id"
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
          name="state_id"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("create.state")}</FormLabel>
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

      {/* Switch for Starting Price */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="flex items-center justify-start gap-3 py-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={showStartingPrice}
              onChange={(e) => {
                setShowStartingPrice(e.target.checked);
                if (!e.target.checked) {
                  form.setValue("starting_price", null);
                  form.clearErrors("starting_price");
                }
              }}
            />
            <div className="w-10 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:bg-brand-500 transition-all"></div>
            <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transform peer-checked:translate-x-5 transition-all"></div>
          </label>
          <Label className="cursor-pointer select-none">
            {t("create.setStarting")}
          </Label>
        </div>

        {showStartingPrice && (
          <FormField
            name="starting_price"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("create.startingPrice")} </FormLabel>
                <FormControl>
                  <div className="relative w-full">
                    <Input
                      type="number"
                      className="w-full h-10 pe-12 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 border border-white/20"
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    />
                    <span className="absolute end-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300">
                      <SaudiRiyal className="size-4" />
                    </span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="flex items-center justify-start gap-3 py-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={showEntryPrice}
              onChange={(e) => {
                setShowEntryPrice(e.target.checked);
                if (!e.target.checked) {
                  form.setValue("market_entry_price", null);
                  form.clearErrors("market_entry_price");
                }
              }}
            />
            <div className="w-10 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:bg-brand-500 transition-all"></div>
            <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transform peer-checked:translate-x-5 transition-all"></div>
          </label>
          <Label className="cursor-pointer select-none">
            {t("create.setEntry")}
          </Label>
        </div>

        {showEntryPrice && (
          <FormField
            name="market_entry_price"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel> {t("create.entryPrice")}</FormLabel>
                <FormControl>
                  <div className="relative w-full">
                    <Input
                      type="number"
                      className="w-full h-10 pe-12 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 border border-white/20"
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    />
                    <span className="absolute end-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300">
                      <SaudiRiyal className="size-4" />
                    </span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </div>
    </div>
  );
}
