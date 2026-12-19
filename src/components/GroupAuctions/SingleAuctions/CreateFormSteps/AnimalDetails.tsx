import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useFormContext } from "react-hook-form";
import { DatePicker } from "@/components/common/DatePicker";
import SelectWithSearch from "@/components/common/SelectWithSearch";
import { Animal } from "@/components/Auctions/types";
import { useEffect } from "react";
import { format, isValid } from "date-fns";
import { useConfig } from "@/components/Config/configRequest";
import type { SingleAuctionFormValues } from "../CreateSingleAuctionForm";
import { motion } from "framer-motion";
import { t } from "i18next";
import FieldSkeleton from "@/components/ui/FieldSkeleton";
import { readAnimalVaccinationStatus } from "@/utils/animalVaccinationStatus";
import {
  hasAnimalColorOptions,
} from "@/utils/animalColor";
import { useCamelAgeSelectOptions } from "@/lib/animalAges/useCamelAgeSelectOptions";
import { camelTypeOptions } from "@/utils/camelType";

export default function SingleAuctionAnimalDetails({
  animal,
  animalType,
}: {
  animal?: Animal;
  animalType: "camel" | "horse";
}) {
  const form = useFormContext<SingleAuctionFormValues>();
  const { data, isLoading } = useConfig({
    animal_type: animalType,
    colors: true,
    ages: animalType === "camel",
  });
  useEffect(() => {
    if (!animal) return;

    const colors = data?.data?.colors;
    const colorID = hasAnimalColorOptions(colors)
      ? colors.find((c) => c.name === animal.animal_color)?.id
      : undefined;
    const currentColor = form.getValues("animal.animal_color_id");

    if (currentColor) {
      const ages = data?.data?.ages;
      if (
        animalType === "camel" &&
        ages?.length &&
        !form.getValues("animal.animal_age_id")
      ) {
        const ageId =
          (animal as { animal_age_id?: string }).animal_age_id ??
          ages.find(
            (a) => a.name === (animal as { animal_age?: string }).animal_age,
          )?.id;
        if (ageId) form.setValue("animal.animal_age_id", String(ageId));
      }
      return;
    }

    const dob = (() => {
      if (animal.date_of_birth == null || animal.date_of_birth === "")
        return "";
      const d = new Date(animal.date_of_birth);
      if (!isValid(d) || isNaN(d.getTime())) return "";
      return format(d, "yyyy-MM-dd");
    })();

    form.setValue("animal.name", animal.name || "");
    form.setValue("animal.father_name", animal.father_name || "");
    form.setValue("animal.mother_name", animal.mother_name || "");
    form.setValue("animal.mother_father_name", animal.mother_father_name || "");
    form.setValue("animal.gender", animal.gender || "male");
    form.setValue("animal.date_of_birth", dob);
    form.setValue("animal.height", animal.height || "");
    form.setValue(
      "animal.vaccination_status",
      readAnimalVaccinationStatus(animal),
    );
    form.setValue("animal.breed", animal.breed || "");
    form.setValue("animal.animal_color_id", colorID ? String(colorID) : "");
    form.setValue("animal.type", animal.type || "");
    if (animalType === "camel" && data?.data?.ages?.length) {
      const ageId =
        (animal as { animal_age_id?: string }).animal_age_id ??
        data.data.ages.find((a) => a.name === (animal as { animal_age?: string }).animal_age)
          ?.id;
      if (ageId) form.setValue("animal.animal_age_id", String(ageId));
    }
  }, [animal, animalType, data?.data, form]);
  const gender = form.watch("animal.gender");
  const colorOptions = data?.data?.colors;
  const ageOptions = useCamelAgeSelectOptions(
    animalType === "camel" ? data?.data?.ages : undefined,
  );

  const types = camelTypeOptions(gender);

  return isLoading ? (
    <motion.div
      className="space-y-6 p-1"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <FieldSkeleton half />

      <div className="grid sm:grid-cols-2 gap-4">
        <FieldSkeleton />
        <FieldSkeleton />
        <FieldSkeleton />
        <FieldSkeleton />

        <div className="space-y-2 col-span-2">
          <div className="h-4 w-24 bg-gray-300 dark:bg-gray-700 rounded animate-pulse" />
          <div className="flex gap-6">
            <div className="h-5 w-20 bg-gray-300 dark:bg-gray-700 rounded animate-pulse" />
            <div className="h-5 w-20 bg-gray-300 dark:bg-gray-700 rounded animate-pulse" />
          </div>
        </div>

        {/* Height for horses */}
        {animalType === "horse" && <FieldSkeleton />}

        {/* Color */}
        <FieldSkeleton />

        {animalType === "camel" && <FieldSkeleton />}

        {/* Breed */}
        <FieldSkeleton />

        {/* Type */}
        <FieldSkeleton />
      </div>
    </motion.div>
  ) : (
    <div className="space-y-4">
      <FormField
        name="animal.name"
        control={form.control}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="block mb-1">{t("animal.name")}</FormLabel>
            <FormControl>
              <input
                className="w-1/2 h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <FormField
          name="animal.father_name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="block mb-1">
                {t("animal.fatherName")}
              </FormLabel>
              <FormControl>
                <input
                  className="w-full h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                  {...field}
                  value={field.value ?? ""}
                  placeholder={t("create.optional")}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="animal.mother_name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="block mb-1">
                {t("animal.motherName")}
              </FormLabel>
              <FormControl>
                <input
                  className="w-full h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                  {...field}
                  value={field.value ?? ""}
                  placeholder={t("create.optional")}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="animal.mother_father_name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="block mb-1">
                {" "}
                {t("animal.fatherMotherName")}{" "}
              </FormLabel>
              <FormControl>
                <input
                  className="w-full h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                  {...field}
                  value={field.value ?? ""}
                  placeholder={t("create.optional")}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="animal.date_of_birth"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="block mb-1">
                {t("animal.dateOfBirth")}
                {animalType === "camel" ? ` (${t("create.optional")})` : ""}
              </FormLabel>
              <FormControl>
                <DatePicker
                  dates="before"
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  className="w-full h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="animal.gender"
          control={form.control}
          render={({ field }) => (
            <FormItem>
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
                        form.setValue("animal.type", "");
                        // Hidden now; still sent for a female camel.
                        form.setValue(
                          "animal.vaccination_status",
                          animal
                            ? readAnimalVaccinationStatus(animal)
                            : "unsure",
                        );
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
                        form.setValue("animal.vaccination_status", undefined);
                        form.setValue("animal.type", "");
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

        {/* The type replaces the vaccination status: every type of the chosen gender is one radio. */}
        <FormField
          name="animal.type"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="block mb-1">{t("animal.type")}</FormLabel>
              <FormControl>
                <div className="flex flex-wrap gap-x-4 gap-y-2 items-center min-h-10">
                  {types.map((item) => (
                    <label
                      key={item}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        checked={field.value === item}
                        onChange={() => field.onChange(item)}
                      />
                      <span>{t(`camel.${item}`)}</span>
                    </label>
                  ))}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {animalType === "horse" && (
          <FormField
            name="animal.height"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block mb-1">
                  {t("animal.height")}
                </FormLabel>
                <FormControl>
                  <input
                    type="number"
                    className="w-full h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                    {...field}
                    value={field.value ?? ""}
                    placeholder={t("create.optional")}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <FormField
          name="animal.animal_color_id"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="block mb-1">{t("animal.color")}</FormLabel>
              <FormControl>
                <SelectWithSearch
                  buttonClass="  w-full h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none flex items-center"
                  placeholder={t("animal.selectColor")}
                  value={field.value ?? ""}
                  setValue={field.onChange}
                  items={colorOptions ?? []}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {animalType === "camel" && (
          <FormField
            name="animal.animal_age_id"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block mb-1">
                  {t("animal.ageCategory")}
                </FormLabel>
                <FormControl>
                  <SelectWithSearch
                    buttonClass="  w-full h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none flex items-center"
                    placeholder={t("animal.selectAgeCategory")}
                    value={field.value ?? ""}
                    setValue={field.onChange}
                    items={ageOptions}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          name="animal.breed"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="block mb-1">{t("animal.breed")}</FormLabel>
              <FormControl>
                <input
                  className="w-full h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
