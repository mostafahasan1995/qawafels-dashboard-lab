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
import { isSocialValue } from "../utils";
import FileUpload from "../../form/form-elements/FileInputExample";

const formSchema = z.object({
  value: z.string(),
  image: z.object({
    id: z.string().nullable().optional(),
    url: z.string(),
  }),
});
export default function EditSocialForm({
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
    defaultValues: isSocialValue(data)
      ? {
          value: data.value.value || "",
          image: {
            id:
              data.value.image?.id == null ? null : String(data.value.image.id),
            url: data.value.image?.url ?? "",
          },
        }
      : {
          value: "",
          image: {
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
    formData.append("value[value]", values.value);
    // For the Footer model, the media collection name should match the key
    // (facebook, instagram, youtube, twitter). The temp upload uses the
    // 'logo' collection on GeneralSetting, but the final attach here must
    // use the footer's own collection name.
    formData.append("media_files[0][collection_name]", data.key);
    formData.append("media_files[0][url]", values.image.url);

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
              name="value"
              control={form.control}
              render={({ field }) => (
                <FormItem>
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
              name="image"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <FileUpload
                      modelName={"GeneralSetting"}
                      setValue={field.onChange}
                      // Social media icons for footer all use the same
                      // 'logo' media collection on the backend.
                      collection={"logo"}
                      file={form.getValues("image")}
                      onDelete={() =>
                        form.setValue("image", { id: null, url: "" })
                      }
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
