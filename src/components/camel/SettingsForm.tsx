import { useEffect, useMemo } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { t } from "i18next";
import { SaudiRiyal } from "lucide-react";
import z from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Form from "../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { dirtyValues } from "@/lib/utils";

type FeesSettings = {
  id: string;
  animal_type: string;
  key: string;
  value: string;
};

const formSchema = z.object({
  auction_listing_fee: z.string(t("create.required")),
  auctioneer_fee: z.string(t("create.required")),
  buyer_commission_percentage: z.string(t("create.required")),
  offer_listing_fee: z.string(t("create.required")),
});

const CamelSettingsForm = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["fees", "camel"],
    queryFn: () =>
      request<FeesSettings[]>("/admin/fees-settings?animal_type=camel"),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const feeMap = useMemo(() => {
    if (!data?.data) return {};

    return data.data.reduce(
      (acc: Record<string, string>, item: FeesSettings) => {
        acc[item.key] = item.id;
        return acc;
      },
      {},
    );
  }, [data]);

  /* -------------------- Fill form values -------------------- */
  useEffect(() => {
    if (!data?.data) return;

    const getValue = (key: string) =>
      data.data?.find((item) => item.key === key)?.value ?? "";

    form.setValue(
      "auction_listing_fee",
      String(getValue("auction_listing_fee")),
    );
    form.setValue("auctioneer_fee", String(getValue("auctioneer_fee")));
    form.setValue(
      "buyer_commission_percentage",
      String(getValue("buyer_commission_percentage")),
    );
    form.setValue("offer_listing_fee", String(getValue("offer_listing_fee")));
  }, [data, form]);

  /* -------------------- Mutation -------------------- */
  const mutation = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: number }) => {
      return request(`/admin/fees-settings/${id}`, {
        method: "PUT",
        body: { value },
      });
    },
  });

  /* -------------------- Submit -------------------- */
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const changedValues = dirtyValues(form.formState.dirtyFields, values);

    const entries = Object.entries(changedValues);
    if (!entries.length) return;

    await Promise.all(
      entries.map(([key, value]) => {
        const id = feeMap[key];
        if (!id) return Promise.resolve();

        return mutation.mutateAsync({
          id,
          value: Number(value),
        });
      }),
    );

    form.reset(values);
  }

  /* -------------------- UI -------------------- */
  return (
    <div className="bg-white space-y-4">
      {isLoading && (
        <div className="text-center py-4 text-gray-500">
          جاري تحميل البيانات...
        </div>
      )}

      {!isLoading && (
        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Offer Section */}
            <div className="space-y-4">
              <h2 className="font-semibold">{t("platSettings.offer")}</h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <FormField
                  name="offer_listing_fee"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="space-y-2 flex flex-col h-full">
                      <FormLabel className="text-gray-600 flex gap-1">
                        {t("platSettings.addOffer")}
                        <SaudiRiyal className="size-4" />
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
                  )}
                />

                <FormField
                  name="buyer_commission_percentage"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="space-y-2 flex flex-col h-full">
                      <FormLabel className="text-gray-600">
                        {t("platSettings.buyer")}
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
                  )}
                />
              </div>
            </div>

            {/* Auction Section */}
            <div className="space-y-4">
              <h2 className="font-semibold">{t("platSettings.auction")}</h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <FormField
                  name="auction_listing_fee"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="space-y-2 flex flex-col h-full">
                      <FormLabel className="text-gray-600 flex gap-1">
                        {t("platSettings.addAuction")}
                        <SaudiRiyal className="size-4" />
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
                  )}
                />

                <FormField
                  name="auctioneer_fee"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="space-y-2 flex flex-col h-full">
                      <FormLabel className="text-gray-600 flex gap-1">
                        {t("platSettings.padd")}
                        <SaudiRiyal className="size-4" />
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
                  )}
                />
              </div>
            </div>

            {/* Save Button */}
            <Button
              className="px-4 py-2 rounded-xl bg-brand-500 text-white"
              type="submit"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? t("actions.loading") : t("actions.save")}
            </Button>
          </Form>
        </FormProvider>
      )}
    </div>
  );
};

export default CamelSettingsForm;
