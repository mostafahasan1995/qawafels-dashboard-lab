"use client";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { Country, State, TransportService } from "./types";
import {
  extractLogoMediaFile,
  resolveDisplayUrl,
  transportEditSyncFingerprint,
} from "@/lib/mediaResolution";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import FileUpload from "../form/form-elements/FileInputExample";
import SelectWithSearch from "../common/SelectWithSearch";
import { useCallback, useEffect, useMemo } from "react";
import { t } from "i18next";
import { PhoneInput } from "../common/PhoneInput";
import { parsePhoneNumber } from "react-phone-number-input";
import { Textarea } from "../ui/textarea";
import { GroupAuctionMapView } from "../common/GroupAuctionMapView";
import { parseMapCoordinate } from "@/lib/googleMaps/ensureGoogleMapsLoaded";

const formSchema = z
  .object({
    company_name: z.string().min(1),
    description: z.string().optional(),
    category: z.string().min(1),
    transport_type: z.string().min(1),
    phone_number: z.string().min(1),
    whatsapp_number: z.string().min(1),
    country_id: z.string().min(1),
    state_id: z.string().min(1),
    lat: z.number().min(-90).max(90).nullable().optional(),
    lng: z.number().min(-180).max(180).nullable().optional(),
    files: z.array(
      z.object({
        id: z.string().nullable().optional(),
        url: z.string().min(1),
      }),
    ),
  })
  .superRefine((data, ctx) => {
    const hasLat = data.lat != null && Number.isFinite(Number(data.lat));
    const hasLng = data.lng != null && Number.isFinite(Number(data.lng));
    if (!hasLat || !hasLng) {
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
  });

export interface CreateTransportProps {
  edit?: boolean;
  data?: TransportService;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CreateTransportForm({
  edit,
  data,
  onClose,
  onSuccess,
}: CreateTransportProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      company_name: data?.company_name || "",
      description: data?.description ?? "",
      category: data?.category || "",
      transport_type: data?.transport_type || "",
      phone_number: data?.phone_number || "",
      whatsapp_number: data?.whatsapp_number || "",
      country_id: "",
      state_id: "",
      lat: parseMapCoordinate(data?.lat),
      lng: parseMapCoordinate(data?.lng),
      files: (() => {
        const logo =
          data?.media_files != null
            ? extractLogoMediaFile(data.media_files, "logo")
            : null;
        return logo
          ? [{ id: logo.id, url: logo.url }]
          : [{ id: null, url: "" }];
      })(),
    },
  });

  const editPayloadSyncKey = useMemo(
    () => (edit && data ? transportEditSyncFingerprint(data) : ""),
    [edit, data],
  );

  useEffect(() => {
    if (!edit || !data) return;
    const logo =
      data.media_files != null
        ? extractLogoMediaFile(data.media_files, "logo")
        : null;
    form.reset({
      company_name: data.company_name || "",
      description: data.description ?? "",
      category: data.category || "",
      transport_type: data.transport_type || "",
      phone_number: data.phone_number || "",
      whatsapp_number: data.whatsapp_number || "",
      country_id: form.getValues("country_id"),
      state_id: form.getValues("state_id"),
      lat: parseMapCoordinate(data.lat),
      lng: parseMapCoordinate(data.lng),
      files: logo
        ? [{ id: logo.id, url: logo.url }]
        : [{ id: null, url: "" }],
    });
  }, [edit, editPayloadSyncKey]);

  const countriesQuery = useQuery({
    queryKey: ["config", "transport", "countries"],
    queryFn: () =>
      request<{ countries: Country[] }>(
        "/admin/config/reference-data?countries=1",
      ),
  });

  useEffect(() => {
    if (
      !edit ||
      !countriesQuery.data?.data ||
      !data?.country ||
      String(form.getValues("country_id") || "").length > 0
    )
      return;

    const id = countriesQuery.data.data.countries.find(
      (item) => item.name === data.country,
    )?.id;

    if (id) form.setValue("country_id", String(id));
  }, [edit, countriesQuery.data, data, form]);

  const countryId = form.watch("country_id");
  const statesQuery = useQuery({
    queryKey: ["config", "transport", "states", countryId],
    queryFn: () =>
      request<{ states: State[] }>(
        `/admin/config/reference-data?country_id=${countryId}&states=1`,
      ),
    enabled: !!countryId,
  });

  useEffect(() => {
    if (
      !edit ||
      !statesQuery.data?.data ||
      !data?.state ||
      String(form.getValues("state_id") || "").length > 0
    )
      return;

    const id = statesQuery.data.data.states.find(
      (item) => item.name === data.state,
    )?.id;

    if (id) form.setValue("state_id", String(id));
  }, [edit, statesQuery.data, data, form]);

  const queryClient = useQueryClient();
  const normalizePhone = (value: string) => {
    if (!value?.trim()) return value;
    try {
      const parsed = parsePhoneNumber(value.replace(/\s+/g, ""));
      const formatted = parsed?.format("E.164") ?? value;
      return formatted.replace(/\s+/g, "");
    } catch {
      return value.replace(/\s+/g, "");
    }
  };

  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const { country_id: _c, files, lat, lng, ...rest } = values;
      const body = {
        ...rest,
        phone_number: normalizePhone(rest.phone_number),
        whatsapp_number: normalizePhone(rest.whatsapp_number),
        lat,
        lng,
        files: [
          {
            collection_name: "logo",
            url: files[0].url,
          },
        ],
      };

      if (edit && data?.id) {
        return request(`/admin/transport-services/${data.id}`, {
          method: "PUT",
          body,
        });
      }
      return request("/admin/transport-services", { method: "POST", body });
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const res = await mutation.mutateAsync(values);
      if (res.success !== false) {
        onSuccess?.();
        queryClient.invalidateQueries({ queryKey: ["trasportations"] });
        toast.success(edit ? t("actions.updated") : t("actions.added"));
        onClose();
      }
    } catch (e: any) {
      if (e?.errors?.errors) toast.error(e.errors.errors);
    }
  }

  const handleMapPositionChange = useCallback(
    (la: number, ln: number) => {
      form.setValue("lat", la, { shouldValidate: true });
      form.setValue("lng", ln, { shouldValidate: true });
    },
    [form],
  );

  const lan = localStorage.getItem("language");

  return (
    <div className="">
      <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
        {edit ? t("transport.editTitle") : t("transport.addTitle")}
      </h1>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <FormField
              name="files.0"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("home.logo")}
                  </FormLabel>
                  <FormControl>
                    <FileUpload
                      modelName="TransportService"
                      setValue={field.onChange}
                      collection="logo"
                      file={{
                        ...field.value,
                        url:
                          resolveDisplayUrl(field.value?.url) ??
                          field.value?.url ??
                          "",
                      }}
                      onDelete={() =>
                        form.setValue("files.0", { id: null, url: "" })
                      }
                    />
                  </FormControl>
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.files?.[0]?.url?.message}
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="company_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("transport.compName")}
                  </FormLabel>

                  <FormControl>
                    <input
                      className="w-full  px-3 py-2  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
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
                    {t("transport.description")}
                  </FormLabel>

                  <FormControl>
                    <Textarea
                      className="min-h-[100px] w-full rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50"
                      {...field}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="phone_number"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("owner.phone")}
                  </FormLabel>

                  <FormControl>
                    <PhoneInput {...field} international defaultCountry="SA" />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="whatsapp_number"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("vet.whatsNum")}
                  </FormLabel>

                  <FormControl>
                    <PhoneInput {...field} international defaultCountry="SA" />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="category"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("transport.cat")}
                  </FormLabel>

                  <FormControl>
                    <Select
                      dir={lan === "ar" ? "rtl" : "ltr"}
                      value={field.value}
                      onValueChange={(value) =>
                        form.setValue("category", value as "camel" | "horse")
                      }
                    >
                      <SelectTrigger className="w-full  bg-gray-100 border-none ">
                        <SelectValue placeholder={t("transport.selectCat")} />
                      </SelectTrigger>

                      <SelectContent className="z-9999999  space-x-2  text-sm">
                        <SelectItem value="camel">
                          {t("transport.camels")}{" "}
                        </SelectItem>

                        <SelectItem value="horse">
                          {t("transport.horses")}{" "}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="transport_type"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("transport.tranType")}
                  </FormLabel>

                  <FormControl>
                    <Select
                      dir={lan === "ar" ? "rtl" : "ltr"}
                      value={field.value}
                      onValueChange={(value) =>
                        form.setValue(
                          "transport_type",

                          value as
                            | "internal"
                            | "external"
                            | "internal_external",
                        )
                      }
                    >
                      <SelectTrigger className="w-full  bg-gray-100 border-none ">
                        <SelectValue
                          placeholder={t("transport.selectTranType")}
                        />
                      </SelectTrigger>

                      <SelectContent className="z-9999999  space-x-2  text-sm">
                        <SelectItem value="internal">
                          {t("transport.internal")}
                        </SelectItem>

                        <SelectItem value="external">
                          {t("transport.external")}
                        </SelectItem>

                        <SelectItem value="internal_external">
                          {t("transport.internal_external")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="country_id"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("create.country")}
                  </FormLabel>

                  <FormControl>
                    <SelectWithSearch
                      placeholder={t("create.selectCountry")}
                      value={field.value}
                      setValue={(v) => {
                        field.onChange(v);

                        form.setValue("state_id", "");
                      }}
                      items={countriesQuery.data?.data?.countries || []}
                      className="max-h-60"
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
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("create.state")}
                  </FormLabel>

                  <FormControl>
                    <SelectWithSearch
                      placeholder={t("create.selectState")}
                      value={field.value}
                      setValue={field.onChange}
                      items={statesQuery.data?.data?.states || []}
                      className="max-h-60"
                      isLoading={statesQuery.isPending}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="sm:col-span-2 space-y-2">
              <FormLabel className="text-gray-800 dark:text-white">
                {t("groupAuction.mapLocation")}
              </FormLabel>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {t("groupAuction.mapClickHint")}
              </p>

              <GroupAuctionMapView
                latitude={form.watch("lat")}
                longitude={form.watch("lng")}
                interactive
                onPositionChange={handleMapPositionChange}
                className="h-64 w-full"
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
                    form.setValue("lat", null, { shouldValidate: true });

                    form.setValue("lng", null, { shouldValidate: true });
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

            <div className="flex gap-3 mt-2">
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