import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "../../CubeFetcher";
import Form from "../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Button } from "../ui/button";
import { toast } from "react-toastify";
import { Banner } from "./Banner";
import ColorPicker from "../common/ColorPicker";
import TextEditor from "../common/TextEditor";
import { DatePicker } from "../common/DatePicker";
import { TimePicker } from "../common/TimePicker";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { ImageIcon, Palette } from "lucide-react";
import FileUpload from "../form/form-elements/FileInputExample";
import {
  bannersListQueryKey,
  joinCountdownEndAt,
  parseCountdownEndAt,
  splitCountdownEndAt,
  type BannerCategory,
} from "@/lib/banners";

const formSchema = z.object({
  ar_title: z.string().nonempty("الحقل مطلوب"),
  en_title: z.string().nonempty("الحقل مطلوب"),
  ar_body: z.string().nonempty("الحقل مطلوب"),
  en_body: z.string().nonempty("الحقل مطلوب"),
  color: z.string().nullable().optional(),
  ar_button_name: z.string().optional(),
  en_button_name: z.string().optional(),
  button_link: z.string().optional(),
  status: z.boolean().optional(),
  show_countdown: z.boolean(),
  countdown_date: z.string().optional(),
  countdown_time: z.string().optional(),
  mobile: z
    .object({
      id: z.string().optional().nullable(),
      url: z.string(),
    })
    .optional()
    .nullable(),
  web: z
    .object({
      id: z.string().optional().nullable(),
      url: z.string(),
    })
    .optional()
    .nullable(),
});

export interface CreateBannerProps {
  bannerCategory: BannerCategory;
  edit?: boolean;
  data?: Banner;
  onClose: () => void;
  onSuccess?: () => void;
  setIsLoading?: React.Dispatch<React.SetStateAction<boolean>>;
}
export default function CreateBannerForm({
  bannerCategory,
  edit,
  data,
  onClose,
  onSuccess,
  setIsLoading,
}: CreateBannerProps) {
  const countdown = splitCountdownEndAt(data?.countdown_end_at);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ar_title: data?.ar_title || "<span/>",
      en_title: data?.en_title || "<span/>",
      ar_body: data?.ar_body || "<span/>",
      en_body: data?.en_body || "<span/>",
      color: data?.color
        ? data?.color.startsWith("#")
          ? data.color
          : `#${data?.color}`
        : null,
      ar_button_name: data?.ar_button_name || "",
      en_button_name: data?.en_button_name || "",
      button_link: data?.button_link || "",
      status: data?.status || undefined,
      show_countdown: Boolean(data?.countdown_end_at),
      countdown_date: countdown.date,
      countdown_time: countdown.time || "00:00",
      mobile: data?.media_files.mobile
        ? {
            id: data.media_files.mobile.id
              ? String(data.media_files.mobile.id)
              : null,
            url: data.media_files.mobile.url ?? "",
          }
        : undefined,
      web: data?.media_files.web
        ? {
            id: data.media_files.web.id
              ? String(data.media_files.web.id)
              : null,
            url: data.media_files.web.url ?? "",
          }
        : undefined,
    },
  });
  const [isColor, setIsColor] = useState(false);

  const [imageLoading, setImageLoading] = useState(false);

  const showCountdown = form.watch("show_countdown");

  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      setIsLoading?.(true);

      const res = edit
        ? await request(`/admin/banners/${data?.id}`, {
            method: "POST",
            body: { _method: "put", ...values },
          })
        : await request("/admin/banners", {
            method: "POST",
            body: { ...values, category: bannerCategory },
          });

      if (res.success) {
        setIsLoading?.(false);
        queryClient.invalidateQueries({
          queryKey: bannersListQueryKey(bannerCategory),
        });
        onSuccess?.();
        toast.success(edit ? t("actions.updated") : t("actions.added"));
        onClose();
      }
      return res;
    },
    onError: (e: any) => {
      setIsLoading?.(false);
      if (e?.errors?.errors) toast.error(e.errors.errors);
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    let hasError = false;

    if (isColor) {
      if (!values.color) {
        form.setError("color", {
          type: "required",
          message: "اللون مطلوب",
        });
        hasError = true;
      }
    } else {
      if (!values.mobile?.url) {
        form.setError("mobile", {
          type: "required",
          message: "صورة الهاتف مطلوبة",
        });
        hasError = true;
      }

      if (!values.web?.url) {
        form.setError("web", {
          type: "required",
          message: "صورة الموقع مطلوبة",
        });
        hasError = true;
      }
    }

    const endAt = values.countdown_date
      ? joinCountdownEndAt(
          values.countdown_date,
          values.countdown_time || "00:00",
        )
      : undefined;
    // A timer saved earlier may already be over; only a newly picked end must be ahead
    const keepsSavedEndAt =
      Boolean(data?.countdown_end_at) &&
      values.countdown_date === countdown.date &&
      values.countdown_time === countdown.time;
    if (values.show_countdown && !keepsSavedEndAt) {
      const endDate = parseCountdownEndAt(endAt);
      if (!endAt) {
        form.setError("countdown_date", {
          type: "required",
          message: t("banners.countdown.dateRequired"),
        });
        hasError = true;
      } else if (!endDate || endDate <= new Date()) {
        form.setError("countdown_date", {
          type: "validate",
          message: t("banners.countdown.mustBeFuture"),
        });
        hasError = true;
      }
    }

    if (hasError) return;

    const payload: any = { ...values };
    const files: any = [];
    delete payload.mobile;
    delete payload.web;
    delete payload.show_countdown;
    delete payload.countdown_date;
    delete payload.countdown_time;
    if (values.show_countdown) {
      payload.countdown_end_at = endAt;
    } else if (data?.countdown_end_at) {
      // Switching the timer off clears the saved one
      payload.countdown_end_at = null;
    }

    if (!isColor) {
      delete payload.color;
      if (values.mobile?.url)
        files.push({ collection_name: "mobile", url: values.mobile.url });
      if (values.web?.url)
        files.push({ collection_name: "web", url: values.web.url });
      payload.files = files;
    }

    mutation.mutate(payload);
  }

  useEffect(() => {
    if (data?.color) setIsColor(true);
  }, [data]);
  return (
    <div className="">
      <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
        {edit ? t("banners.editTitle") : t("banners.addTitle")}
      </h1>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)} className="">
          <div className="space-y-6 ">
            <div className="grid sm:grid-cols-2 gap-3">
              <FormField
                name="ar_title"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mt-2">
                      {t("banners.arTitle")}
                    </FormLabel>
                    <FormControl>
                      <TextEditor
                        dir="rtl"
                        content={field.value}
                        setContent={field.onChange}
                        className="w-full px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="en_title"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mt-2">
                      {t("banners.enTitle")}
                    </FormLabel>
                    <FormControl>
                      <TextEditor
                        content={field.value}
                        setContent={field.onChange}
                        className="w-full px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="ar_body"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mt-2">
                      {t("banners.arDesc")}
                    </FormLabel>
                    <FormControl>
                      <TextEditor
                        dir="rtl"
                        content={field.value}
                        setContent={field.onChange}
                        className="w-full px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="en_body"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mt-2">
                      {t("banners.enDesc")}
                    </FormLabel>
                    <FormControl>
                      <TextEditor
                        content={field.value}
                        setContent={field.onChange}
                        className="w-full px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="ar_button_name"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mt-2">
                      {t("banners.arBtn")}
                    </FormLabel>
                    <FormControl>
                      <input
                        placeholder={t("create.optional")}
                        className="w-full px-3 py-2 rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="en_button_name"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mt-2">
                      {t("banners.enBtn")}
                    </FormLabel>
                    <FormControl>
                      <input
                        placeholder={t("create.optional")}
                        className="w-full px-3 py-2 rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="button_link"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mt-2">
                      {t("banners.btnLink")}
                    </FormLabel>
                    <FormControl>
                      <input
                        placeholder={t("create.optional")}
                        className="w-full px-3 py-2 rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex items-center gap-3 ms-5 mt-auto">
                <Button
                  type="button"
                  onClick={() => {
                    setIsColor(false);
                    form.setValue("color", null);
                  }}
                  className={`flex items-center gap-2 px-5 rounded-lg text-white transition-all
      bg-linear-to-r from-brand-500 to-camel
      ${!isColor ? "shadow-lg scale-105" : "opacity-70 hover:opacity-90"}`}
                >
                  <ImageIcon className="size-4" />
                  {t("banners.images")}
                </Button>

                <Button
                  type="button"
                  onClick={() => {
                    setIsColor(true);
                    form.setValue(
                      "color",
                      data?.color
                        ? data?.color.startsWith("#")
                          ? data?.color
                          : `#${data?.color}`
                        : null,
                    );
                  }}
                  className={`flex items-center gap-2 px-5 rounded-lg text-white transition-all
      bg-linear-to-r from-tia-maria to-apache
      ${isColor ? "shadow-lg scale-105" : "opacity-70 hover:opacity-90"}`}
                >
                  <Palette className="size-4" />
                  {t("banners.colors")}
                </Button>
              </div>
              {isColor && (
                <FormField
                  name="color"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-gray-800 dark:text-white mt-2">
                        {t("banners.Bcolor")}
                      </FormLabel>
                      <FormControl>
                        <ColorPicker
                          color={field.value ?? "#166943"}
                          setColor={field.onChange}
                          className="z-9999999 space-y-2 w-auto "
                        >
                          <Button
                            className={`w-full bg-gray-100  border-0`}
                            style={{
                              backgroundColor: field.value ?? "#166943",
                              color:
                                field.value === "#ffffff" ? "black" : "white",
                            }}
                            variant={"outline"}
                          />
                        </ColorPicker>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              {!isColor && (
                <FormField
                  name="mobile"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-2 justify-start mb-1">
                        <FormLabel className="block text-gray-800 dark:text-white ">
                          {t("banners.mobileImage")}
                        </FormLabel>
                        <span className="text-gray-400 text-sm" dir="ltr">
                          {t("banners.mobileDims")}
                        </span>
                      </div>

                      <FormControl>
                        <div className="flex items-center justify-center">
                          <FileUpload
                            modelName="Banner"
                            setValue={field.onChange}
                            collection="mobile"
                            file={field.value ?? { id: null, url: "" }}
                            onDelete={() =>
                              form.setValue("mobile", { id: null, url: "" })
                            }
                            onLoading={setImageLoading}
                            enableCrop={false}
                          />
                        </div>
                      </FormControl>
                      <p className="text-red-500 text-sm mt-1">
                        {form.formState.errors.mobile?.url?.message}
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              {!isColor && (
                <FormField
                  name="web"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-2 justify-start mb-1">
                        <FormLabel className="block text-gray-800 dark:text-white ">
                          {t("banners.webImage")}
                        </FormLabel>
                        <span className="text-gray-400 text-sm" dir="ltr">
                          {t("banners.webDims")}
                        </span>
                      </div>
                      <FormControl>
                        <div className="flex items-center justify-center">
                          <FileUpload
                            modelName="Banner"
                            setValue={field.onChange}
                            collection="web"
                            file={field.value ?? { id: null, url: "" }}
                            onDelete={() =>
                              form.setValue("web", { id: null, url: "" })
                            }
                            onLoading={setImageLoading}
                            enableCrop={false}
                          />
                        </div>
                      </FormControl>
                      <p className="text-red-500 text-sm mt-1">
                        {form.formState.errors.mobile?.url?.message}
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <FormField
                name="status"
                control={form.control}
                render={({ field }) => (
                  <FormItem className="flex items-center justify-start gap-3">
                    <FormControl>
                      <div className="flex items-center justify-start gap-3 py-2 mt-2">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={!!field.value}
                            onChange={(e) =>
                              form.setValue("status", e.target.checked)
                            }
                          />

                          <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-brand-500 transition-all"></div>

                          <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transform peer-checked:translate-x-5 transition-all"></div>
                        </label>
                      </div>
                    </FormControl>
                    <FormLabel className="block text-gray-800 dark:text-white mt-2 text-base">
                      {t("banners.isActive")}
                    </FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="show_countdown"
                control={form.control}
                render={({ field }) => (
                  <FormItem className="flex items-center justify-start gap-3">
                    <FormControl>
                      <div className="flex items-center justify-start gap-3 py-2 mt-2">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={!!field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                          />

                          <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-brand-500 transition-all"></div>

                          <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transform peer-checked:translate-x-5 transition-all"></div>
                        </label>
                      </div>
                    </FormControl>
                    <FormLabel className="block text-gray-800 dark:text-white mt-2 text-base">
                      {t("banners.countdown.show")}
                    </FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {showCountdown && (
              <div className="grid sm:grid-cols-2 gap-3">
                <FormField
                  name="countdown_date"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-gray-800 dark:text-white mt-2">
                        {t("banners.countdown.date")}
                      </FormLabel>
                      <FormControl>
                        <DatePicker
                          dates="after"
                          value={field.value}
                          onChange={field.onChange}
                          className="w-full px-3 py-3 h-full rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="countdown_time"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-gray-800 dark:text-white mt-2">
                        {t("banners.countdown.time")}
                      </FormLabel>
                      <FormControl>
                        <TimePicker
                          value={field.value}
                          onChange={field.onChange}
                          removeSec
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <div className="flex gap-3 mt-2">
              <Button
                className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
                type="submit"
                isLoading={mutation.isPending}
                disabled={mutation.isPending || imageLoading}
              >
                {t("actions.save")}
              </Button>
              <Button
                className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
                variant={"secondary"}
                type="button"
                onClick={onClose}
              >
                {t("actions.cancel")}
              </Button>
            </div>
          </div>
        </Form>
      </FormProvider>
    </div>
  );
}
