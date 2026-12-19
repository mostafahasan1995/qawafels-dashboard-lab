import z from "zod";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import { IFile } from "@/components/Auctions/types";
import { Button } from "@/components/ui/button";
import CreateModal from "@/components/common/CreateModal";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import UploadFile from "@/components/common/UploadFile";

const formSchema = z.object({
  files: z.object({
    id: z.string().optional().nullable(),
    url: z.string(),
  }),
});
export default function UploadCatalog({
  id,
  data,
}: {
  id: string;
  data?: IFile;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      files: { id: data?.id || null, url: data?.url || "" },
    },
  });
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await request(`/admin/group-auctions/${id}`, {
        method: "PUT",
        body: {
          ...values,
        },
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["auctions", "group"] });
        toast.success(t("actions.updated"));
        setIsOpen(false);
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
      files: [
        {
          collection_name: "catalog",
          url: values.files.url,
        },
      ],
    };

    mutation.mutate(payload);
  }
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant="ghost"
          className="bg-slate-50 text-slate-800 text-sm py-1 px-3 rounded-md flex items-center hover:bg-slate-100  justify-between"
          size={"sm"}
        >
          {t("settingsButton.uploadFile")}
          <Upload className="size-3.5" />
        </Button>
      }
      contentProps={{}}
    >
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            {t("all.uploadCat")}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{t("all.catDesc")}</p>
        </div>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)}>
            {/* Upload Section */}
            <div className="p-4 rounded-xl border bg-gray-50 dark:bg-zinc-900/40">
              <FormField
                name="files"
                control={form.control}
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between gap-4">
                    <FormLabel className="text-gray-800 dark:text-white whitespace-nowrap">
                      {t("settingsButton.uploadFile")}
                    </FormLabel>

                    <FormControl>
                      <UploadFile
                        modelName="GroupAuction"
                        setValue={field.onChange}
                        fieldName="catalog"
                        value={field.value || undefined}
                        onDelete={() => {
                          form.setValue("files", { id: null, url: "" });
                        }}
                        className="h-12 min-w-[180px]"
                      />
                    </FormControl>

                    {form.formState.errors.files?.url?.message && (
                      <p className="text-red-500 text-sm">
                        {form.formState.errors.files?.url?.message}
                      </p>
                    )}

                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                className="px-5 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium transition-all hover:shadow-lg hover:shadow-brand-500/40"
                type="submit"
                isLoading={mutation.isPending}
              >
                {t("actions.save")}
              </Button>

              <Button
                className="px-5 py-2 rounded-xl text-sm"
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
}
