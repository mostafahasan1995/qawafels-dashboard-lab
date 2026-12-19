import CreateModal from "@/components/common/CreateModal";
import Form from "@/components/form/Form";
import FileUpload from "@/components/form/form-elements/FileInputExample";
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
import { Plus } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import z from "zod";
interface EditImagesProps {
  id: string;
  mainImage: {
    id?: string | null;
    url: string;
  };
  additionalImages?: {
    id?: string | null;
    url: string;
  }[];
  video?: {
    id?: string | null;
    url: string;
  };
  type: "auctions" | "offers";
}
const formSchema = z.object({
  main_image: z.object({
    id: z.string().or(z.number()).optional().nullable(),
    url: z.string(),
  }),
  additional_images: z.array(
    z.object({
      id: z.string().or(z.number()).optional().nullable(),
      url: z.string(),
    }),
  ),
  video: z
    .object({
      id: z.string().or(z.number()).optional().nullable(),
      url: z.string(),
    })
    .optional()
    .nullable(),
});

export default function EditImages({
  id,
  mainImage,
  additionalImages,
  type,
  video,
}: EditImagesProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [imagesCount, setImagesCount] = useState(additionalImages?.length || 0);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      main_image: mainImage,
      additional_images: additionalImages || [],
      video: video,
    },
  });
  const { t } = useTranslation();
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
      {
        collection_name: "main_image",
        url: values.main_image.url,
      },
      values.video?.url
        ? {
            collection_name: "video",
            url: values.video.url,
          }
        : undefined,
      ...values.additional_images.map((img) => ({
        collection_name: "additional_images",
        url: img.url,
      })),
    ].filter((file): file is { collection_name: string; url: string } =>
      Boolean(file?.url),
    );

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
      <FormProvider {...form}>
        <Form
          onSubmit={form.handleSubmit(onSubmit)}
          className="overflow-auto space-y-4"
        >
          <div className="flex space-x-4 items-start">
            <FormLabel
              className={`pb-1 mb-3 inline-block w-fit border-b cursor-pointer hover:border-gray-800 ${
                step === 1
                  ? "text-gray-900 border-gray-900 dark:text-white"
                  : "text-gray-500 border-gray-200 dark:text-gray-400"
              }`}
              onClick={() => setStep(1)}
            >
              {t("images.mainImage")}
            </FormLabel>

            <FormLabel
              className={`pb-1 mb-3 inline-block w-fit border-b cursor-pointer hover:border-gray-800 ${
                step === 2
                  ? "text-gray-900 border-gray-900 dark:text-white"
                  : "text-gray-500 border-gray-200 dark:text-gray-400"
              }`}
              onClick={() => setStep(2)}
            >
              {t("images.additional")}
            </FormLabel>

            <FormLabel
              className={`pb-1 mb-3 inline-block w-fit border-b cursor-pointer hover:border-gray-800 ${
                step === 3
                  ? "text-gray-900 border-gray-900 dark:text-white"
                  : "text-gray-500 border-gray-200 dark:text-gray-400"
              }`}
              onClick={() => setStep(3)}
            >
              {t("images.video")}
            </FormLabel>
          </div>

          {step === 1 && (
            <FormField
              name="main_image"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <FileUpload
                      modelName={type === "auctions" ? "Auction" : "Offer"}
                      setValue={field.onChange}
                      collection="main_image"
                      file={form.getValues("main_image")}
                      className="w-full min-h-full"
                      onDelete={() =>
                        form.setValue("main_image", { id: null, url: "" })
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {step === 2 && (
            <>
              {Array.from({ length: imagesCount }).map((_, idx) => (
                <FormField
                  key={idx}
                  name={`additional_images.${idx}`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <FileUpload
                          modelName={type === "auctions" ? "Auction" : "Offer"}
                          collection={`[additional_images][${idx}]`}
                          file={field.value}
                          setValue={field.onChange}
                          onDelete={() => {
                            const updated = [
                              ...form.getValues("additional_images"),
                            ];
                            updated.splice(idx, 1);
                            form.setValue("additional_images", updated);
                            setImagesCount(updated.length);
                          }}
                          className="w-full min-h-full"
                          group={true}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}

              <Button
                variant={"ghost"}
                className=" w-full px-3 py-2 text-brand-500 text-base hover:text-brand-600"
                onClick={() => {
                  const updated = [
                    ...form.getValues("additional_images"),
                    { id: null, url: "" },
                  ];
                  form.setValue("additional_images", updated);
                  setImagesCount(updated.length);
                }}
                disabled={
                  imagesCount > 0 &&
                  !form.watch(`additional_images.${imagesCount - 1}`).url
                }
              >
                <Plus className="w-4 h-4" />
                {t("images.addImage")}
              </Button>
            </>
          )}

          {step === 3 && (
            <FormField
              name="video"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <FileUpload
                      modelName={type === "auctions" ? "Auction" : "Offer"}
                      setValue={field.onChange}
                      collection="video"
                      file={form.getValues("video") || { id: null, url: "" }}
                      onDelete={() =>
                        form.setValue("video", { id: null, url: "" })
                      }
                      className="w-full min-h-full p-3"
                      video
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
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
