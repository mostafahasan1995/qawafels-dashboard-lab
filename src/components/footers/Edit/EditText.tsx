import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { Button } from "../../ui/button";
import Form from "../../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../ui/form";
import { useTranslation } from "react-i18next";
import { FooterGroup } from "../types";
import { isTranslatableText } from "../utils";

const formSchema = z.object({
  en: z.string(),
  ar: z.string(),
});
export default function EditText({
  data,
  onSuccess,
  onClose,
}: {
  data: FooterGroup;
  onSuccess?: () => void;
  onClose?: () => void;
}) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: isTranslatableText(data)
      ? {
          ar: data.value.ar,
          en: data.value.en,
        }
      : {
          ar: "",
          en: "",
        },
  });
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await request(`/admin/footer/${data?.id}`, {
        method: "POST",
        body: {
          _method: "put",
          ...values,
        },
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["footer"] });
        toast.success(t("actions.updated"));
        onSuccess?.();
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
      console.log(e);
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const payload = {
      value: {
        en: values.en,
        ar: values.ar,
      },
    };
    console.log(payload);
    mutation.mutate(payload);
  }
  return (
    <div>
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {t(`footerEdit.${data.key}`)}
        </h1>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              name="ar"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("footerEdit.arabic")}
                  </FormLabel>
                  <FormControl>
                    <textarea
                      {...field}
                      className="w-full h-auto px-3 py-2 rounded-xl bg-gray-100"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="en"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("footerEdit.english")}
                  </FormLabel>
                  <FormControl>
                    <textarea
                      {...field}
                      className="w-full h-auto px-3 py-2 rounded-xl bg-gray-100"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
                onClick={() => onClose?.()}
              >
                {t("actions.cancel")}
              </Button>
            </div>
          </Form>
        </FormProvider>
      </div>
    </div>
  );
}
