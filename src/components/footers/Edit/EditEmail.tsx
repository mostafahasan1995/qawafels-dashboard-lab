import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { Button } from "../../ui/button";
import Form from "../../form/Form";
import { FormControl, FormField, FormItem, FormMessage } from "../../ui/form";
import { useTranslation } from "react-i18next";
import { FooterGroup } from "../types";
import { isEmailValue } from "../utils";

const formSchema = z.object({
  email: z.email(),
});
export default function EditEmail({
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
    defaultValues: isEmailValue(data)
      ? {
          email: data.value,
        }
      : {
          email: "",
        },
  });
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: FormData) => {
      const res = await request(`/admin/footer/${data?.id}`, {
        method: "POST",
        body: values,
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
    const formData = new FormData();
    formData.append("_method", "put");
    formData.append("value[value]", values.email);
    mutation.mutate(formData);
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
              name="email"
              control={form.control}
              render={({ field }) => (
                <FormItem>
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
