"use client";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, useFieldArray } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import Form from "../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import FileUpload from "../form/form-elements/FileInputExample";
import {
  Product,
  ProductType,
  parseProductPriceToNumber,
  productPriceForInput,
} from "./types";
import SelectWithSearch from "../common/SelectWithSearch";
import CreateProductType from "./CreateProductType";
import { PhoneInput } from "../common/PhoneInput";
import { SaudiRiyal, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo } from "react";
import { GroupAuctionMapView } from "../common/GroupAuctionMapView";
import { parseMapCoordinate } from "@/lib/googleMaps/ensureGoogleMapsLoaded";
import { t } from "i18next";
import {
  productEditSyncFingerprint,
  productImagesForForm,
  resolveDisplayUrl,
} from "@/lib/mediaResolution";

const formSchema = z
  .object({
    provider_name: z.string().min(1),
    name: z.string().min(1),
    category: z.string().min(1),
    phone_number: z.string().min(1),
    whatsapp_number: z.string().min(1),
    product_type_id: z.string().min(1),
    price: z.string().min(1),
    description: z.string().min(1),
    lat: z.number().min(-90).max(90).nullable().optional(),
    lng: z.number().min(-180).max(180).nullable().optional(),
    files: z.array(
      z.object({
        id: z.string().nullable().optional(),
        url: z.string().optional().nullable(),
      }),
    ),
  })
  .superRefine((data, ctx) => {
    const hasLat = data.lat != null && Number.isFinite(Number(data.lat));
    const hasLng = data.lng != null && Number.isFinite(Number(data.lng));
    if (hasLat !== hasLng) {
      const msg = t("groupAuction.mapBothCoords");
      ctx.addIssue({ path: ["lat"], message: msg, code: z.ZodIssueCode.custom });
      ctx.addIssue({ path: ["lng"], message: msg, code: z.ZodIssueCode.custom });
    }
    const hasFile = data.files.some((f) => Boolean(f.url?.trim()));
    if (!hasFile) {
      ctx.addIssue({
        path: ["files", 0, "url"],
        message: t("validation.required"),
        code: z.ZodIssueCode.custom,
      });
    }
  });

export interface CreateProductProps {
  edit?: boolean;
  data?: Product;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CreateProductForm({
  edit,
  data,
  onClose,
  onSuccess,
}: CreateProductProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      provider_name: data?.provider_name || "",
      name: data?.name || "",
      category: data?.category || "",
      phone_number: data?.phone_number || "",
      whatsapp_number: data?.whatsapp_number || "",
      price: productPriceForInput(data?.price),
      description: data?.description || "",
      product_type_id:
        data?.product_type?.id != null && data.product_type.id !== ""
          ? String(data.product_type.id)
          : "",
      lat: parseMapCoordinate(data?.lat),
      lng: parseMapCoordinate(data?.lng),
      files: productImagesForForm(data),
    },
  });

  const editPayloadSyncKey = useMemo(
    () => (edit && data ? productEditSyncFingerprint(data) : ""),
    [edit, data],
  );

  useEffect(() => {
    if (!edit || !data) return;
    form.reset({
      provider_name: data.provider_name || "",
      name: data.name || "",
      category: data.category || "",
      phone_number: data.phone_number || "",
      whatsapp_number: data.whatsapp_number || "",
      price: productPriceForInput(data?.price),
      description: data.description || "",
      product_type_id:
        data.product_type?.id != null && data.product_type.id !== ""
          ? String(data.product_type.id)
          : "",
      lat: parseMapCoordinate(data?.lat),
      lng: parseMapCoordinate(data?.lng),
      files: productImagesForForm(data),
    });
  }, [edit, editPayloadSyncKey]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "files",
  });

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const { price: priceField, files, ...rest } = values;
      const hasCoords =
        values.lat != null &&
        values.lng != null &&
        Number.isFinite(values.lat) &&
        Number.isFinite(values.lng);
      const filePayload = values.files
        .filter((f) => f.url?.trim())
        .map((f) => ({
          collection_name: "images" as const,
          url: f.url as string,
        }));
      const body = {
        ...rest,
        price: parseProductPriceToNumber(priceField),
        lat: hasCoords ? values.lat : null,
        lng: hasCoords ? values.lng : null,
        files: filePayload,
      };

      if (edit && data?.id) {
        return request(`/admin/products/${data.id}`, { method: "PUT", body });
      }
      return request("/admin/products", { method: "POST", body });
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const res = await mutation.mutateAsync(values);
      if (res.success !== false) {
        onSuccess?.();
        queryClient.invalidateQueries({ queryKey: ["products"] });
        toast.success(edit ? tr("actions.updated") : tr("actions.added"));
        onClose();
      }
    } catch (e: any) {
      if (e.errors?.errors) toast.error(e.errors.errors);
    }
  }

  const productType = useQuery({
    queryKey: ["product-types"],
    queryFn: () => request<{ data: ProductType[] }>("/admin/product-types"),
  });
  const { t: tr } = useTranslation();
  const lan = localStorage.getItem("language");
  const rawPt = productType.data as
    | { data?: ProductType[] }
    | ProductType[]
    | undefined;
  const productTypes = Array.isArray(rawPt) ? rawPt : rawPt?.data ?? [];

  const handleMapPositionChange = useCallback(
    (la: number, ln: number) => {
      form.setValue("lat", la, { shouldValidate: true });
      form.setValue("lng", ln, { shouldValidate: true });
    },
    [form],
  );

  return (
    <div className="">
      <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
        {edit ? tr("products.editTitle") : tr("products.addTitle")}
      </h1>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div className="space-y-3">
              <FormLabel className="block text-gray-800 dark:text-white mb-1">
                {tr("images.additional")}
              </FormLabel>
              {fields.map((fieldItem, index) => (
                <div
                  key={fieldItem.id}
                  className="flex gap-2 items-start flex-wrap sm:flex-nowrap"
                >
                  <div className="flex-1 min-w-0">
                    <FormField
                      name={`files.${index}`}
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <FileUpload
                              modelName="Product"
                              setValue={field.onChange}
                              collection="images"
                              file={{
                                id: field.value?.id,
                                url:
                                  resolveDisplayUrl(
                                    field.value?.url ?? undefined,
                                  ) ??
                                  field.value?.url ??
                                  "",
                              }}
                              onDelete={() =>
                                field.onChange({ id: null, url: "" })
                              }
                            />
                          </FormControl>
                          <p className="text-red-500 text-sm mt-1">
                            {form.formState.errors.files?.[index]?.url?.message}
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  {fields.length > 1 ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="shrink-0 mt-6 sm:mt-0"
                      onClick={() => remove(index)}
                      aria-label={tr("actions.delete")}
                    >
                      <Trash2 className="size-4 text-red-600" />
                    </Button>
                  ) : null}
                </div>
              ))}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="gap-1"
                onClick={() => append({ id: null, url: "" })}
              >
                <Plus className="size-4" />
                {tr("images.addImage")}
              </Button>
            </div>
            <FormField
              name="provider_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {tr("products.provider")}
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
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {tr("animal.name")}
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
                    {tr("auctionDetails.desc")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full px-3 py-2 rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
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
                  <FormLabel className="flex items-center justify-start gap-1 text-gray-800 dark:text-white mb-1">
                    {tr("offers.price")}
                  </FormLabel>
                  <FormControl>
                    <div className="relative w-full">
                      <input
                        dir="ltr"
                        inputMode="decimal"
                        className="w-full px-3 py-2 pe-10 rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />

                      <span className="absolute inset-y-0 end-3 flex items-center text-gray-500 dark:text-gray-400">
                        <SaudiRiyal className="size-4" />
                      </span>
                    </div>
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
                    {tr("owner.phone")}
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
                    {tr("vet.whatsNum")}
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
                    {tr("transport.cat")}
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
                        <SelectValue placeholder={tr("transport.selectCat")} />
                      </SelectTrigger>
                      <SelectContent className="z-9999999  space-x-2  text-sm">
                        <SelectItem value="camel">
                          {tr("transport.camels")}
                        </SelectItem>
                        <SelectItem value="horse">
                          {tr("transport.horses")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="product_type_id"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <FormLabel className="text-gray-800 dark:text-white mb-1">
                      {tr("products.type")}
                    </FormLabel>
                    <div className="w-1/2">
                      <CreateProductType
                        onSuccess={(created) => {
                          if (created?.id) {
                            form.setValue("product_type_id", created.id, {
                              shouldDirty: true,
                              shouldTouch: true,
                            });
                          }
                        }}
                      />
                    </div>
                  </div>
                  <FormControl>
                    <SelectWithSearch
                      placeholder={tr("products.selectType")}
                      items={productTypes}
                      value={field.value}
                      setValue={field.onChange}
                      className=" space-x-2 text-sm"
                      isLoading={productType.isPending}
                    />
                  </FormControl>
                  {!productType.isPending && productTypes.length === 0 && (
                    <div className="text-sm text-gray-500">
                      {lan === "ar"
                        ? "لا توجد فئات حالياً، أضف فئة من هنا"
                        : "No categories yet, add one here"}
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="sm:col-span-2 space-y-2">
              <FormLabel className="text-gray-800 dark:text-white">
                {tr("groupAuction.mapLocation")}
              </FormLabel>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {tr("groupAuction.mapClickHint")}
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
                    : tr("groupAuction.mapCoordinatesEmpty")}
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
                  {tr("groupAuction.clearMapLocation")}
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
                {tr("actions.save")}
              </Button>
              <Button
                className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
                variant={"secondary"}
                onClick={onClose}
              >
                {tr("actions.cancel")}
              </Button>
            </div>
          </div>
        </Form>
      </FormProvider>
    </div>
  );
}
