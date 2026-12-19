import { useEffect, useMemo, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { t } from "i18next";
import { Percent, SaudiRiyal } from "lucide-react";
import { toast } from "react-toastify";

import { request } from "@/CubeFetcher";
import { parseMoneyValue } from "@/utils/money";
import Form from "@/components/form/Form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

type AnimalType = "camel" | "horse";

type FeeKey =
  | "tax_percentage"
  | "auction_listing_fee"
  | "auctioneer_fee"
  | "offer_listing_fee"
  | "buyer_commission_percentage"
  | "deposit_percentage";

type OptionalFeeKey = "seller_commission_percentage";

type FeeSetting = {
  id: string;
  animal_type: AnimalType;
  key: string;
  value: string;
};

const requiredKeys: Array<FeeKey> = [
  "tax_percentage",
  "auction_listing_fee",
  "auctioneer_fee",
  "offer_listing_fee",
  "buyer_commission_percentage",
  "deposit_percentage",
];

const optionalKeys: Array<OptionalFeeKey> = ["seller_commission_percentage"];

const buildSchema = (keys: string[]) =>
  z.object(
    keys.reduce(
      (acc, key) => {
        acc[key] = z.string().min(1);
        return acc;
      },
      {} as Record<string, z.ZodTypeAny>,
    ),
  );

function getFieldMeta(key: string) {
  switch (key) {
    case "tax_percentage":
      return { section: "tax", label: t("platSettings.tax") || "Tax %" };
    case "auction_listing_fee":
      return {
        section: "auction",
        label: t("platSettings.addAuction"),
        currency: true,
      };
    case "auctioneer_fee":
      return {
        section: "auction",
        label: t("platSettings.padd"),
        currency: true,
      };
    case "offer_listing_fee":
      return {
        section: "offer",
        label: t("platSettings.addOffer"),
        currency: true,
      };
    case "buyer_commission_percentage":
      return { section: "offer", label: t("platSettings.buyer") };
    case "seller_commission_percentage":
      return {
        section: "offer",
        label: t("platSettings.seller") || "Seller commission %",
      };
    case "deposit_percentage":
      return {
        section: "offer",
        label: t("platSettings.deposit") || "deposit percentage %",
      };
    default:
      return { section: "other", label: key };
  }
}

export default function FeesSettingsForm({
  animalType,
}: {
  animalType: AnimalType;
}) {
  const queryClient = useQueryClient();
  const baselineRef = useRef<Record<string, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ["fees-settings", animalType],
    queryFn: () =>
      request<FeeSetting[]>(`/admin/fees-settings?animal_type=${animalType}`),
  });

  const apiByKey = useMemo(() => {
    const list = data?.data ?? [];
    return list.reduce((acc: Record<string, FeeSetting>, item) => {
      acc[item.key] = item;
      return acc;
    }, {});
  }, [data]);

  const visibleKeys = useMemo(() => {
    const keys: string[] = [...requiredKeys];

    for (const k of optionalKeys) {
      if (apiByKey[k]) keys.push(k);
    }

    // If API returns extra keys, show them too
    for (const k of Object.keys(apiByKey)) {
      if (!keys.includes(k)) keys.push(k);
    }

    return keys;
  }, [apiByKey]);

  const schema = useMemo(() => buildSchema(visibleKeys), [visibleKeys]);

  const form = useForm<Record<string, any>>({
    resolver: zodResolver(schema) as any,
    defaultValues: {},
    mode: "onChange",
  });

  useEffect(() => {
    if (!visibleKeys.length) return;

    const newBaseline: Record<string, string> = {};
    for (const key of visibleKeys) {
      const value = String(apiByKey[key]?.value ?? "");
      newBaseline[key] = value;
    }
    baselineRef.current = newBaseline;
    form.reset(newBaseline);
  }, [apiByKey, form, visibleKeys]);

  const mutation = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: number }) => {
      return request(`/admin/fees-settings/${id}`, {
        method: "PUT",
        body: { value },
      });
    },
  });

  async function onSubmit(values: Record<string, any>) {
    const baseline = baselineRef.current;
    const toUpdate: Array<{ key: string; id: string; value: number }> = [];

    for (const key of Object.keys(values)) {
      const newVal = String(values[key] ?? "");
      const oldVal = String(baseline[key] ?? "");
      if (newVal !== oldVal) {
        const id = apiByKey[key]?.id;
        if (id) {
          const parsed = parseMoneyValue(newVal);
          if (parsed === undefined) {
            toast.error(
              t("groupAuction.priceVal") || "Invalid numeric value",
            );
            return;
          }
          toUpdate.push({ key, id, value: parsed });
        }
      }
    }

    if (!toUpdate.length) {
      toast.info(t("actions.noChanges") || "لا يوجد تغييرات");
      return;
    }

    try {
      await Promise.all(
        toUpdate.map(({ id, value }) => mutation.mutateAsync({ id, value })),
      );

      const newBaseline = { ...baseline };
      for (const { key } of toUpdate) {
        newBaseline[key] = String(values[key]);
      }
      baselineRef.current = newBaseline;

      form.reset(values);
      await queryClient.invalidateQueries({
        queryKey: ["fees-settings", animalType],
      });
      toast.success(t("actions.updated") || "تم الحفظ بنجاح");
    } catch (error) {
      toast.error(t("actions.error") || "حدث خطأ أثناء الحفظ");
    }
  }

  const grouped = useMemo(() => {
    const groups: Record<string, string[]> = {
      tax: [],
      offer: [],
      auction: [],
      other: [],
    };

    for (const key of visibleKeys) {
      const meta = getFieldMeta(key);
      groups[meta.section]?.push(key);
    }

    return groups;
  }, [visibleKeys]);

  return (
    <div className="bg-white space-y-4">
      {isLoading && (
        <div className="text-center py-4 text-gray-500">
          {t("actions.loading")}...
        </div>
      )}

      {!isLoading && (
        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {grouped.tax.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-semibold">
                  {t("platSettings.tax") || "Tax"}
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {grouped.tax.map((key) => (
                    <FormField
                      key={key}
                      name={key}
                      control={form.control}
                      render={({ field }) => {
                        const meta = getFieldMeta(key);
                        return (
                          <FormItem className="space-y-2 flex flex-col h-full">
                            <FormLabel className="text-gray-600">
                              {meta.label}
                            </FormLabel>
                            <FormControl>
                              <div className="relative w-full">
                                <Input
                                  type="number"
                                  dir="ltr"
                                  {...field}
                                  className="border-none bg-gray-100 rounded-xl px-3 py-2 pl-10"
                                />

                                <span className="absolute inset-y-0 left-3 flex items-center text-gray-500">
                                  {meta.currency ? (
                                    <SaudiRiyal className="size-4" />
                                  ) : (
                                    <Percent className="size-4" />
                                  )}
                                </span>
                              </div>
                            </FormControl>
                            <FormMessage className="min-h-5" />
                          </FormItem>
                        );
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {grouped.offer.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-semibold">{t("platSettings.offer")}</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {grouped.offer.map((key) => (
                    <FormField
                      key={key}
                      name={key}
                      control={form.control}
                      render={({ field }) => {
                        const meta = getFieldMeta(key);
                        return (
                          <FormItem className="space-y-2 flex flex-col h-full">
                            <FormLabel className="text-gray-600 flex gap-1">
                              {meta.label}
                            </FormLabel>
                            <FormControl>
                              <div className="relative w-full">
                                <Input
                                  type="number"
                                  dir="ltr"
                                  {...field}
                                  className="border-none bg-gray-100 rounded-xl px-3 py-2 pl-10"
                                />

                                <span className="absolute inset-y-0 left-3 flex items-center text-gray-500">
                                  {meta.currency ? (
                                    <SaudiRiyal className="size-4" />
                                  ) : (
                                    <Percent className="size-4" />
                                  )}
                                </span>
                              </div>
                            </FormControl>
                            <FormMessage className="min-h-5" />
                          </FormItem>
                        );
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {grouped.auction.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-semibold">{t("platSettings.auction")}</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {grouped.auction.map((key) => (
                    <FormField
                      key={key}
                      name={key}
                      control={form.control}
                      render={({ field }) => {
                        const meta = getFieldMeta(key);
                        return (
                          <FormItem className="space-y-2 flex flex-col h-full">
                            <FormLabel className="text-gray-600 flex gap-1">
                              {meta.label}
                            </FormLabel>
                            <FormControl>
                              <div className="relative w-full">
                                <Input
                                  type="number"
                                  dir="ltr"
                                  {...field}
                                  className="border-none bg-gray-100 rounded-xl px-3 py-2 pl-10"
                                />

                                <span className="absolute inset-y-0 left-3 flex items-center text-gray-500">
                                  {meta.currency ? (
                                    <SaudiRiyal className="size-4" />
                                  ) : (
                                    <Percent className="size-4" />
                                  )}
                                </span>
                              </div>
                            </FormControl>
                            <FormMessage className="min-h-5" />
                          </FormItem>
                        );
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {grouped.other.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-semibold">
                  {t("actions.other") || "Other"}
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {grouped.other.map((key) => (
                    <FormField
                      key={key}
                      name={key}
                      control={form.control}
                      render={({ field }) => {
                        const meta = getFieldMeta(key);
                        return (
                          <FormItem className="space-y-2 flex flex-col h-full">
                            <FormLabel className="text-gray-600">
                              {meta.label}
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                dir="ltr"
                                {...field}
                                className="border-none bg-gray-100 rounded-xl px-3 py-2"
                              />
                            </FormControl>
                            <FormMessage className="min-h-5" />
                          </FormItem>
                        );
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            <Button
              className="px-4 py-2 rounded-xl bg-brand-500 text-white"
              type="submit"
              disabled={mutation.isPending}
              isLoading={mutation.isPending}
            >
              {mutation.isPending ? t("actions.loading") : t("actions.save")}
            </Button>
          </Form>
        </FormProvider>
      )}
    </div>
  );
}
