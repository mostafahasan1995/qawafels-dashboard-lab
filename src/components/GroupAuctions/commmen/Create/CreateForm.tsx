import z from "zod";
import { GroupAuctionDetails } from "../../types";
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
import { DatePicker } from "@/components/common/DatePicker";
import { Button } from "@/components/ui/button";
import FileUpload from "@/components/form/form-elements/FileInputExample";
import { useCallback, useEffect, useState } from "react";
import { request } from "@/CubeFetcher";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import SelectWithSearch from "@/components/common/SelectWithSearch";
import { toast } from "react-toastify";
import { Input } from "@/components/ui/input";
import { useConfig } from "@/components/Config/configRequest";
import { useTranslation } from "react-i18next";
import { t } from "i18next";
import { SaudiRiyal } from "lucide-react";
import { GroupAuctionMapView } from "@/components/common/GroupAuctionMapView";
import TextEditor from "@/components/common/TextEditor";
import { parseMapCoordinate } from "@/lib/googleMaps/ensureGoogleMapsLoaded";

function normalizeAuctionTermsHtml(html: string | undefined): string | null {
  if (html == null) return null;
  const trimmed = html.trim();
  if (!trimmed) return null;
  const textOnly = trimmed
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u200c/g, "")
    .trim();
  if (!textOnly) return null;
  return trimmed;
}
const formSchema = z
  .object({
    state_id: z.string().min(1),
    country_id: z.string().min(1),
    auction_type: z.enum(["private", "public"]),
    animal_type: z.enum(["camel", "horse"]),
    sponsor_en: z.string().min(1),
    sponsor_ar: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    auction_terms_ar: z.string().optional(),
    auction_terms_en: z.string().optional(),
    participation_fee: z
      .number()
      .positive({ message: t("groupAuction.priceVal") })
      .or(z.string())
      .optional()
      .nullable(),
    normal_paddle_price: z
      .number()
      .positive({ message: t("groupAuction.priceVal") })
      .or(z.string())
      .optional()
      .nullable(),
    premium_paddle_price: z
      .number()
      .positive({ message: t("groupAuction.priceVal") })
      .or(z.string())
      .optional()
      .nullable(),
    premium_use_times: z
      .number()
      .positive()
      .or(z.string())
      .optional()
      .nullable(),
    timer: z
      .union([
        z.number().int().min(1).max(60),
        z.string().transform((val) => {
          const num = parseInt(val, 10);
          return isNaN(num) ? null : num;
        }),
        z.null(),
        z.undefined(),
      ])
      .nullable()
      .optional(),
    files: z.object({
      id: z.string().or(z.number()).optional().nullable(),
      url: z.string().min(1),
    }),
    subscription_start_date: z.string().nullable().optional(),
    subscription_end_date: z.string().nullable().optional(),
    lat: z.number().min(-90).max(90).nullable().optional(),
    lng: z.number().min(-180).max(180).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    const hasLat = data.lat != null && Number.isFinite(Number(data.lat));
    const hasLng = data.lng != null && Number.isFinite(Number(data.lng));
    if (hasLat !== hasLng) {
      const msg = t("groupAuction.mapBothCoords");
      ctx.addIssue({
        path: ["lat"],
        message: msg,
        code: z.ZodIssueCode.custom,
      });
      ctx.addIssue({
        path: ["lng"],
        message: msg,
        code: z.ZodIssueCode.custom,
      });
    }

    if (data.auction_type !== "public") return;

    const startEmpty =
      !data.subscription_start_date ||
      String(data.subscription_start_date).trim() === "";
    const endEmpty =
      !data.subscription_end_date ||
      String(data.subscription_end_date).trim() === "";

    if (startEmpty) {
      ctx.addIssue({
        path: ["subscription_start_date"],
        message: t("validation.required"),
        code: z.ZodIssueCode.custom,
      });
    }
    if (endEmpty) {
      ctx.addIssue({
        path: ["subscription_end_date"],
        message: t("validation.required"),
        code: z.ZodIssueCode.custom,
      });
    }
    if (startEmpty || endEmpty) return;

    const startDate = new Date(data.subscription_start_date!);
    const endDate = new Date(data.subscription_end_date!);

    if (endDate < startDate) {
      ctx.addIssue({
        path: ["subscription_end_date"],
        message: t("groupAuction.dateVal"),
        code: z.ZodIssueCode.custom,
      });
    }
  });

export default function CreateGroupAuctionForm({
  data,
  edit = false,
  animalType,
  auctionType,
  onClose,
}: {
  data?: GroupAuctionDetails;
  animalType?: "camel" | "horse";
  auctionType?: "private" | "public";
  edit?: boolean;
  onClose: () => void;
}) {
  const [imgLoading, setImgLoading] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      subscription_start_date: data?.subscription_start_date
        ? String(data.subscription_start_date).split("T")[0]
        : "",
      subscription_end_date: data?.subscription_end_date
        ? String(data.subscription_end_date).split("T")[0]
        : "",
      title: data?.title || "",
      country_id: "",
      state_id: "",
      description: data?.description || "",
      auction_terms_ar: data?.auction_terms_ar ?? "",
      auction_terms_en: data?.auction_terms_en ?? "",
      participation_fee:
        auctionType === "public"
          ? (data?.participation_fee ?? null)
          : undefined,
      auction_type: data?.auction_type || auctionType,
      animal_type: data?.animal_type || animalType,
      files: { url: data?.logo.url || "", id: data?.logo.id || null },
      sponsor_ar: data?.sponsor_ar || "",
      sponsor_en: data?.sponsor_en || "",
      normal_paddle_price: data?.normal_paddle_price || null,
      premium_paddle_price: data?.premium_paddle_price || null,
      premium_use_times: data?.premium_use_times || null,
      timer: data?.timer || null,
      lat: parseMapCoordinate(data?.lat ?? data?.latitude),
      lng: parseMapCoordinate(data?.lng ?? data?.longitude),
    },
  });
  const countries = useConfig({ countries: true });

  useEffect(() => {
    const countryId = countries?.data?.data?.countries.find(
      (c) => c.name === data?.country,
    )?.id;

    if (countryId) {
      form.setValue("country_id", String(countryId));
    }
  }, [countries.data?.data]);

  const countryId = form.watch("country_id");

  const states = useConfig({ states: true, country_id: countryId });

  useEffect(() => {
    if (!states.data?.data?.states) return;

    if (form.getFieldState("state_id").isDirty) return;

    const stateId = states.data.data.states.find(
      (s) => s.name === data?.state,
    )?.id;

    if (stateId) {
      form.setValue("state_id", String(stateId));
    }
  }, [states.data?.data?.states]);
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const handleMapPositionChange = useCallback(
    (la: number, ln: number) => {
      form.setValue("lat", la, { shouldValidate: true });
      form.setValue("lng", ln, { shouldValidate: true });
    },
    [form],
  );
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = edit
        ? await request(`/admin/group-auctions/${data?.id}`, {
            method: "PUT",
            body: { ...values },
          })
        : await request("/admin/group-auctions", {
            method: "POST",
            body: values,
          });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["auctions"] });
        onClose();
        toast.success(edit ? t("actions.updated") : t("actions.added"));
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const { subscription_start_date, subscription_end_date, ...rest } = values;

    const payload: any = { ...rest };
    const hasCoords =
      values.lat != null &&
      values.lng != null &&
      Number.isFinite(values.lat) &&
      Number.isFinite(values.lng);
    payload.lat = hasCoords ? values.lat : null;
    payload.lng = hasCoords ? values.lng : null;

    if (values.auction_type === "public") {
      if (subscription_start_date) {
        payload.subscription_start_date = subscription_start_date;
      }
      if (subscription_end_date) {
        payload.subscription_end_date = subscription_end_date;
      }
    }

    payload.files = [
      {
        collection_name: "logo",
        url: values.files?.url,
      },
    ];

    payload.auction_terms_ar = normalizeAuctionTermsHtml(values.auction_terms_ar);
    payload.auction_terms_en = normalizeAuctionTermsHtml(values.auction_terms_en);

    mutation.mutate(payload);
  }
  return (
    <>
      <>
        <div className=" overflow-auto">
          <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
            {edit ? t("auctions.edit") : t("auctions.create")}
          </h1>
        </div>
        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 gap-2">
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
                    <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />
            </div>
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
                  <span className="min-h-2 text-xs">
                    <FormMessage />
                  </span>
                </FormItem>
              )}
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 -mt-1 mb-1">
              {t("groupAuction.auctionTermsHint")}{" "}
              <span className="opacity-80">({t("create.optional")})</span>
            </p>
            <div className="grid grid-cols-1 gap-4">
              <FormField
                name="auction_terms_ar"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("groupAuction.auctionTermsAr")}
                    </FormLabel>
                    <FormControl>
                      <TextEditor
                        dir="rtl"
                        content={field.value ?? ""}
                        setContent={field.onChange}
                        className="w-full text-gray-800 dark:text-white"
                      />
                    </FormControl>
                    <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />
              <FormField
                name="auction_terms_en"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("groupAuction.auctionTermsEn")}
                    </FormLabel>
                    <FormControl>
                      <TextEditor
                        dir="ltr"
                        content={field.value ?? ""}
                        setContent={field.onChange}
                        className="w-full text-gray-800 dark:text-white"
                      />
                    </FormControl>
                    <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />
            </div>
            {/* <FormField
              name="video_url"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("auctionDetails.url")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                 <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                </FormItem>
              )}
            /> */}
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField
                name="sponsor_ar"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("auctionDetails.arSponser")}
                    </FormLabel>
                    <FormControl>
                      <input
                        className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                    </FormControl>
                    <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />
              <FormField
                name="sponsor_en"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("auctionDetails.enSponser")}
                    </FormLabel>
                    <FormControl>
                      <input
                        className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                    </FormControl>
                    <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />
            </div>
            <FormField
              name="files"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("auctionDetails.logo")}
                  </FormLabel>
                  <FormControl>
                    <div className="flex items-center justify-center">
                      <FileUpload
                        modelName="GroupAuction"
                        setValue={field.onChange}
                        collection="logo"
                        file={field.value}
                        onDelete={() =>
                          form.setValue("files", { id: null, url: "" })
                        }
                        onLoading={setImgLoading}
                        enableCrop={false}
                      />
                    </div>
                  </FormControl>
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.files?.url?.message}
                  </p>
                  <span className="min-h-2 text-xs">
                    <FormMessage />
                  </span>
                </FormItem>
              )}
            />

            <div className="grid sm:grid-cols-2 gap-4">
              {form.watch("auction_type") === "public" && (
                <>
                  <FormField
                    name="subscription_start_date"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="block text-gray-800 dark:text-white mb-1">
                          {t("auctionDetails.subStart")}
                        </FormLabel>
                        <FormControl>
                          <DatePicker
                            dates="after"
                            value={String(field.value)}
                            onChange={field.onChange}
                            className="w-full  px-3 py-3 h-full rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                          />
                        </FormControl>
                        <span className="min-h-2 text-xs">
                          <FormMessage />
                        </span>
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="subscription_end_date"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="block text-gray-800 dark:text-white mb-1">
                          {t("auctionDetails.subEnd")}
                        </FormLabel>
                        <FormControl>
                          <DatePicker
                            dates="after"
                            value={String(field.value)}
                            onChange={field.onChange}
                            className="w-full  px-3 py-3 h-full rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                          />
                        </FormControl>
                        <span className="min-h-2 text-xs">
                          <FormMessage />
                        </span>
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                name="country_id"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel> {t("commen.country")}</FormLabel>
                    <FormControl>
                      <SelectWithSearch
                        buttonClass="w-full bg-gray-100 border-none "
                        placeholder={t("commen.selectCountry")}
                        value={field.value || ""}
                        setValue={(value) => {
                          field.onChange(value);
                          form.setValue("state_id", "");
                        }}
                        items={countries.data?.data?.countries || []}
                        isLoading={countries.isFetching}
                      />
                    </FormControl>
                    <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />

              <FormField
                name="state_id"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel> {t("commen.state")}</FormLabel>
                    <FormControl>
                      <SelectWithSearch
                        buttonClass="w-full bg-gray-100 border-none "
                        placeholder={t("commen.selectState")}
                        value={field.value}
                        setValue={field.onChange}
                        items={states.data?.data?.states || []}
                        isLoading={states.isFetching}
                      />
                    </FormControl>
                    <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />

              <div className="sm:col-span-2 space-y-2">
                <div>
                  <FormLabel className="text-gray-800 dark:text-white">
                    {t("groupAuction.mapLocation")}
                  </FormLabel>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {t("groupAuction.mapClickHint")}
                  </p>
                </div>
                <GroupAuctionMapView
                  latitude={form.watch("lat")}
                  longitude={form.watch("lng")}
                  interactive
                  onPositionChange={handleMapPositionChange}
                  className="h-72 w-full"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {form.watch("lat") != null && form.watch("lng") != null
                      ? `${Number(form.watch("lat")).toFixed(6)}, ${Number(form.watch("lng")).toFixed(6)}`
                      : t("groupAuction.mapCoordinatesEmpty")}
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      form.setValue("lat", null, {
                        shouldValidate: true,
                      });
                      form.setValue("lng", null, {
                        shouldValidate: true,
                      });
                    }}
                  >
                    {t("groupAuction.clearMapLocation")}
                  </Button>
                </div>
                {(form.formState.errors.lat || form.formState.errors.lng) && (
                  <p className="text-sm text-red-500">
                    {form.formState.errors.lat?.message ||
                      form.formState.errors.lng?.message}
                  </p>
                )}
              </div>

              {form.getValues("auction_type") === "public" && (
                <FormField
                  name="participation_fee"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-gray-800 dark:text-white mb-1">
                        {t("auctionDetails.partPrice")}
                      </FormLabel>
                      <FormControl>
                        <div className="relative w-full">
                          <Input
                            type="number"
                            className="w-full pe-12 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                            value={field.value ?? ""}
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                          />
                          <span className="absolute end-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300">
                            <SaudiRiyal className="size-4" />
                          </span>
                        </div>
                      </FormControl>
                      <span className="min-h-2 text-xs">
                        <FormMessage />
                      </span>
                    </FormItem>
                  )}
                />
              )}
              <FormField
                name="normal_paddle_price"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("groupAuction.normal")}
                    </FormLabel>
                    <FormControl>
                      <div className="relative w-full">
                        <Input
                          type="number"
                          className="w-full pe-12 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                        <span className="absolute end-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300">
                          <SaudiRiyal className="size-4" />
                        </span>
                      </div>
                    </FormControl>
                    <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />
              <FormField
                name="premium_paddle_price"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("groupAuction.prem")}
                    </FormLabel>
                    <FormControl>
                      <div className="relative w-full">
                        <Input
                          type="number"
                          className="w-full pe-12 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                        <span className="absolute end-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300">
                          <SaudiRiyal className="size-4" />
                        </span>
                      </div>
                    </FormControl>
                    <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />
              <FormField
                name="premium_use_times"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("groupAuction.use")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <span className="min-h-2 text-xs">
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />
              <FormField
                name="timer"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("groupAuction.timer") || "Timer (minutes)"}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={60}
                        step={1}
                        placeholder={t("create.optional") + "..."}
                        className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        value={field.value ?? ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === "" ? null : Number(value));
                        }}
                        aria-label="Auction timer duration in minutes (1-60, optional)"
                      />
                    </FormControl>

                    <span className="min-h-2 text-xs">
                      <p className="text-gray-500 dark:text-gray-400">
                        {t("groupAuction.timerHelp")}
                      </p>
                      <FormMessage />
                    </span>
                  </FormItem>
                )}
              />
            </div>
            <div className="flex gap-3 mt-2">
              <Button
                className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
                type="submit"
                isLoading={mutation.isPending}
                disabled={imgLoading}
              >
                {t("actions.save")}
              </Button>
              <Button
                className="px-4 py-2 rounded-xl bg-gray-100 text-sm dark:bg-gray-500"
                variant={"secondary"}
                onClick={onClose}
              >
                {t("actions.cancel")}
              </Button>
            </div>
          </Form>
        </FormProvider>
      </>
    </>
  );
}
