import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { Button } from "../ui/button";
import Form from "../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { useTranslation } from "react-i18next";
import { NotsTemplate } from "./types";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const formSchema = z.object({
  title: z.object({
    en: z.string().min(1),
    ar: z.string().min(1),
  }),
  body: z.object({
    en: z.string().min(1),
    ar: z.string().min(1),
  }),
});
export default function EditNotForm({
  data,
  onClose,
}: {
  data?: NotsTemplate;
  onClose?: () => void;
}) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: data?.title || { ar: "", en: "" },
      body: data?.body || { ar: "", en: "" },
    },
  });
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const res = await request(`/admin/notification-templates/${data?.id}`, {
        method: "POST",
        body: {
          _method: "put",
          ...values,
        },
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        toast.success(t("actions.updated"));
        onClose?.();
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
      console.log(e);
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate(values);
  }
  return (
    <>
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {t("not.edit")}
        </h1>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              name="title.ar"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("terms.arTitle")}
                  </FormLabel>
                  <FormControl>
                    <div className="flex  flex-col gap-3">
                      <input
                        dir="rtl"
                        className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                      {data?.title_must_contains && (
                        <div className="flex gap-2 items-center justify-start">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                onClick={() =>
                                  field.onChange(
                                    field.value + data?.title_must_contains,
                                  )
                                }
                                size={"sm"}
                                className="px-3 py-1 bg-success-500 hover:bg-brand-500 text-white rounded-xl shadow-sm text-sm transition-colors duration-200"
                              >
                                {data?.title_must_contains === "{user_name}"
                                  ? t("not.user_name")
                                  : t("not.animal_name")}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="z-999999">
                              {data?.title_must_contains === "{user_name}"
                                ? t("not.replaceUser")
                                : t("not.replaceAnimal")}
                            </TooltipContent>
                          </Tooltip>
                          <span className="text-sm text-red-700 flex gap-1">
                            {data?.title_must_contains == "{user_name}"
                              ? t("not.userRe")
                              : t("not.animalRe")}
                          </span>
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="title.en"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("terms.enTitle")}
                  </FormLabel>
                  <FormControl>
                    <div className="flex  flex-col gap-2">
                      <input
                        dir="ltr"
                        className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                      {data?.title_must_contains && (
                        <div className="flex gap-2 items-center justify-start">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                onClick={() =>
                                  field.onChange(
                                    field.value + data?.title_must_contains,
                                  )
                                }
                                size={"sm"}
                                className="px-3 py-1 bg-success-500 hover:bg-brand-500 text-white rounded-xl shadow-sm text-sm transition-colors duration-200"
                              >
                                {data?.title_must_contains === "{user_name}"
                                  ? t("not.user_name")
                                  : t("not.animal_name")}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="z-999999">
                              {data?.title_must_contains === "{user_name}"
                                ? t("not.replaceUser")
                                : t("not.replaceAnimal")}
                            </TooltipContent>
                          </Tooltip>
                          <span className="text-sm text-red-700 flex gap-1">
                            {data?.title_must_contains == "{user_name}"
                              ? t("not.userRe")
                              : t("not.animalRe")}
                          </span>
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="body.ar"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("terms.arBody")}
                  </FormLabel>
                  <FormControl>
                    <div className="flex  flex-col gap-2">
                      <input
                        dir="rtl"
                        className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                      {data?.body_must_contains && (
                        <div className="flex gap-2 items-center justify-start">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                onClick={() =>
                                  field.onChange(
                                    field.value + data?.body_must_contains,
                                  )
                                }
                                size={"sm"}
                                className="px-3 py-1 bg-success-500 hover:bg-brand-500 text-white rounded-xl shadow-sm text-sm transition-colors duration-200"
                              >
                                {data?.body_must_contains === "{user_name}"
                                  ? t("not.user_name")
                                  : t("not.animal_name")}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="z-999999">
                              {data?.body_must_contains === "{user_name}"
                                ? t("not.replaceUser")
                                : t("not.replaceAnimal")}
                            </TooltipContent>
                          </Tooltip>
                          <span className="text-sm text-red-700 flex gap-1">
                            {data?.body_must_contains == "{user_name}"
                              ? t("not.userRe")
                              : t("not.animalRe")}
                          </span>
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="body.en"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("terms.enBody")}
                  </FormLabel>
                  <FormControl>
                    <div className="flex  flex-col gap-2">
                      <input
                        dir="ltr"
                        className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                      />
                      {data?.body_must_contains && (
                        <div className="flex gap-2 items-center justify-start">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                onClick={() =>
                                  field.onChange(
                                    field.value + data?.body_must_contains,
                                  )
                                }
                                size={"sm"}
                                className="px-3 py-1 bg-success-500 hover:bg-brand-500 text-white rounded-xl shadow-sm text-sm transition-colors duration-200"
                              >
                                {data?.body_must_contains === "{user_name}"
                                  ? t("not.user_name")
                                  : t("not.animal_name")}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="z-999999">
                              {data?.body_must_contains === "{user_name}"
                                ? t("not.replaceUser")
                                : t("not.replaceAnimal")}
                            </TooltipContent>
                          </Tooltip>
                          <span className="text-sm text-red-700 flex gap-1">
                            {data?.body_must_contains == "{user_name}"
                              ? t("not.userRe")
                              : t("not.animalRe")}
                          </span>
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex gap-3 mt-2 items-end justify-end">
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
                onClick={() => onClose?.()}
              >
                {t("actions.cancel")}
              </Button>
            </div>
          </Form>
        </FormProvider>
      </div>
    </>
  );
}
