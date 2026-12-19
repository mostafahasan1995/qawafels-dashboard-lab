"use client";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import FileUpload from "@/components/form/form-elements/FileInputExample";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import Form from "@/components/form/Form";
import { request } from "@/CubeFetcher";
import { Bank } from "./types";
import { t } from "i18next";

const formSchema = z.object({
  name: z.string().min(1),
  account_holder_name: z.string().min(1),
  account_number: z.string().min(1),
  iban: z.string().min(1),
  media_files: z
    .array(
      z.object({
        id: z.string().optional().nullable(),
        url: z.string(),
      }),
    )
    .optional(),
});

export interface CreateBankFormProps {
  edit?: boolean;
  data?: Bank;
  onClose: () => void;
  onSuccess?: () => void;
  setIsLoading?: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function CreateBankForm({
  edit,
  data,
  onClose,
  onSuccess,
  setIsLoading,
}: CreateBankFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: data?.name || "",
      account_holder_name: data?.account_holder_name || "",
      account_number: data?.account_number || "",
      iban: data?.iban || "",
      media_files: data?.media_files?.logo?.url
        ? [
            {
              id: data.media_files.logo.id,
              url: data.media_files.logo.url,
            },
          ]
        : [{ id: null, url: "" }],
    },
  });

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      setIsLoading?.(true);

      const logoUrl = values.media_files?.[0]?.url;
      const body: any = {
        name: values.name,
        account_holder_name: values.account_holder_name,
        account_number: values.account_number,
        iban: values.iban,
        ...(logoUrl
          ? {
              files: [
                {
                  collection_name: "logo",
                  url: logoUrl,
                },
              ],
            }
          : {}),
      };

      const res = edit
        ? await request(`/admin/banks/${data?.id}`, {
            method: "POST",
            body: { _method: "put", ...body },
          })
        : await request("/admin/banks", {
            method: "POST",
            body,
          });

      if (res.success) {
        setIsLoading?.(false);
        onSuccess?.();
        queryClient.invalidateQueries({ queryKey: ["banks"] });
        toast.success(edit ? t("actions.updated") : t("actions.added"));
        onClose();
      }
      return res;
    },
    onError: (e: any) => {
      setIsLoading?.(false);
      if (e.errors.errors) toast.error(e.errors.errors);
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate(values);
  }

  return (
    <div className="p-3 overflow-y-auto">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
        {edit ? t("banks.edit") : t("banks.addTitle")}
      </h1>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <FormField
              name="media_files.0"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("banks.logo")}
                  </FormLabel>
                  <FormControl>
                    <FileUpload
                      modelName="Bank"
                      setValue={field.onChange}
                      collection="logo"
                      file={field.value}
                      onDelete={() =>
                        form.setValue("media_files.0", { id: null, url: "" })
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("banks.name")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full px-3 py-2 rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="account_holder_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("banks.accountHolder")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full px-3 py-2 rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="account_number"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("banks.accountNumber")}
                  </FormLabel>
                  <FormControl>
                    <input
                      dir="ltr"
                      className="w-full px-3 py-2 rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="iban"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("banks.iban")}
                  </FormLabel>
                  <FormControl>
                    <input
                      dir="ltr"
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
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm"
              type="submit"
              isLoading={mutation.isPending}
            >
              {t("actions.save")}
            </Button>
            <Button
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
              variant={"secondary"}
              onClick={onClose}
            >
              {t("actions.cancel")}
            </Button>
          </div>
        </Form>
      </FormProvider>
    </div>
  );
}
