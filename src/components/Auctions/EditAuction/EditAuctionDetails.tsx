import CreateModal from "@/components/common/CreateModal";
import { IAuctionDetails } from "../types";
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
import { DatePicker } from "@/components/common/DatePicker";
import { TimePicker } from "@/components/common/TimePicker";
import { t } from "i18next";
import { SaudiRiyal } from "lucide-react";
import { parseMoneyValue } from "@/utils/money";

const formSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  auction_start_time: z.string().min(1),
  auction_end_time: z.string().nullable().optional(),
  country_id: z.string().min(1),
  state_id: z.string().min(1),
  starting_price: z.string().refine((val) => {
    if (!val) return true;
    const num = parseMoneyValue(val);
    return num !== undefined && num > 0;
  }, t("errors.negative_price")),
  market_entry_price: z
    .string()
    .optional()
    .nullable()
    .refine((val) => {
      if (!val) return true;
      const num = parseMoneyValue(val);
      return num !== undefined && num > 0;
    }, t("errors.negative_price")),
  auctionStartTime: z.string().min(1),
  auctionEndTime: z.string().nullable().optional(),
});

export default function EditAuctionDetails({
  auction,
}: {
  auction?: IAuctionDetails;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: auction?.title || "",
      description: auction?.description || "",
      auction_start_time: auction?.auction_start_time
        ? String(auction.auction_start_time).split(" ")[0].split("-").join("-")
        : "",
      auctionStartTime: auction?.auction_start_time
        ? String(auction.auction_start_time).split(" ")[1]
        : "",
      auction_end_time: auction?.auction_end_time
        ? String(auction.auction_end_time).split(" ")[0].split("-").join("-")
        : "",
      auctionEndTime: auction?.auction_end_time
        ? String(auction.auction_end_time).split(" ")[1]
        : "",
      country_id: "",
      state_id: "",
      starting_price: auction?.starting_price,
      market_entry_price: auction?.market_entry_price,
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
      (c) => c.name === auction?.country,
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
      (s) => s.name === auction?.state,
    )?.id;

    if (stateId) {
      form.setValue("state_id", String(stateId));
    }
  }, [statesQuery.data?.data]);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await request(`/admin/auctions/${auction?.id}`, {
        method: "POST",
        body: {
          _method: "put",
          ...values,
        },
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["auctions", auction?.id] });
        toast.success(t("actions.updated"));
        setIsOpen(false);
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (auction?.auction_type === "live")
      if (values.starting_price && values.market_entry_price) {
        const start = parseMoneyValue(values.starting_price);
        const entry = parseMoneyValue(values.market_entry_price);
        if (
          start !== undefined &&
          entry !== undefined &&
          start >= entry
        ) {
          form.setError("market_entry_price", {
            type: "manual",
            message: t("errors.market_start"),
          });
          return;
        }
      }
    const startCheck = parseMoneyValue(values.starting_price);
    if (startCheck !== undefined && startCheck < 0) {
      form.setError("starting_price", {
        type: "manual",
        message: t("groupAuction.priceVal"),
      });
      return;
    }
    const {
      auction_start_time,
      auctionStartTime,
      auctionEndTime,
      auction_end_time,
      market_entry_price,
      ...rest
    } = values;

    const payload: any = { ...rest };

    // Only include auction_end_time if auction type is "electronic"
    if (auction?.auction_type === "electronic" && values.auction_end_time) {
      payload.auction_end_time = `${values.auction_end_time} ${values.auctionEndTime}`;
    }
    if (auction?.auction_type === "live" && values.market_entry_price) {
      payload.market_entry_price = values.market_entry_price;
    }
    payload.auction_start_time = `${values.auction_start_time} ${values.auctionStartTime}`;
    console.log(payload);
    mutation.mutate(payload);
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
          {t("auctionDetails.pageTitle")}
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
              name="starting_price"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("auctionDetails.startingPrice")}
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
            />
            {auction?.auction_type === "live" && (
              <FormField
                name="market_entry_price"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("auctionDetails.enteryPrice")}
                    </FormLabel>
                    <FormControl>
                      <div className="relative w-full">
                        <input
                          className="w-full pe-12 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                          {...field}
                          value={field.value ?? ""}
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
            <FormField
              name="auction_start_time"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("auctionDetails.startDate")}
                  </FormLabel>
                  <FormControl>
                    <DatePicker
                      dates="after"
                      value={field.value}
                      onChange={field.onChange}
                      className="w-full  px-3 py-3 h-full rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="auctionStartTime"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("auctionDetails.startTime")}
                  </FormLabel>
                  <FormControl>
                    <TimePicker {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {auction?.auction_type === "electronic" && (
              <FormField
                name="auction_end_time"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("auctionDetails.endDate")}
                    </FormLabel>
                    <FormControl>
                      <DatePicker
                        dates="after"
                        value={field.value}
                        onChange={field.onChange}
                        className="w-full  px-3 py-3 h-full rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {auction?.auction_type === "electronic" && (
              <FormField
                name="auctionEndTime"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("auctionDetails.endTime")}
                    </FormLabel>
                    <FormControl>
                      <TimePicker {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              name="country_id"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel> {t("create.country")}</FormLabel>
                  <FormControl>
                    <SelectWithSearch
                      buttonClass="w-full bg-gray-100 border-none"
                      placeholder={t("commen.selectCountry")}
                      value={field.value}
                      setValue={field.onChange}
                      items={countriesQuery.data?.data?.countries || []}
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
                  <FormLabel> {t("create.state")}</FormLabel>
                  <FormControl>
                    <SelectWithSearch
                      buttonClass="w-full bg-gray-100 border-none"
                      placeholder={t("commen.selectState")}
                      value={field.value}
                      setValue={field.onChange}
                      items={statesQuery.data?.data?.states || []}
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
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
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
