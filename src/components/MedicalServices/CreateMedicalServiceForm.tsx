import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, useFieldArray } from "react-hook-form";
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
import FileUpload from "../form/form-elements/FileInputExample";
import {
  MedicalServices,
  medicalEditSyncFingerprint,
  medicalImagesForForm,
  medicalPackagesForForm,
  resolveMedicalDisplayUrl,
} from "./types";
import SelectWithSearch from "../common/SelectWithSearch";
import { t } from "i18next";
import { PhoneInput } from "../common/PhoneInput";
import { parsePhoneNumber } from "react-phone-number-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useCallback, useEffect, useMemo } from "react";
import { GroupAuctionMapView } from "../common/GroupAuctionMapView";
import { parseMapCoordinate } from "@/lib/googleMaps/ensureGoogleMapsLoaded";
import { Plus, SaudiRiyal, Trash2 } from "lucide-react";

/** API often returns numeric ids; form + SelectWithSearch use strings. */
function apiIdToFormString(id: unknown): string {
  if (id == null || id === "") return "";
  return String(id);
}

const requiredIdString = z.preprocess(
  (v) => (v == null || v === "" ? "" : String(v)),
  z.string().min(1),
);

function parsePackagePriceInput(raw: string | number): number | null {
  if (typeof raw === "number") {
    return Number.isFinite(raw) && raw >= 0 ? raw : null;
  }
  const n = parseFloat(String(raw ?? "").replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

function medicalPackagesForApi(
  rows: { name: string; price: string | number }[],
): { name: string; price: number }[] {
  const out: { name: string; price: number }[] = [];
  for (const r of rows) {
    const name = String(r.name ?? "").trim();
    const n = parsePackagePriceInput(r.price);
    if (!name || n == null) continue;
    out.push({ name, price: n });
  }
  return out;
}

const formSchema = z
  .object({
    doctor_name: z.string().min(1),
    specialty_id: requiredIdString,
    state_id: requiredIdString,
    phone_number: z.string().min(1),
    whatsapp_number: z.string().min(1),
    description: z.string().min(1),
    animal_type: z.enum(["horse", "camel"]),
    lat: z.number().min(-90).max(90).nullable().optional(),
    lng: z.number().min(-180).max(180).nullable().optional(),
    images: z.array(
      z.object({
        id: z.string().nullable().optional(),
        url: z.string().optional().nullable(),
      }),
    ),
    packages: z.array(
      z.object({
        name: z.string(),
        price: z.union([z.string(), z.number()]),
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
    const hasImage = data.images.some((im) => Boolean(im.url?.trim()));
    if (!hasImage) {
      ctx.addIssue({
        path: ["images", 0, "url"],
        message: t("validation.required"),
        code: z.ZodIssueCode.custom,
      });
    }
    data.packages.forEach((p, i) => {
      const name = String(p.name ?? "").trim();
      const raw = p.price;
      const hasPrice =
        raw !== "" &&
        raw !== undefined &&
        raw !== null &&
        String(raw).trim() !== "" &&
        !(typeof raw === "number" && !Number.isFinite(raw));
      if (!name && !hasPrice) return;
      if (name && !hasPrice) {
        ctx.addIssue({
          path: ["packages", i, "price"],
          message: t("validation.required"),
          code: z.ZodIssueCode.custom,
        });
        return;
      }
      if (!name && hasPrice) {
        ctx.addIssue({
          path: ["packages", i, "name"],
          message: t("validation.required"),
          code: z.ZodIssueCode.custom,
        });
        return;
      }
      const num = parsePackagePriceInput(raw);
      if (num == null) {
        ctx.addIssue({
          path: ["packages", i, "price"],
          message: t("validation.min_number", { min: 0 }),
          code: z.ZodIssueCode.custom,
        });
      }
    });
  });

export interface CreateMedicalServiceFormProps {
  edit?: boolean;
  data?: MedicalServices;
  onClose: () => void;
  onSuccess?: () => void;
  /** From GET /admin/medical-services index `data.states` — skips extra fetch when present */
  referenceStates?: { id: string; name: string }[];
  /** From index `data.specialties` */
  referenceSpecialties?: { id: string; name: string }[];
}

export default function CreateMedicalServiceForm({
  edit,
  data,
  onClose,
  onSuccess,
  referenceStates,
  referenceSpecialties,
}: CreateMedicalServiceFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      doctor_name: data?.doctor_name || "",
      specialty_id: apiIdToFormString(data?.specialty?.id),
      state_id: apiIdToFormString(data?.state?.id ?? data?.city?.id),
      description: data?.description || "",
      phone_number: data?.phone_number || "",
      whatsapp_number: data?.whatsapp_number || "",
      animal_type: data?.animal_type || "camel",
      lat: parseMapCoordinate(data?.lat),
      lng: parseMapCoordinate(data?.lng),
      images: medicalImagesForForm(data),
      packages: medicalPackagesForForm(data),
    },
  });

  const editPayloadSyncKey = useMemo(
    () => (edit && data ? medicalEditSyncFingerprint(data) : ""),
    [edit, data],
  );

  useEffect(() => {
    if (!edit || !data) return;
    form.reset({
      doctor_name: data.doctor_name || "",
      specialty_id: apiIdToFormString(data.specialty?.id),
      state_id: apiIdToFormString(data.state?.id ?? data.city?.id),
      description: data.description || "",
      phone_number: data.phone_number || "",
      whatsapp_number: data.whatsapp_number || "",
      animal_type: data.animal_type || "camel",
      lat: parseMapCoordinate(data?.lat),
      lng: parseMapCoordinate(data?.lng),
      images: medicalImagesForForm(data),
      packages: medicalPackagesForForm(data),
    });
  }, [edit, editPayloadSyncKey]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "images",
  });

  const {
    fields: packageFields,
    append: appendPackage,
    remove: removePackage,
  } = useFieldArray({
    control: form.control,
    name: "packages",
  });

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
      const hasCoords =
        values.lat != null &&
        values.lng != null &&
        Number.isFinite(values.lat) &&
        Number.isFinite(values.lng);
      const images = values.images
        .filter((im) => im.url?.trim())
        .map((im) => ({
          collection_name: "images" as const,
          url: im.url as string,
        }));
      const packagesOut = medicalPackagesForApi(values.packages);
      const body: Record<string, unknown> = {
        doctor_name: values.doctor_name,
        specialty_id: values.specialty_id,
        state_id: values.state_id,
        phone_number: normalizePhone(values.phone_number),
        whatsapp_number: normalizePhone(values.whatsapp_number),
        description: values.description,
        animal_type: values.animal_type,
        lat: hasCoords ? values.lat : null,
        lng: hasCoords ? values.lng : null,
        images,
      };

      if (edit && data?.id) {
        body.packages = packagesOut;
        return request(`/admin/medical-services/${data.id}`, {
          method: "PUT",
          body,
        });
      }
      if (packagesOut.length > 0) {
        body.packages = packagesOut;
      }
      return request("/admin/medical-services", { method: "POST", body });
    },
  });

  const handleSuccess = () => {
    form.reset();
    onSuccess?.();
    queryClient.invalidateQueries({ queryKey: ["veterinary"], exact: false });
    toast.success(edit ? t("actions.updated") : t("actions.added"));
    onClose();
  };

  const statesQuery = useQuery({
    queryKey: ["reference-data", "states", "medical"],
    queryFn: () =>
      request<{ data: { states: { id: string; name: string }[] } }>(
        "/user/config/reference-data?states=1&country_id=1",
      ),
    enabled: referenceStates === undefined,
  });

  const specialtiesQuery = useQuery({
    queryKey: ["specialties", "medical-form"],
    queryFn: () =>
      request<{ data: { id: string; name: string }[] } | { id: string; name: string }[]>(
        "/admin/specialties",
      ),
    enabled: referenceSpecialties === undefined,
  });

  const stateItems: { id: string; name: string }[] =
    referenceStates ??
    (statesQuery.data as { data?: { states?: { id: string; name: string }[] } })?.data
      ?.states ??
    [];

  const specialtyItems: { id: string; name: string }[] = (() => {
    if (referenceSpecialties !== undefined) return referenceSpecialties;
    const s = specialtiesQuery.data;
    if (Array.isArray(s)) return s as { id: string; name: string }[];
    return (s as { data?: { id: string; name: string }[] })?.data ?? [];
  })();

  const handleMapPositionChange = useCallback(
    (la: number, ln: number) => {
      form.setValue("lat", la, { shouldValidate: true });
      form.setValue("lng", ln, { shouldValidate: true });
    },
    [form],
  );

  const lan = localStorage.getItem("language");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await mutation.mutateAsync(values);
      handleSuccess();
    } catch (e: any) {
      const is422 = e?.errorType === "Unprocessable Content";
      if (!is422) {
        handleSuccess();
        return;
      }
      const err = e?.errors?.errors;
      const messages =
        err && typeof err === "object"
          ? Object.values(err).flat().filter(Boolean).join(" • ")
          : err
            ? String(err)
            : t("validation.phoneInvalid");
      toast.error(messages);
    }
  }

  return (
    <div className="">
      <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
        {edit ? t("vet.editTitle") : t("vet.addTitle")}
      </h1>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4 ">
            <div className="space-y-3">
              <FormLabel className="block text-gray-800 dark:text-white mb-1">
                {t("images.additional")}
              </FormLabel>
              {fields.map((fieldItem, index) => (
                <div
                  key={fieldItem.id}
                  className="flex gap-2 items-start flex-wrap sm:flex-nowrap"
                >
                  <div className="flex-1 min-w-0">
                    <FormField
                      name={`images.${index}`}
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <FileUpload
                              modelName="MedicalService"
                              setValue={field.onChange}
                              collection="images"
                              file={{
                                id: field.value?.id,
                                url:
                                  resolveMedicalDisplayUrl(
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
                            {form.formState.errors.images?.[index]?.url?.message}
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
                      aria-label={t("actions.delete")}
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
                {t("images.addImage")}
              </Button>
            </div>
            <FormField
              name="doctor_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("vet.docName")}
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
                    {t("auctionDetails.desc")}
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
              name="animal_type"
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
                        field.onChange(value as "camel" | "horse")
                      }
                    >
                      <SelectTrigger className="w-full  bg-gray-100 border-none ">
                        <SelectValue placeholder={t("transport.selectCat")} />
                      </SelectTrigger>
                      <SelectContent className="z-9999999  space-x-2  text-sm">
                        <SelectItem value="camel">{t("transport.camels")}</SelectItem>
                        <SelectItem value="horse">{t("transport.horses")}</SelectItem>
                      </SelectContent>
                    </Select>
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
            <div className="grid sm:grid-cols-2  sm:gap-2 gap-4">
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
                        items={stateItems}
                        placeholder={t("create.selectState")}
                        value={field.value}
                        setValue={field.onChange}
                        isLoading={
                          referenceStates === undefined && statesQuery.isPending
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="specialty_id"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("vet.specialization")}
                    </FormLabel>
                    <FormControl>
                      <SelectWithSearch
                        placeholder={t("vet.selectSpe")}
                        items={specialtyItems}
                        value={field.value}
                        setValue={field.onChange}
                        isLoading={
                          referenceSpecialties === undefined &&
                          specialtiesQuery.isPending
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-3 rounded-lg border border-gray-200 dark:border-white/10 p-3 bg-gray-50/50 dark:bg-black/20">
              <FormLabel className="block text-gray-800 dark:text-white text-base">
                {t("vet.packagesSection")}
              </FormLabel>
              <p className="text-xs text-gray-500 dark:text-gray-400 -mt-1">
                {t("vet.packagesHint")}
              </p>
              {packageFields.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400 py-1">
                  {t("vet.packagesEmpty")}
                </p>
              ) : null}
              {packageFields.map((pkgField, pkgIndex) => (
                <div
                  key={pkgField.id}
                  className="flex gap-2 items-start flex-wrap sm:flex-nowrap"
                >
                  <div className="grid sm:grid-cols-2 gap-2 flex-1 min-w-0">
                    <FormField
                      name={`packages.${pkgIndex}.name`}
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700 dark:text-gray-300 text-sm">
                            {t("vet.packageName")}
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
                      name={`packages.${pkgIndex}.price`}
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-1 text-gray-700 dark:text-gray-300 text-sm">
                            {t("offers.price")}
                          </FormLabel>
                          <FormControl>
                            <div className="relative w-full">
                              <input
                                dir="ltr"
                                inputMode="decimal"
                                className="w-full px-3 py-2 pe-10 rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                                {...field}
                                value={field.value ?? ""}
                                onChange={(e) => field.onChange(e.target.value)}
                              />
                              <span className="absolute inset-y-0 end-3 flex items-center text-gray-500 dark:text-gray-400 pointer-events-none">
                                <SaudiRiyal className="size-4" />
                              </span>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="shrink-0 mt-6 sm:mt-7"
                    onClick={() => removePackage(pkgIndex)}
                    aria-label={t("actions.delete")}
                  >
                    <Trash2 className="size-4 text-red-600" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="gap-1"
                onClick={() => appendPackage({ name: "", price: "" })}
              >
                <Plus className="size-4" />
                {t("vet.addPackage")}
              </Button>
            </div>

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
                className="px-4 py-2 rounded-lg bg-brand-500  hover:bg-brand-600 text-white text-sm"
                type="submit"
                isLoading={mutation.isPending}
              >
                {t("actions.save")}
              </Button>
              <Button
                className="px-4 py-2 rounded-lg bg-gray-100 text-sm"
                variant={"secondary"}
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
