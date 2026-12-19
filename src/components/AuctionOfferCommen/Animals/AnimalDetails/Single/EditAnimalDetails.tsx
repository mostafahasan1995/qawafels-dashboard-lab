import z from "zod";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import CreateModal from "@/components/common/CreateModal";
import { Button } from "@/components/ui/button";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/common/DatePicker";
import SelectWithSearch from "@/components/common/SelectWithSearch";
import { format, isValid } from "date-fns";
import { IAuctionDetails } from "@/components/Auctions/types";
import { OfferDetails } from "@/components/offers/types";
import { useTranslation } from "react-i18next";
import { useConfig } from "@/components/Config/configRequest";
import {
  readAnimalVaccinationStatus,
  vaccinationStatusSchema,
} from "@/utils/animalVaccinationStatus";
import { t as i18nT } from "i18next";
import { useMemo } from "react";
import {
  animalColorIdSchema,
  hasAnimalColorOptions,
} from "@/utils/animalColor";
import { useCamelAgeSelectOptions } from "@/lib/animalAges/useCamelAgeSelectOptions";
import { camelTypeOptions } from "@/utils/camelType";

const DOB_BEFORE_TODAY_MSG = "تاريخ الميلاد يجب أن يكون قبل اليوم";

function refineDateOfBirthBeforeToday(val: unknown): boolean {
  if (val == null) return true;
  if (typeof val === "string" && !val.trim()) return true;
  const d = val instanceof Date ? val : new Date(String(val));
  if (isNaN(d.getTime()) || !isValid(d)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return d < today;
}

function createEditAnimalFormSchema(animalType: "camel" | "horse") {
  const dateOfBirthSchema =
    animalType === "camel"
      ? z.preprocess(
          (v) => (v === "" || v === null || v === undefined ? undefined : v),
          z
            .union([z.coerce.date(), z.string().min(1)])
            .optional()
            .refine(refineDateOfBirthBeforeToday, {
              message: DOB_BEFORE_TODAY_MSG,
            }),
        )
      : z.preprocess(
          (v) => (v === "" || v === null || v === undefined ? undefined : v),
          z
            .union([z.coerce.date(), z.string().min(1)])
            .refine((v) => v != null, { message: i18nT("validation.required") })
            .refine(refineDateOfBirthBeforeToday, {
              message: DOB_BEFORE_TODAY_MSG,
            }),
        );

  return z
    .object({
      animal_color_id: animalColorIdSchema(),
      animal_age_id: z.string().optional().nullable(),
      name: z.string().min(1),
      father_name: z.string().optional().nullable(),
      mother_name: z.string().optional().nullable(),
      mother_father_name: z.string().optional().nullable(),
      gender: z.enum(["male", "female"]),
      date_of_birth: dateOfBirthSchema,
      height: z.string().optional().nullable(),
      vaccination_status: vaccinationStatusSchema.optional(),
      breed: z.string().min(1),
      type: z.string().min(1),
    });
}

export type EditAnimalFormValues = z.infer<
  ReturnType<typeof createEditAnimalFormSchema>
>;

function dateOfBirthToApiYmd(
  v: string | Date | null | undefined,
): string | null {
  if (v == null) return null;
  if (typeof v === "string" && !v.trim()) return null;
  const d = v instanceof Date ? v : new Date(v);
  if (isNaN(d.getTime()) || !isValid(d)) return null;
  return format(d, "yyyy-MM-dd");
}

const EditAnimalDetails = ({
  animalData,
  type,
}: {
  animalData?: IAuctionDetails | OfferDetails;
  type: "offers" | "auctions";
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const animal =
    animalData?.animal_type === "horse" ? animalData?.horse : animalData?.camel;

  const formSchema = useMemo(
    () =>
      createEditAnimalFormSchema(animalData?.animal_type ?? "horse"),
    [animalData?.animal_type],
  );

  const form = useForm<EditAnimalFormValues, undefined, EditAnimalFormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      name: animal?.name || "",
      father_name: animal?.father_name || "",
      mother_name: animal?.mother_name || "",
      mother_father_name: animal?.mother_father_name || "",
      gender: animal?.gender,
      date_of_birth: animal?.date_of_birth ?? undefined,
      height: animal?.height,
      vaccination_status: animal
        ? readAnimalVaccinationStatus(animal)
        : undefined,
      animal_color_id: "",
      animal_age_id: animal?.animal_age_id
        ? String(animal.animal_age_id)
        : "",
      breed: animal?.breed || "",
      type: animal?.type || "",
    },
  });
  const { t } = useTranslation();

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const animalKey = animalData?.animal_type === "camel" ? "camel" : "horse";
      console.log({ [animalKey]: { ...values } });
      const res = await request(`/admin/${type}/${animalData?.id}`, {
        method: "POST",
        body: {
          _method: "put",
          [animalKey]: { ...values },
        },
      });

      if (res.success) {
        queryClient.invalidateQueries({
          queryKey: [type, animalData?.id],
        });
        toast.success(t("actions.updated"));

        setIsOpen(false);
      }
      return res;
    },
    onError: (e: any) => {
      console.log(e);
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });
  async function onSubmit(values: EditAnimalFormValues) {
    if (Number(values.height) < 0) {
      form.setError("height", {
        type: "manual",
        message: t("commen.negative"),
      });
      return;
    }
    const { vaccination_status, ...rest } = values;
    const formValues: Record<string, unknown> = {
      ...rest,
      date_of_birth: dateOfBirthToApiYmd(
        values.date_of_birth as string | Date | null | undefined,
      ),
    };
    if (animalData?.animal_type === "horse") {
      delete formValues.animal_age_id;
    } else if (
      animalData?.animal_type === "camel" &&
      (formValues.animal_age_id === "" || formValues.animal_age_id == null)
    ) {
      delete formValues.animal_age_id;
    }
    // The vaccination status is hidden; a female camel keeps the stored one.
    if (values.gender === "female") {
      formValues.vaccination_status =
        vaccination_status ?? readAnimalVaccinationStatus(animal);
    }
    mutation.mutate(formValues);
  }
  const lan = localStorage.getItem("language");

  const config = useConfig({
    colors: true,
    ages: animalData?.animal_type === "camel",
    animal_type: animalData?.animal_type,
  });

  useEffect(() => {
    const colors = config?.data?.data?.colors;
    if (hasAnimalColorOptions(colors) && animal && form) {
      const color = colors.find(
        (item) => item.name === animal.animal_color,
      )?.id;
      if (color) form.setValue("animal_color_id", String(color));
    }
    if (
      animalData?.animal_type === "camel" &&
      config?.data?.data?.ages &&
      animal &&
      form
    ) {
      const existing = form.getValues("animal_age_id");
      if (existing) return;
      const byId = animal.animal_age_id
        ? config.data.data.ages.find(
            (a) => String(a.id) === String(animal.animal_age_id),
          )?.id
        : undefined;
      const byName = config.data.data.ages.find(
        (a) => a.name === animal.animal_age,
      )?.id;
      const age = byId ?? byName;
      if (age) form.setValue("animal_age_id", String(age));
    }
  }, [animal, animalData?.animal_type, config?.data?.data, form]);
  const types = camelTypeOptions(form.watch("gender"));
  const colorOptions = config?.data?.data?.colors;
  const ageOptions = useCamelAgeSelectOptions(
    animalData?.animal_type === "camel" ? config?.data?.data?.ages : undefined,
  );
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant={"ghost"}
          className="text-brand-500 text-base px-3 py-2 hover:text-success-700 rounded-xl hover:underline"
        >
          {t("actions.edit")}
        </Button>
      }
      contentProps={{
        className: "lg:min-w-2xl min-w-fit overflow-y-auto max-h-[90vh] ",
      }}
    >
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {type === "auctions" ? t("actions.edit") : t("offers.edit")}
        </h1>

        <FormProvider {...form}>
          <Form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid gap-4 md:grid-cols-2"
          >
            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("animal.name")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="father_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("animal.fatherName")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="mother_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("animal.motherName")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="mother_father_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("animal.fatherMotherName")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="height"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("animal.height")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="date_of_birth"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("animal.dateOfBirth")}
                    {animalData?.animal_type === "camel"
                      ? ` (${t("create.optional")})`
                      : ""}
                  </FormLabel>
                  <FormControl>
                    <DatePicker
                      dates="before"
                      value={
                        field.value == null || field.value === ""
                          ? ""
                          : String(field.value)
                      }
                      onChange={field.onChange}
                      className="w-full  px-3 py-3 h-full rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="gender"
              control={form.control}
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel className="block mb-1">
                    {" "}
                    {t("animal.gender")}
                  </FormLabel>
                  <FormControl>
                    <div className="flex gap-6 items-center h-10">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={field.value === "female"}
                          onChange={() => {
                            field.onChange("female");
                            form.setValue("type", "");
                            if (animal) {
                              form.setValue(
                                "vaccination_status",
                                readAnimalVaccinationStatus(animal),
                              );
                            }
                          }}
                        />
                        <span> {t("gender.female")}</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={field.value === "male"}
                          onChange={() => {
                            field.onChange("male");
                            form.setValue("type", "");
                            form.setValue("vaccination_status", undefined);
                          }}
                        />
                        <span> {t("gender.male")}</span>
                      </label>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="animal_color_id"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("animal.color")}
                  </FormLabel>
                  <FormControl>
                    <SelectWithSearch
                      buttonClass="w-full bg-gray-100 border-none"
                      placeholder={t("animal.selectColor")}
                      value={field.value ?? ""}
                      setValue={field.onChange}
                      items={colorOptions ?? []}
                      className="max-h-60"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {animalData?.animal_type === "camel" && (
              <FormField
                name="animal_age_id"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-gray-800 dark:text-white mb-1">
                      {t("animal.ageCategory")}
                    </FormLabel>
                    <FormControl>
                      <SelectWithSearch
                        buttonClass="w-full bg-gray-100 border-none"
                        placeholder={t("animal.selectAgeCategory")}
                        value={field.value ?? ""}
                        setValue={field.onChange}
                        items={ageOptions}
                        className="max-h-60"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              name="breed"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("animal.breed")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="type"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block mb-1">
                    {t("animal.type")}
                  </FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="  w-full h-10 min-h-10 rtl:justify-end px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none flex items-center">
                        <SelectValue placeholder={t("animal.selectType")} />
                      </SelectTrigger>
                      <SelectContent
                        className="rtl:justify-end rounded-xl  text-gray-600 "
                        dir={lan == "ar" ? "rtl" : "ltr"}
                      >
                        {types.map((item) => (
                          <SelectItem key={item} value={item}>
                            {t(`${animalData?.animal_type}.${item}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
      </div>
    </CreateModal>
  );
};
export default EditAnimalDetails;
