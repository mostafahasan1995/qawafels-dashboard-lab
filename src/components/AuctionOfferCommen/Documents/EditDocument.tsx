import { IFile } from "@/components/Auctions/types";
import CreateModal from "@/components/common/CreateModal";
import UploadFile from "@/components/common/UploadFile";
import Form from "@/components/form/Form";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { request } from "@/CubeFetcher";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { t } from "i18next";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import z from "zod";
interface EditDocsProps {
  id: string;
  owner_document?: IFile;
  info_certificate?: IFile;
  medical_exam_certificate?: IFile;
  type: "offers" | "auctions";
}
const formSchema = z.object({
  owner_document: z
    .object({
      id: z.string().optional().nullable(),
      url: z.string(),
    })
    .nullable()
    .optional(),
  info_certificate: z
    .object({
      id: z.string().optional().nullable(),
      url: z.string(),
    })
    .nullable()
    .optional(),
  medical_exam_certificate: z
    .object({
      id: z.string().optional().nullable(),
      url: z.string(),
    })
    .nullable()
    .optional(),
});

export default function EditDocs({
  id,
  owner_document,
  medical_exam_certificate,
  info_certificate,
  type,
}: EditDocsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      owner_document: owner_document,
      medical_exam_certificate: medical_exam_certificate,
      info_certificate: info_certificate,
    },
  });
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await request(`/admin/${type}/${id}`, {
        method: "POST",
        body: {
          _method: "put",
          files: values,
        },
      });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: [type, id] });

        toast.success(t("actions.updated"));
        setIsOpen(false);
      }
      return res;
    },
  });
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const files = [
      values.medical_exam_certificate && {
        collection_name: "medical_exam_certificate",
        url: values.medical_exam_certificate?.url,
      },
      values.owner_document && {
        collection_name: "owner_document",
        url: values.owner_document?.url,
      },
      values.info_certificate && {
        collection_name: "info_certificate",
        url: values.info_certificate?.url,
      },
    ].filter(Boolean);
    console.log(files);
    mutation.mutate(files);
  }

  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        <Button
          variant={"ghost"}
          className="text-brand-500 text-base px-3 py-2 hover:text-success-700 rounded-md hover:underline"
        >
          {t("actions.edit")}
        </Button>
      }
      contentProps={{
        className: "max-w-2xl w-full  overflow-y-auto max-h-[90vh] ",
      }}
    >
      <div className="overflow-auto">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
          {t("docs.title")}
        </h1>
      </div>
      <FormProvider {...form}>
        <Form
          onSubmit={form.handleSubmit(onSubmit)}
          className="overflow-auto space-y-4"
        >
          <FormField
            name="medical_exam_certificate"
            control={form.control}
            render={({ field }) => (
              <FormItem className="flex justify-between items-center">
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("docs.medical")}
                </FormLabel>
                <FormControl>
                  <UploadFile
                    modelName={type === "offers" ? "Offer" : "Auction"}
                    setValue={field.onChange}
                    fieldName="medical_exam_certificate"
                    value={field.value || undefined}
                    onDelete={() => {
                      form.setValue("medical_exam_certificate", undefined);
                      queryClient.invalidateQueries({
                        queryKey: [type, id],
                      });
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="owner_document"
            control={form.control}
            render={({ field }) => (
              <FormItem className="flex justify-between items-center">
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("docs.owner")}
                </FormLabel>
                <FormControl>
                  <UploadFile
                    modelName={type === "offers" ? "Offer" : "Auction"}
                    setValue={field.onChange}
                    fieldName="owner_document"
                    value={field.value || undefined}
                    onDelete={() => {
                      // form.setValue("owner_document", undefined);
                      queryClient.invalidateQueries({
                        queryKey: [type, id],
                      });
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="info_certificate"
            control={form.control}
            render={({ field }) => (
              <FormItem className="flex justify-between items-center">
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("docs.info")}
                </FormLabel>
                <FormControl>
                  <UploadFile
                    modelName={type === "offers" ? "Offer" : "Auction"}
                    setValue={field.onChange}
                    fieldName="info_certificate"
                    value={field.value || undefined}
                    onDelete={() => {
                      form.setValue("info_certificate", undefined);
                      queryClient.invalidateQueries({
                        queryKey: [type, id],
                      });
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </Form>
      </FormProvider>
      <Button
        className="px-4 py-2 rounded-md bg-brand-500 hover:bg-brand-600 text-white text-sm"
        type="submit"
        isLoading={mutation.isPending}
        onClick={() => {
          form.handleSubmit(onSubmit)();
        }}
      >
        {t("actions.save")}
      </Button>
    </CreateModal>
  );
}
