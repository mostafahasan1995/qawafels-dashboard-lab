import { FieldPath, FormProvider, useForm } from "react-hook-form";
import { SingleAuction } from "../types";
import Form from "@/components/form/Form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import SingleAuctionBasicInfo from "./CreateFormSteps/BasicInfo";
import {
  Dispatch,
  SetStateAction,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Animal } from "@/components/Auctions/types";
import SingleAuctionAnimalDetails from "./CreateFormSteps/AnimalDetails";
import { cn, getDirtyValues } from "@/lib/utils";
import SingleAuctionOwnerInfo from "./CreateFormSteps/OwnerInfo";
import { toast } from "react-toastify";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import SingleAuctionImages from "./CreateFormSteps/Images";
import SingleAuctionDocs from "./CreateFormSteps/Docs";
import { isValid, parse } from "date-fns";
import { useSearchParams } from "react-router";
import { useSortGroupStore } from "../commmen/details/SortingDetailsStore";
import { t } from "i18next";
import { parseMoneyValue } from "@/utils/money";
import {
  readAnimalVaccinationStatus,
  vaccinationStatusSchema,
} from "@/utils/animalVaccinationStatus";
import { invalidateAfterSingleAuctionMutate } from "../utils/invalidateGroupAuctionQueries";
import { animalColorIdSchema } from "@/utils/animalColor";


export function createSingleAuctionFormSchema(animalType: "camel" | "horse") {
  const animalAgeSchema =
    animalType === "camel"
      ? { animal_age_id: z.string().min(1, t("validation.required")) }
      : { animal_age_id: z.string().optional().nullable() };

  return z.object({
    state_id: z.string().min(1),
    country_id: z.string().min(1),
    description: z.string().optional().nullable(),
    starting_price: z
      .string()
      .optional()
      .nullable()
      .refine((val) => {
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
    videos: z.array(z.string()),
    main_image: z.object({
      id: z.string().or(z.number()).optional().nullable(),
      url: z.string().min(1),
    }),
    additional_images: z.array(
      z.object({
        id: z.string().or(z.number()).optional().nullable(),
        url: z.string(),
      }),
    ),
    video: z
      .object({
        id: z.string().or(z.number()).optional().nullable(),
        url: z.string(),
      })
      .optional()
      .nullable(),
    owner_document: z
      .object({
        id: z.string().or(z.number()).optional().nullable(),
        url: z.string(),
      })
      .nullable()
      .optional(),
    info_certificate: z
      .object({
        id: z.string().or(z.number()).optional().nullable(),
        url: z.string(),
      })
      .nullable()
      .optional(),
    medical_exam_certificate: z
      .object({
        id: z.string().or(z.number()).optional().nullable(),
        url: z.string(),
      })
      .nullable()
      .optional(),
    animal: z
      .object({
        animal_color_id: animalColorIdSchema(),
        ...animalAgeSchema,
        name: z.string().min(1),
        father_name: z.string().optional().nullable(),
        mother_name: z.string().optional().nullable(),
        mother_father_name: z.string().optional().nullable(),
        gender: z.string().min(1).nonempty(),
        date_of_birth:
          animalType === "camel"
            ? z.string().refine(
                (val) => {
                  if (!val || !String(val).trim()) return true;
                  const d = parse(String(val).trim(), "yyyy-MM-dd", new Date());
                  if (!isValid(d)) return false;
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  d.setHours(0, 0, 0, 0);
                  return d < today;
                },
                { message: "تاريخ الميلاد يجب أن يكون قبل اليوم" },
              )
            : z
                .string()
                .min(1, t("validation.required"))
                .refine(
                  (val) => {
                    const d = parse(val, "yyyy-MM-dd", new Date());
                    if (!isValid(d)) return false;
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    d.setHours(0, 0, 0, 0);
                    return d < today;
                  },
                  { message: "تاريخ الميلاد يجب أن يكون قبل اليوم" },
                ),
        height: z
          .string()
          .optional()
          .nullable()
          .refine((val) => {
            if (!val) return true;
            const num = parseMoneyValue(val);
            return num !== undefined && num > 0;
          }, "الطول يجب أن يكون رقمًا موجبًا"),

        vaccination_status: vaccinationStatusSchema.optional(),
        breed: z.string().min(1),
        type: z.string().min(1),
      }),
    owner: z
      .object({
        name: z.string().min(1),
        phone: z
          .string()
          .min(1)
          .refine(
            (val) => /^\+?[0-9]{8,15}$/.test(val.replace(/\s/g, "")),
            t("validation.phoneInvalid"),
          ),
        state_id: z.string().min(1),
        country_id: z.string().min(1),
      })
      .nullable()
      .optional(),
  });
}

export type SingleAuctionFormValues = z.infer<
  ReturnType<typeof createSingleAuctionFormSchema>
>;
export default function CreateSingleAuctionForm({
  animalType,
  editStep,
  groupId,
  edit,
  data,
  onClose,
  onSuccess,
  setSortDetails,
}: {
  animalType: "camel" | "horse";
  editStep?: number;
  groupId?: string;
  edit?: boolean;
  data?: SingleAuction;
  setSortDetails?: Dispatch<
    SetStateAction<{
      id?: string;
    }>
  >;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");
  const isPrivate = type === "private";
  const { updateMaxAllowedDay } = useSortGroupStore();
  const [step, setStep] = useState(editStep || 1);
  const [dataAnimal, setAnimal] = useState<Animal>();
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (data?.horse) setAnimal(data.horse);
    else setAnimal(data?.camel);
  }, [data]);
  const initialAnimal = data?.horse ?? data?.camel;
  const formSchema = useMemo(
    () => createSingleAuctionFormSchema(animalType),
    [animalType],
  );
  const form = useForm<SingleAuctionFormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      country_id: "",
      state_id: "",
      description: data?.description || "",
      starting_price: data?.starting_price || "",
      market_entry_price: data?.market_entry_price || "",
      animal: {
        name: "",
        father_name: "",
        mother_name: "",
        mother_father_name: "",
        date_of_birth: "",
        height: "",
        gender: data?.horse?.gender || data?.camel?.gender || "male",
        animal_color_id: "",
        animal_age_id: data?.camel?.animal_age_id
          ? String(data.camel.animal_age_id)
          : "",
        breed: "",
        type: "",
        vaccination_status: initialAnimal
          ? readAnimalVaccinationStatus(initialAnimal)
          : "unsure",
      },
      main_image: data?.media_files.main_image || { id: null, url: "" },
      additional_images: data?.media_files.additional_images || [],
      videos: data?.videos || [],
      video: data?.media_files.video || null,
      owner:
        type && type === "public"
          ? {
              name: data?.owner.name || "",
              phone: data?.owner.phone || "",
              state_id: "",
              country_id: "",
            }
          : undefined,
      medical_exam_certificate: data?.media_files.medical_exam_certificate || {
        id: null,
        url: "",
      },
      owner_document: data?.media_files.owner_document || {
        id: null,
        url: "",
      },
      info_certificate: data?.media_files.info_certificate || {
        id: null,
        url: "",
      },
    },
  });
  type FormValues = SingleAuctionFormValues;

  const stepFields: Partial<Record<number, FieldPath<FormValues>[]>> = {
    1: ["country_id", "state_id", "starting_price", "market_entry_price"],
    2: [
      "animal.name",
      "animal.breed",
      "animal.gender",
      "animal.animal_color_id",
      ...(animalType === "camel"
        ? (["animal.animal_age_id"] as FieldPath<FormValues>[])
        : []),
      "animal.date_of_birth",
      "animal.height",
      "animal.type",
      "animal.vaccination_status",
    ],
    ...(isPrivate
      ? {}
      : {
          3: [
            "owner.name",
            "owner.phone",
            "owner.state_id",
            "owner.country_id",
          ],
        }),
    [isPrivate ? 3 : 4]: ["main_image.url"],
    [isPrivate ? 4 : 5]: [
      "owner_document.url",
      "info_certificate.url",
      "medical_exam_certificate.url",
    ],
  };

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = edit
        ? await request(`/admin/single-auctions/${data?.id}`, {
            method: "POST",
            body: { _method: "put", ...values },
          })
        : await request(`/admin/group-auctions/${groupId}/single-auctions`, {
            method: "POST",
            body: values,
          });

      console.log(res);
      if (res.success) {
        toast.success(edit ? t("actions.updated") : t("actions.added"));
        await invalidateAfterSingleAuctionMutate(queryClient, groupId);
        if (res.data.id && res.data.max_allowed_day) {
          setSortDetails?.({
            id: res.data.id,
          });
          updateMaxAllowedDay(res.data.max_allowed_day);
        }
        onSuccess?.();
      }
      return res;
    },
    onError: (e: any) => {
      console.log(e);
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });

  async function onSubmit(values: SingleAuctionFormValues) {
    if (values.starting_price && values.market_entry_price) {
      const start = parseMoneyValue(values.starting_price);
      const entry = parseMoneyValue(values.market_entry_price);
      if (
        start !== undefined &&
        entry !== undefined &&
        start >= entry
      ) {
        toast.error(t("errors.market_start"));
        return;
      }
    }
    const animalKey = animalType;

    const full: Partial<SingleAuctionFormValues> = getDirtyValues(
      form.getFieldState,
      form.getValues(),
    );

    const files = [
      ...(values.main_image?.url
        ? [{ collection_name: "main_image", url: values.main_image.url }]
        : []),

      ...values.additional_images.map((img) => ({
        collection_name: "additional_images",
        url: img.url,
      })),

      ...(values.medical_exam_certificate?.url
        ? [
            {
              collection_name: "medical_exam_certificate",
              url: values.medical_exam_certificate.url,
            },
          ]
        : []),

      ...(values.info_certificate?.url
        ? [
            {
              collection_name: "info_certificate",
              url: values.info_certificate.url,
            },
          ]
        : []),

      ...(values.owner_document?.url
        ? [
            {
              collection_name: "owner_document",
              url: values.owner_document.url,
            },
          ]
        : []),

      ...(values.video?.url
        ? [{ collection_name: "video", url: values.video.url }]
        : []),
    ].filter((file): file is { collection_name: string; url: string } =>
      Boolean(file?.url),
    );

    const payload: any = {};
    if (files.length) payload.files = files;
    if (full?.animal && Object.keys(full.animal).length) {
      const animalPayload = edit ? { ...full.animal } : { ...values.animal };
      if (form.getValues("animal.gender") === "male") {
        delete animalPayload.vaccination_status;
      }
      if (animalKey === "horse" && animalPayload) {
        delete (animalPayload as { animal_age_id?: string }).animal_age_id;
      }
      if (animalKey === "camel" && animalPayload) {
        const raw = (animalPayload as { date_of_birth?: string | null }).date_of_birth;
        if (
          raw === "" ||
          raw == null ||
          (typeof raw === "string" && !raw.trim())
        ) {
          (animalPayload as { date_of_birth: string | null }).date_of_birth =
            null;
        }
      }
      payload[animalKey] = animalPayload;
    }
    if (full?.owner && Object.keys(full.owner).length) {
      payload.owner = {
        ...full.owner,
        ...(full.owner.state_id && {
          state_id: Number(full.owner.state_id),
        }),
      };
    }
    if (full?.state_id) payload.state_id = Number(full.state_id);
    if (full?.market_entry_price) {
      const m = parseMoneyValue(full.market_entry_price);
      payload.market_entry_price =
        m !== undefined && m > 0 ? m : null;
    }

    const rest: any = { ...(full || {}) };
    delete rest.animal;
    delete rest.owner;
    delete rest.state_id;
    delete rest.country_id;
    delete rest.main_image;
    delete rest.additional_images;
    delete rest.medical_exam_certificate;
    delete rest.info_certificate;
    delete rest.owner_document;
    delete rest.video;
    delete rest.market_entry_price;

    Object.assign(payload, rest);
    if (values.videos.length) payload.videos = values.videos;
    console.log(payload);

    mutation.mutate(payload);
  }
  const steps = [
    { key: "basic", label: t("singleAuction.basicInfo") },
    {
      key: "animal",
      label:
        animalType === "horse"
          ? t("singleAuction.horseInfo")
          : t("singleAuction.camelInfo"),
    },
    ...(isPrivate
      ? []
      : [{ key: "owner", label: t("singleAuction.ownerInfo") }]),
    { key: "images", label: t("singleAuction.images") },
    { key: "files", label: t("singleAuction.files") },
  ];

  return (
    <>
      <div className=" overflow-y-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {edit ? t("singleAuction.editTitle") : t("singleAuction.addCamel")}
        </h1>
        {!edit && (
          <div className="flex gap-2 overflow-x-auto pb-2 flex-wrap">
            {steps.map((s, index) => {
              const stepIndex = index + 1;
              return (
                <div
                  key={s.key}
                  onClick={async () => {
                    if (stepIndex <= step) {
                      setStep(stepIndex);
                      return;
                    }
                    const allFieldsToValidate: FieldPath<FormValues>[] = [];
                    for (let i = 1; i < stepIndex; i++) {
                      const f = stepFields[i as keyof typeof stepFields];
                      if (f) allFieldsToValidate.push(...f);
                    }
                    const valid = await form.trigger(
                      allFieldsToValidate.length ? allFieldsToValidate : undefined,
                      { shouldFocus: true },
                    );
                    if (valid && !edit) {
                      setStep(stepIndex);
                    } else if (!valid) {
                      const firstError: any = Object.values(
                        form.formState.errors,
                      )?.[0];
                      const msg =
                        firstError?.message ||
                        firstError?.root?.message ||
                        firstError?.["0"]?.message ||
                        t("validation.required");
                      toast.error(msg);
                    }
                  }}
                  className={cn(
                    "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
                    step === stepIndex && "font-bold",
                  )}
                >
                  <span
                    className={cn(
                      "w-7 h-7 grid place-items-center rounded-full bg-slate-200",
                      step === stepIndex && "bg-brand-500 text-white",
                    )}
                  >
                    {stepIndex}
                  </span>
                  {s.label}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <FormProvider {...form}>
        <Form
          onSubmit={form.handleSubmit(onSubmit as any)}
          className="space-y-6"
        >
          {steps[step - 1]?.key === "basic" && (
            <SingleAuctionBasicInfo data={data} />
          )}

          {steps[step - 1]?.key === "animal" && (
            <SingleAuctionAnimalDetails
              animal={dataAnimal}
              animalType={animalType}
            />
          )}

          {steps[step - 1]?.key === "owner" && (
            <SingleAuctionOwnerInfo
              state={data?.owner?.state}
              country={data?.owner?.country}
            />
          )}

          {steps[step - 1]?.key === "images" && (
            <SingleAuctionImages onLoading={(val) => setLoading(val)} />
          )}

          {steps[step - 1]?.key === "files" && <SingleAuctionDocs />}

          <div className="flex gap-3 mt-2">
            <Button
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm"
              onClick={async (e) => {
                e.preventDefault();
                const isLastStep = step === steps.length;
                if (edit) {
                  const fields = stepFields[step] ?? [];

                  const valid = await form.trigger(
                    (fields.length ? fields : undefined) as any,
                    {
                      shouldFocus: true,
                    },
                  );

                  if (valid) {
                    onSubmit(form.getValues());
                  } else {
                    const firstError: any = Object.values(
                      form.formState.errors,
                    )?.[0];
                    const msg =
                      firstError?.message ||
                      firstError?.root?.message ||
                      firstError?.["0"]?.message ||
                      "يرجى التأكد من تعبئة الحقول المطلوبة";
                    toast.error(msg);
                    console.log(valid, fields);
                  }
                  console.log(step);
                } else if (isLastStep || edit) {
                  onSubmit(form.getValues());
                } else {
                  const fields = stepFields[step] ?? [];

                  const valid = await form.trigger(
                    (fields.length ? fields : undefined) as any,
                    {
                      shouldFocus: true,
                    },
                  );

                  if (valid && !edit) {
                    setStep(step + 1);
                  } else {
                    const firstError: any = Object.values(
                      form.formState.errors,
                    )?.[0];
                    const msg =
                      firstError?.message ||
                      firstError?.root?.message ||
                      firstError?.["0"]?.message ||
                      "يرجى التأكد من تعبئة الحقول المطلوبة";
                    toast.error(msg);
                    console.log(valid, fields);
                  }
                  console.log(step);
                }
              }}
              isLoading={mutation.isPending}
              disabled={loading}
            >
              {step === steps.length || edit
                ? t("actions.save")
                : t("actions.next")}
            </Button>

            <Button
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
              variant="secondary"
              onClick={() => {
                if (step !== 1 && !edit) {
                  setStep(step - 1);
                } else {
                  console.log(form.getValues());
                  onClose();
                }
              }}
            >
              {step !== 1 && !edit ? t("actions.prev") : t("actions.cancel")}
            </Button>
          </div>
        </Form>
      </FormProvider>
    </>
  );
}
