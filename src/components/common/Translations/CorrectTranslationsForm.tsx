import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { ITranslation } from "./types";
import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dispatch, SetStateAction } from "react";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
const formSchema = z.object({
  en_name: z.string().nonempty("الحقل مطلوب"),
  ar_name: z.string().nonempty("الحقل مطلوب"),
});
interface CorrectTranslationFormProps {
  id: string;
  keyValue: string;
  model:
    | "Language"
    | "FrontendConstant"
    | "Specialty"
    | "MedicalService"
    | "AnimalColor"
    | "AnimalAge"
    | "AdditionalService"
    | "City"
    | "TransportService"
    | "Product"
    | "ProductType";
  setOpen: Dispatch<SetStateAction<boolean>>;
  data: ITranslation[];
}
export default function CorrectTranslationForm({
  keyValue,
  id,
  model,
  setOpen,
  data,
}: CorrectTranslationFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      en_name: data?.find((t) => t.language_code === "en")?.name || "",
      ar_name: data?.find((t) => t.language_code === "ar")?.name || "",
    },
  });

  const query = useQueryClient();
  const { t } = useTranslation();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const res = await request(`/admin/translations/update/${id}`, {
        method: "POST",
        body: {
          model,
          data_translate: [
            {
              language_code: "en",
              fields: [
                {
                  key: keyValue,
                  value: values.en_name,
                },
              ],
            },
            {
              language_code: "ar",
              fields: [
                {
                  key: keyValue,
                  value: values.ar_name,
                },
              ],
            },
          ],
        },
      });

      if (res.success) {
        query.invalidateQueries({ queryKey: [model] });
        toast.success(t("actions.translated"));
        setOpen(false);
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
      setOpen(false);
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate(values);
  }
  return (
    <div className="">
      <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
        {t("correctTrans.title")}
      </h1>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <FormField
              name="en_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("correctTrans.english")}
                  </FormLabel>
                  <FormControl>
                    <input
                      onKeyDown={(e) => e.stopPropagation()}
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="ar_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mt-2">
                    {t("correctTrans.arabic")}
                  </FormLabel>
                  <FormControl>
                    <input
                      onKeyDown={(e) => e.stopPropagation()}
                      className="w-full px-3 py-2 rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
              onClick={() => setOpen(false)}
            >
              {t("actions.cancel")}
            </Button>
          </div>
        </Form>
      </FormProvider>
    </div>
  );
}
