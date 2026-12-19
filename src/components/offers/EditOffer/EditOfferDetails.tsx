import CreateModal from "@/components/common/CreateModal";
import { OfferDetails } from "../types";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { Country, State } from "@/components/transportations/types";
import { toast } from "react-toastify";
import SelectWithSearch from "@/components/common/SelectWithSearch";
import { useTranslation } from "react-i18next";
import { SaudiRiyal } from "lucide-react";
import { parseMoneyValue } from "@/utils/money";

const formSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  price: z.string(),
  // deposit: z.string().min(1),
  country_id: z.string().min(1),
  state_id: z.string().min(1),
});

/** Anything but Latin or Arabic digits, "." and "," (thousands separator). */
const NON_PRICE_CHARACTERS = /[^\d٠-٩۰-۹.,]/g;

/** Returns the i18n key for what is wrong with a typed price, if anything. */
function getPriceError(value: string): string | undefined {
  const normalized = value.replace(/[\s,]/g, "");
  if (!normalized) return "create.required";
  const price = parseMoneyValue(normalized);
  if (price === undefined) return "validation.invalid_number";
  if (price <= 0) return "errors.negative_price";
  if ((normalized.split(".")[1] ?? "").length > 2) {
    return "errors.price_decimals";
  }
  return undefined;
}

export default function EditOfferDetails({ offer }: { offer?: OfferDetails }) {
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: offer?.title,
      description: offer?.description,
      price: String(offer?.price ?? ""),
      // deposit: offer?.deposit,
      country_id: "",
      state_id: "",
    },
  });

  const countriesQuery = useQuery({
    queryKey: ["countries"],
    queryFn: () =>
      request<{ countries: Country[] }>(
        `/admin/config/reference-data?countries=1`,
      ),
  });

  useEffect(() => {
    if (
      !countriesQuery.data?.data?.countries ||
      form.getFieldState("country_id").isDirty
    )
      return;

    const countryId = countriesQuery.data.data.countries.find(
      (c) => c.name === offer?.country,
    )?.id;

    if (countryId) {
      form.setValue("country_id", String(countryId));
    }
  }, [countriesQuery.data?.data]);

  const countryId = form.watch("country_id");

  const statesQuery = useQuery({
    queryKey: ["states", countryId],
    queryFn: () =>
      request<{ states: State[] }>(
        `/admin/config/reference-data?states=1&country_id=${countryId}`,
      ),
    enabled: !!countryId,
  });

  useEffect(() => {
    if (!statesQuery.data?.data?.states) return;

    if (form.getFieldState("state_id").isDirty) return;

    const stateId = statesQuery.data.data.states.find(
      (s) => s.name === offer?.state,
    )?.id;

    if (stateId) {
      form.setValue("state_id", String(stateId));
    }
  }, [statesQuery.data?.data]);

  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await request(`/admin/offers/${offer?.id}`, {
        method: "POST",
        body: {
          _method: "put",
          ...values,
        },
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["offers", offer?.id] });
        toast.success(t("actions.updated"));
        setIsOpen(false);
      }
      return res;
    },
    onError: (e: any) => {
      if (e?.errors?.errors) toast.error(e.errors.errors);
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const priceError = getPriceError(values.price);
    if (priceError) {
      form.setError("price", {
        type: "manual",
        message: t(priceError),
      });
      return;
    }
    // if (Number(values.deposit) < 0) {
    //   form.setError("deposit", {
    //     type: "manual",
    //     message: t("groupAuction.priceVal"),
    //   });
    //   return;
    // }
    // if (Number(values.price) < Number(values.deposit)) {
    //   form.setError("deposit", {
    //     type: "manual",
    //     message: t("errors.deposit"),
    //   });
    //   return;
    // }
    // Send a plain number; the API's formatted "20,000.00" is not numeric
    mutation.mutate({
      ...values,
      price: String(parseMoneyValue(values.price)),
    });
  }

  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant={"ghost"}
          className="text-brand-500 text-base px-3 py-2 hover:text-success-700 rounded-md hover:underline"
        >
          {t("actions.edit")}
        </Button>
      }
    >
      <div className="overflow-auto">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
          {t("offers.details")}
        </h1>
      </div>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-4">
            <FormField
              name="title"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("auctionDetails.title")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="description"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("auctionDetails.desc")}
                  </FormLabel>
                  <FormControl>
                    <textarea
                      className="w-full min-h-12 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="price"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("offers.price")}
                  </FormLabel>
                  <FormControl>
                    <div className="relative w-full">
                      <input
                        inputMode="decimal"
                        className="w-full pe-12 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value.replace(NON_PRICE_CHARACTERS, ""),
                          )
                        }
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
            {/* <FormField
              name="deposit"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("offers.deposit")}
                  </FormLabel>
                  <FormControl>
                    <div className="relative w-full">
                      <input
                        className="w-full pe-12 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                      <span className="absolute end-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300">
                        <SaudiRiyal className="size-4" />
                      </span>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            /> */}

            <FormField
              name="country_id"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel> {t("create.country")}</FormLabel>
                  <FormControl>
                    <SelectWithSearch
                      placeholder={t("create.selectCountry")}
                      value={field.value}
                      setValue={field.onChange}
                      items={countriesQuery.data?.data?.countries || []}
                      isLoading={countriesQuery.isPending}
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
                  <FormLabel>{t("create.state")} </FormLabel>
                  <FormControl>
                    <SelectWithSearch
                      placeholder={t("create.selectState")}
                      value={field.value}
                      setValue={field.onChange}
                      items={statesQuery.data?.data?.states || []}
                      isLoading={statesQuery.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex gap-3 mt-3">
            <Button
              className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
              type="submit"
              isLoading={mutation.isPending}
            >
              {t("actions.save")}
            </Button>
            <Button
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm dark:bg-gray-500"
              variant={"secondary"}
              onClick={() => setIsOpen(false)}
            >
              {t("actions.cancel")}
            </Button>
          </div>
        </Form>
      </FormProvider>
    </CreateModal>
  );
}
