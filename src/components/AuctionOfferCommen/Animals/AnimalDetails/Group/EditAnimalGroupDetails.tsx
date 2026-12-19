import z from "zod";
import { useState } from "react";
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
import SelectWithSearch from "@/components/common/SelectWithSearch";
import { IAuctionDetails } from "@/components/Auctions/types";
import { OfferDetails } from "@/components/offers/types";
import { useTranslation } from "react-i18next";
import { useConfig } from "@/components/Config/configRequest";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

const formSchema = z.object({
  breed: z.string().min(1),
  count: z
    .union([z.number(), z.string()])
    .refine((val) => val !== undefined && val !== null && val !== ""),
  additional_services: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
    }),
  ),
  custom_services: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
    }),
  ),
});
const EditAnimalGroupDetails = ({
  animalData,
  type,
}: {
  animalData?: IAuctionDetails | OfferDetails;
  type: "offers" | "auctions";
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);

  const animal =
    animalData?.animal_type === "horse"
      ? animalData?.horse_group
      : animalData?.camel_group;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      breed: animal?.breed || "",
      count: Number(animal?.count) || 0,
      additional_services: animal?.additional_service || [],
      custom_services: animal?.custom_service || [],
    },
  });
  const [additional, setAdditional] = useState(
    animal?.additional_service.length || 0,
  );
  const [custom, setCustom] = useState(animal?.custom_service.length || 0);
  const { t } = useTranslation();

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const animalKey =
        animalData?.animal_type === "camel" ? "camel_group" : "horse_group";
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
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const addedCustom = values.custom_services.filter(
      (v) => !animal?.custom_service.some((a) => a.id === v.id),
    );

    const deletedCustom = animal?.custom_service.filter(
      (a) => !values.custom_services.some((v) => v.id === a.id),
    );

    const payload = {
      ...values,
      additional_services: values.additional_services.map((item) => item.id),
      custom_services: {
        add: addedCustom?.map((item) => item.name),
        delete: deletedCustom?.map((item) => item.id),
      },
    };
    console.log(payload);
    mutation.mutate(payload);
  }

  const config = useConfig({
    animal_type: animalData?.animal_type,
    additional_services: true,
  });

  const stepFields: Record<number, any> = {
    1: ["count", "breed"],
    2: ["additional_services"],
    3: ["custom_services"],
  };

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
    >
      <div className=" overflow-auto space-y-3">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {type === "auctions" ? t("actions.edit") : t("offers.edit")}
        </h1>
        <div className="flex gap-2 overflow-x-auto pb-2 flex-wrap">
          <div
            onClick={() => setStep(1)}
            className={cn(
              "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
              step == 1 && " font-bold",
            )}
          >
            <span
              className={cn(
                "w-7 h-7 grid place-items-center rounded-full bg-slate-200 dark:bg-slate-500 dark:text-white",
                step == 1 && "bg-brand-500 text-white",
              )}
            >
              1
            </span>
            {t("animalGroup.info")}
          </div>
          <div
            onClick={() => setStep(2)}
            className={cn(
              "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
              step == 2 && " font-bold",
            )}
          >
            <span
              className={cn(
                "w-7 h-7 grid place-items-center rounded-full bg-slate-200 dark:bg-slate-500 dark:text-white",
                step == 2 && "bg-brand-500 text-white",
              )}
            >
              2
            </span>
            {t("animalGroup.additional")}
          </div>
          <div
            onClick={() => setStep(3)}
            className={cn(
              "flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer",
              step == 3 && " font-bold",
            )}
          >
            <span
              className={cn(
                "w-7 h-7 grid place-items-center rounded-full bg-slate-200 dark:bg-slate-500 dark:text-white",
                step == 3 && "bg-brand-500 text-white",
              )}
            >
              3
            </span>
            {t("animalGroup.custom")}
          </div>
        </div>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
            {step === 1 && (
              <>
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
                          className="w-full  px-3 py-2  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="count"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-gray-800 dark:text-white mb-1">
                        {t("animalGroup.number")}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          className="w-full px-3 py-2 rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                          {...field}
                          value={field.value ?? ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}
            {step === 2 && (
              <>
                {Array.from({ length: additional }).map((_, idx) => (
                  <FormField
                    key={idx}
                    name={`additional_services.${idx}`}
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="block mb-1">
                          {t("animalGroup.service")} ({idx + 1})
                        </FormLabel>
                        <div className="flex items-center gap-2">
                          <FormControl>
                            <SelectWithSearch
                              buttonClass="w-full bg-gray-100 border-none"
                              placeholder={t("animal.selectService")}
                              value={field.value?.id}
                              setValue={(value) =>
                                field.onChange({ name: "", id: value })
                              }
                              items={
                                config?.data?.data?.additional_services || []
                              }
                              className="max-h-60"
                            />
                          </FormControl>

                          {/* DELETE BUTTON */}
                          <Button
                            type="button"
                            variant="destructive"
                            className="px-3 py-2"
                            onClick={() => {
                              const updated = [
                                ...(form.getValues("additional_services") ||
                                  []),
                              ];
                              updated.splice(idx, 1);
                              form.setValue("additional_services", updated);
                              setAdditional(updated.length);
                            }}
                          >
                            <Trash2 className="size-4 text-white" />
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
                <Button
                  variant={"ghost"}
                  className=" w-full px-3 py-2 text-brand-500 text-base hover:text-brand-600"
                  onClick={() => {
                    const updated = [
                      ...form.getValues("additional_services"),
                      { id: "", name: "" },
                    ];
                    form.setValue("additional_services", updated);
                    setAdditional(updated.length);
                  }}
                  disabled={
                    additional > 0 &&
                    !form.watch(`additional_services.${additional - 1}`).id
                  }
                >
                  <Plus className="w-4 h-4" />
                  {t("animalGroup.addAdditional")}
                </Button>
              </>
            )}
            {step === 3 && (
              <>
                {Array.from({ length: custom }).map((_, idx) => (
                  <FormField
                    key={idx + 1}
                    name={`custom_services.${idx}.name`}
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="block mb-1">
                          {t("animalGroup.service")} ({idx})
                        </FormLabel>
                        <div className="flex items-center gap-2">
                          <FormControl>
                            <input
                              className="w-full h-10 min-h-10 px-3 py-2 rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                              {...field}
                            />
                          </FormControl>

                          {/* DELETE BUTTON */}
                          <Button
                            type="button"
                            variant="destructive"
                            className="px-3 py-2"
                            onClick={() => {
                              const updated = [
                                ...form.getValues("custom_services"),
                              ];
                              updated.splice(idx, 1);
                              form.setValue("custom_services", updated);
                              setCustom(updated.length);
                            }}
                          >
                            <Trash2 className="size-4 text-white" />
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}

                <Button
                  variant={"ghost"}
                  className="w-full px-3 py-2 text-brand-500 text-base hover:text-brand-600"
                  onClick={() => {
                    const updated = [
                      ...form.getValues("custom_services"),
                      { name: "", id: "" },
                    ];
                    form.setValue("custom_services", updated);
                    setCustom(updated.length);
                  }}
                  disabled={
                    custom > 0 &&
                    !form.watch(`custom_services.${custom - 1}`).name
                  }
                >
                  <Plus className="w-4 h-4" />
                  {t("animalGroup.addCustom")}
                </Button>
              </>
            )}

            <div className="flex gap-3 mt-3">
              <Button
                className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
                type="submit"
                onClick={async (e) => {
                  e.preventDefault();
                  if (step === 3) {
                    onSubmit(form.getValues());
                  } else {
                    const fields = stepFields[step];

                    const valid = await form.trigger(fields, {
                      shouldFocus: true,
                    });

                    if (valid) {
                      setStep(step + 1);
                    } else console.log(valid, fields);
                    console.log(step);
                  }
                }}
                isLoading={mutation.isPending}
              >
                {step === 3 ? t("actions.save") : t("actions.next")}
              </Button>
              <Button
                className="px-4 py-2 rounded-xl bg-gray-100 text-sm dark:bg-gray-500"
                variant={"secondary"}
                onClick={() => {
                  if (step !== 1) {
                    setStep(step - 1);
                  } else {
                    setIsOpen(false);
                  }
                }}
              >
                {step !== 1 ? t("actions.prev") : t("actions.cancel")}
              </Button>
            </div>
          </Form>
        </FormProvider>
      </div>
    </CreateModal>
  );
};
export default EditAnimalGroupDetails;
