import z from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { LinkIndex } from "../../types";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import DeleteButton from "@/components/common/DeleteButton";
import { Trash2 } from "lucide-react";
import { t } from "i18next";

const formSchema = z.object({
  name_en: z.string().min(1),
  name_ar: z.string().min(1),
  url: z.string().min(1),
});
export default function CreateLinkForm({
  data,
  edit,
  onSuccess,
  onClose,
}: {
  data?: LinkIndex;
  edit?: boolean;
  onSuccess?: () => void;
  onClose?: () => void;
}) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name_ar: data?.name_ar || "",
      name_en: data?.name_en || "",
      url: data?.url || "",
    },
  });
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await request(
        edit ? `/admin/links/${data?.id}` : "/admin/links",
        {
          method: edit ? "PUT" : "POST",
          body: values,
        },
      );

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["footer"] });
        queryClient.invalidateQueries({ queryKey: ["links"] });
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
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await request(`/admin/links/${data?.id}`, {
        method: "delete",
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["footer"] });
        queryClient.invalidateQueries({ queryKey: ["links"] });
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
    console.log(values);
    mutation.mutate(values);
  }
  return (
    <div>
      <div className=" overflow-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
            {edit ? "تعديل الرابط" : "انشاء رابط جديد"}
          </h1>
          {edit && (
            <DeleteButton
              className="z-999999 w-fit"
              trigger={
                <Button
                  variant="ghost"
                  className="bg-red-500 hover:bg-red-600 text-sm hover:text-white text-white py-1 px-2 rounded-full shadow-md"
                  size={"icon"}
                  isLoading={deleteMutation.isPending}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              }
              onClick={deleteMutation.mutate}
            />
          )}
        </div>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              name="name_ar"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("footerEdit.arabic")}
                  </FormLabel>
                  <FormControl>
                    <input
                      dir="rtl"
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="name_en"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("footerEdit.english")}
                  </FormLabel>
                  <FormControl>
                    <input
                      dir="ltr"
                      className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="url"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    الرابط
                  </FormLabel>
                  <FormControl>
                    <input
                      dir="ltr"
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
