"use client";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "../../CubeFetcher";
import Form from "../form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Button } from "../ui/button";
import { toast } from "react-toastify";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import FileUpload from "../form/form-elements/FileInputExample";
import { Partner } from "./types";
import { t } from "i18next";
import { useState } from "react";

const formSchema = z.object({
  url: z.string().optional().nullable(),
  status: z.boolean().optional().nullable(),
  files: z.object({
    id: z.string().optional().nullable(),
    url: z.string().min(1),
  }),
});

export interface CreatePartnerProps {
  edit?: boolean;
  data?: Partner;
  onClose: () => void;
  onSuccess?: () => void;
  setIsLoading?: React.Dispatch<React.SetStateAction<boolean>>;
}
export default function CreatePartnerForm({
  edit,
  data,
  onClose,
  onSuccess,
  setIsLoading,
}: CreatePartnerProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: data?.url || "",
      status: data?.status ?? false,
      files: data?.media_files?.logo.url
        ? {
            id: data.media_files.logo.id
              ? String(data.media_files.logo.id)
              : null,
            url: data.media_files.logo.url || "",
          }
        : { id: null, url: "" },
    },
  });
  const lan = localStorage.getItem("language");
  const [loading, setloading] = useState(false);
  console.log(form.watch("files"));

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      setIsLoading?.(true);
      const res = edit
        ? await request(`/admin/partners/${data?.id}`, {
            method: "POST",
            body: {
              _method: "put",
              ...values,
              files: [
                {
                  collection_name: "logo",
                  url: values.files.url,
                },
              ],
            },
          })
        : await request("/admin/partners", {
            method: "POST",
            body: {
              ...values,
              files: [
                {
                  collection_name: "logo",
                  url: values.files.url,
                },
              ],
            },
          });

      console.log(res);
      if (res.success) {
        setIsLoading?.(false);
        onSuccess?.();
        queryClient.invalidateQueries({ queryKey: ["partners"] });
        toast.success(edit ? t("actions.updated") : t("actions.added"));
        onClose();
      }
      return res;
    },
    onError: (e: any) => {
      if (e.errors.errors) toast.error(e.errors.errors);
      setIsLoading?.(false);
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate(values);
  }
  return (
    <div className="">
      <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
        {edit ? t("home.editPartner") : t("home.addNewPartner")}
      </h1>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <FormField
              name="files"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("home.logo")}
                  </FormLabel>
                  <FormControl>
                    <FileUpload
                      modelName="Partner"
                      setValue={field.onChange}
                      collection="logo"
                      file={field.value}
                      onDelete={() => field.onChange({ id: null, url: "" })}
                      onLoading={setloading}
                      enableCrop={false}
                    />
                  </FormControl>
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.files?.url?.message}
                  </p>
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
                    {t("home.link")}
                  </FormLabel>
                  <FormControl>
                    <input
                      className="w-full  px-3 py-2  rounded-lg bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="status"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("home.status")}
                  </FormLabel>
                  <FormControl>
                    <Select
                      dir={lan === "ar" ? "rtl" : "ltr"}
                      value={field.value === true ? "1" : "0"}
                      onValueChange={(value) =>
                        form.setValue("status", value === "1")
                      }
                    >
                      <SelectTrigger className="w-full  bg-gray-100 border-none ">
                        <SelectValue placeholder={t("home.selectStatus")} />
                      </SelectTrigger>
                      <SelectContent className="z-9999999 bg-gray-100 space-x-2  text-sm">
                        <SelectItem value="1">{t("home.active")}</SelectItem>
                        <SelectItem value="0">{t("home.disabled")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 mt-2">
              <Button
                className="px-4 py-2 rounded-xl bg-brand-500  hover:bg-brand-600 text-white text-sm"
                type="submit"
                isLoading={mutation.isPending || loading}
              >
                {t("actions.save")}
              </Button>
              <Button
                className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
                variant={"secondary"}
                // onClick={onClose}
                onClick={() =>
                  console.log(form.formState.errors, form.getValues(), data)
                }
              >
                {t("actions.cancel")}
              </Button>
            </div>
          </div>
        </Form>
      </FormProvider>
    </div>
  );
}
