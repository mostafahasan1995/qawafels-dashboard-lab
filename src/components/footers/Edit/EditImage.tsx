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
import { isImageValue } from "../utils";
import FileUpload from "../../form/form-elements/FileInputExample";

const formSchema = z.object({
  logo: z.object({
    id: z.string().nullable().optional(),
    url: z.string(),
  }),
});
export default function EditImage({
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
    defaultValues: {
      logo: isImageValue(data)
        ? {
            id: data.value.id == null ? null : String(data.value.id),
            url: data.value.url ?? "",
          }
        : {
            id: null,
            url: "",
          },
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
    formData.append("media_files[0][collection_name]", data.key);
    formData.append("media_files[0][url]", values.logo.url);

    mutation.mutate(formData);
  }

  return (
    <div>
      <div className=" overflow-auto">
        <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
          {t(`footerEdit.${data.key}`)}
        </h1>

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              name="logo"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-gray-800 dark:text-white mb-1">
                    {t("footerEdit.ataya_logo")}
                  </FormLabel>
                  <FormControl>
                    <FileUpload
                      modelName={"GeneralSetting"}
                      setValue={field.onChange}
                      collection={
                        data?.key === "ataya_logo" ? "logo" : data?.key
                      }
                      file={form.getValues("logo")}
                      // className="w-full h-full"
                      onDelete={() =>
                        form.setValue("logo", { id: null, url: "" })
                      }
                      enableCrop={false}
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
