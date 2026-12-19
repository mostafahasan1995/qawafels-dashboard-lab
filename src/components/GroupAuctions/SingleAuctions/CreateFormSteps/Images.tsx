import FileUpload from "@/components/form/form-elements/FileInputExample";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { SingleAuctionFormValues } from "../CreateSingleAuctionForm";

export default function SingleAuctionImages({
  onLoading,
}: {
  onLoading?: (pending: boolean) => void;
}) {
  const form = useFormContext<SingleAuctionFormValues>();
  const [step, setStep] = useState(1);
  const [imagesCount, setImagesCount] = useState(
    form.getValues("additional_images")?.length || 0,
  );
  const [videosCount, setVideosCount] = useState(
    form.getValues("videos")?.length || 0,
  );
  const { t } = useTranslation();
  return (
    <>
      <div className="flex space-x-4 items-start flex-wrap">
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
        <FormLabel
          className={`pb-1 mb-3 inline-block w-fit border-b cursor-pointer hover:border-gray-800 ${
            step === 4
              ? "text-gray-900 border-gray-900 dark:text-white"
              : "text-gray-500 border-gray-200 dark:text-gray-400"
          }`}
          onClick={() => setStep(4)}
        >
          {t("images.videoUrl")}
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
                  modelName={"SingleAuction"}
                  setValue={field.onChange}
                  collection="main_image"
                  file={
                    field.value
                      ? {
                          id: field.value.id ?? null,
                          url: field.value.url ?? "",
                        }
                      : undefined
                  }
                  onDelete={() => {
                    form.setValue("main_image", { id: null, url: "" });
                  }}
                  onLoading={onLoading}
                />
              </FormControl>
              <p className="text-red-500 text-sm mt-1">
                {form.formState?.errors?.main_image?.url?.message}
              </p>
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
                      onLoading={onLoading}
                      modelName={"SingleAuction"}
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
                      // className={
                      //   form.getValues(`additional_images.${idx}`).url?.length >
                      //   0
                      //     ? "w-full h-full"
                      //     : ""
                      // }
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
              !form.getValues(`additional_images.${imagesCount - 1}`).url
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
                  modelName={"SingleAuction"}
                  setValue={field.onChange}
                  collection="video"
                  file={form.getValues("video") || { id: null, url: "" }}
                  onDelete={() => form.setValue("video", { id: null, url: "" })}
                  className="w-full min-h-full p-3"
                  video
                  onLoading={onLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
      {step === 4 && (
        <>
          {Array.from({ length: videosCount }).map((_, idx) => (
            <FormField
              key={idx}
              name={`videos.${idx}`}
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block mb-1">
                    {t("images.videoUrl")}
                  </FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <input
                        className="w-full h-10 min-h-10 px-3 py-2 rounded-md bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                        {...field}
                        placeholder="https://example.com/video"
                      />
                    </FormControl>

                    {/* DELETE BUTTON */}
                    <Button
                      type="button"
                      variant="destructive"
                      className="px-3 py-2"
                      onClick={() => {
                        const updated = [...form.getValues("videos")];
                        updated.splice(idx, 1);
                        form.setValue("videos", updated);
                        setVideosCount(updated.length);
                      }}
                    >
                      <Trash2 className="size-4 text-white" />
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}

          <Button
            variant={"ghost"}
            className="w-full px-3 py-2 text-brand-500 text-base hover:text-brand-600"
            onClick={() => {
              const updated = [...form.getValues("videos"), ""];
              form.setValue("videos", updated);
              setVideosCount(updated.length);
            }}
            disabled={
              videosCount > 0 && !form.watch(`videos.${videosCount - 1}`)
            }
          >
            <Plus className="w-4 h-4" />
            {t("images.addUrl")}
          </Button>
        </>
      )}
    </>
  );
}
