import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, type Control, type Resolver } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import Form from "@/components/form/Form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "react-toastify";
import { t } from "i18next";
import { useCallback, useRef } from "react";
import FileUpload from "@/components/form/form-elements/FileInputExample";
import type { Advertisement } from "@/pages/webContent/Advertisements";

// Change this constant if the backend model_name differs from "Advertisement"
const AD_MODEL_NAME = "Advertisement" as const;
const AD_COLLECTION = "ad_image" as const;
const AD_VIDEO_COLLECTION = "ad_video" as const;

/** Storage base URL (e.g. https://api-staging.qawafels.com) for resolving relative image URLs */
const getStorageOrigin = (): string => {
  const apiBase =
    import.meta.env.VITE_API_BASE_URL || "https://api-staging.qawafels.com/api";
  try {
    return new URL(apiBase).origin;
  } catch {
    return "https://api-staging.qawafels.com";
  }
};

/** Detects if a URL points to a video file (by path or extension). Exported for AdCard. */
export function isVideoUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  const u = url.toLowerCase();
  return /\/videos\/|\.(mp4|webm|mov|ogv)(\?|$)/i.test(u);
}

/** Ensures the image URL is absolute. Relative paths (e.g. /storage/...) fail when app runs on different origin. */
function toAbsoluteImageUrl(url: string): string {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://"))
    return trimmed;

  // Get origin
  const origin = getStorageOrigin();
  // Ensure path starts with /
  let path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;

  // If the path doesn't start with /storage, and we are talking about local storage, maybe prepend it?
  // However, usually the API returns /storage/....
  // Let's just prepend /storage if it's missing AND likely needed (heuristic).
  // But be careful not to break other paths.
  // Safest is to just prepend origin.
  // If the user says "the image stored to the database but still not shown",
  // and the example was "https://api-staging.qawafels.com/storage/images/...",
  // but maybe the API returns "images/13/..." without storage prefix?
  // Let's assume if it doesn't start with /storage and doesn't start with http, prepend /storage if not present.

  if (!path.startsWith("/storage") && !path.startsWith("/assets")) {
    // Check if it looks like a media path (e.g. images/)
    // This is a guess. Let's just prepend /storage if it's missing.
    path = `/storage${path}`;
  }

  return `${origin}${path}`;
}

const formSchema = z.object({
  active: z.boolean(),
  duration: z.coerce
    .number({ message: t("validation.invalid_number") })
    .int()
    .positive({ message: t("validation.min_number", { min: 1 }) }),
  media: z.object({
    type: z.enum(["image", "video"]),
    id: z.string().nullable().optional(),
    url: z.string(),
  }),
}).refine((data) => (data.media?.url?.trim() ?? "") !== "", {
  message: t("advertisements.imageOrVideoRequired"),
  path: ["media", "url"],
});

type FormValues = {
  active: boolean;
  duration: number;
  media: { type: "image" | "video"; id?: string | null; url: string };
};

export interface CreateAdvertisementFormProps {
  edit?: boolean;
  data?: Advertisement;
  onClose: () => void;
  onSuccess?: () => void;
  setIsLoading?: React.Dispatch<React.SetStateAction<boolean>>;
}

/**
 * Extracts the ad_image media entry from an Advertisement record.
 * Handles multiple backend response shapes (Laravel/Spatie Media Library):
 *   1. media_files.ad_image  → { id, url }  (standard project pattern)
 *   2. media[]               → array entry with collection_name === "ad_image"
 *   3. image                 → direct { id, url }
 *   4. ad_image              → top-level object (some Laravel APIs)
 *   5. ad_image_url          → direct URL string (getFirstMediaUrl pattern)
 *
 * URL can be in: url, original_url, or full_url (Spatie uses original_url).
 * IDs are kept as string | null to match the project-wide IFile convention.
 */
export function getAdImage(ad: Advertisement): {
  id: string | null;
  url: string;
} {
  const raw = ad as any;

  const pickUrl = (obj: any): string | null =>
    obj?.url ?? obj?.original_url ?? obj?.full_url ?? null;

  // 0. media_file.ad_image (when media_file is { ad_image, ad_video })
  const mfAdImage = raw.media_file?.ad_image;
  const mfAdImageUrl = pickUrl(mfAdImage);
  if (mfAdImageUrl) {
    return {
      id: mfAdImage?.id ? String(mfAdImage.id) : null,
      url: toAbsoluteImageUrl(mfAdImageUrl),
    };
  }

  // 0b. media_file (singular - legacy when it was the single image object)
  // Skip if it's a video URL so getAdVideo can claim it
  const mfSingular = raw.media_file;
  const mfSingularUrl = pickUrl(mfSingular);
  if (mfSingularUrl && !isVideoUrl(mfSingularUrl)) {
    return {
      id: mfSingular?.id ? String(mfSingular.id) : null,
      url: toAbsoluteImageUrl(mfSingularUrl),
    };
  }

  // 1. media_files.ad_image (standard project pattern)
  const mf = raw.media_files?.ad_image;
  const mfUrl = pickUrl(mf);
  if (mfUrl) {
    return {
      id: mf?.id ? String(mf.id) : null,
      url: toAbsoluteImageUrl(mfUrl),
    };
  }

  // 1b. Fallback: only use ad_image from media_files, never ad_video
  // (ad_video is handled by getAdVideo)

  // 2. media[] array (Spatie default)
  const mediaArray: any[] | undefined = raw.media;
  const mediaItem = mediaArray?.find(
    (m: any) => m.collection_name === AD_COLLECTION,
  );
  const mediaUrl = mediaItem ? pickUrl(mediaItem) : null;
  if (mediaUrl) {
    return {
      id: mediaItem?.id ? String(mediaItem.id) : null,
      url: toAbsoluteImageUrl(mediaUrl),
    };
  }

  // 3. image direct
  const imgDirect = raw.image;
  const imgUrl = pickUrl(imgDirect);
  if (imgUrl) {
    return {
      id: imgDirect?.id ? String(imgDirect.id) : null,
      url: toAbsoluteImageUrl(imgUrl),
    };
  }

  // 4. ad_image top-level (some Laravel API resources)
  const adImg = raw.ad_image;
  const adImgUrl = pickUrl(adImg);
  if (adImgUrl) {
    return {
      id: adImg?.id ? String(adImg.id) : null,
      url: toAbsoluteImageUrl(adImgUrl),
    };
  }

  // 5. ad_image_url as direct string (getFirstMediaUrl pattern)
  const urlStr = raw.ad_image_url;
  if (typeof urlStr === "string" && urlStr.trim()) {
    return { id: null, url: toAbsoluteImageUrl(urlStr.trim()) };
  }

  return { id: null, url: "" };
}

/**
 * Extracts the ad_video media entry from an Advertisement record.
 * Mirrors getAdImage but for the ad_video collection.
 */
export function getAdVideo(ad: Advertisement): {
  id: string | null;
  url: string;
} {
  const raw = ad as any;

  const pickUrl = (obj: any): string | null =>
    obj?.url ?? obj?.original_url ?? obj?.full_url ?? null;

  // 0. media_file.ad_video (when media_file is { ad_image, ad_video })
  const mfAdVideo = raw.media_file?.ad_video;
  const mfAdVideoUrl = pickUrl(mfAdVideo);
  if (mfAdVideoUrl) {
    return {
      id: mfAdVideo?.id ? String(mfAdVideo.id) : null,
      url: toAbsoluteImageUrl(mfAdVideoUrl),
    };
  }

  // 1. media_files.ad_video
  const mf = raw.media_files?.ad_video;
  const mfUrl = pickUrl(mf);
  if (mfUrl) {
    return {
      id: mf?.id ? String(mf.id) : null,
      url: toAbsoluteImageUrl(mfUrl),
    };
  }

  // 2. media[] array
  const mediaArray: any[] | undefined = raw.media;
  const mediaItem = mediaArray?.find(
    (m: any) => m.collection_name === AD_VIDEO_COLLECTION,
  );
  const mediaUrl = mediaItem ? pickUrl(mediaItem) : null;
  if (mediaUrl) {
    return {
      id: mediaItem?.id ? String(mediaItem.id) : null,
      url: toAbsoluteImageUrl(mediaUrl),
    };
  }

  // 3. ad_video top-level
  const adVid = raw.ad_video;
  const adVidUrl = pickUrl(adVid);
  if (adVidUrl) {
    return {
      id: adVid?.id ? String(adVid.id) : null,
      url: toAbsoluteImageUrl(adVidUrl),
    };
  }

  // 4. media_file (singular) when it contains a video URL
  // Backend may return media_file as single object for video-only ads
  const mfSingular = raw.media_file;
  const mfSingularUrl = pickUrl(mfSingular);
  if (mfSingularUrl && isVideoUrl(mfSingularUrl)) {
    return {
      id: mfSingular?.id ? String(mfSingular.id) : null,
      url: toAbsoluteImageUrl(mfSingularUrl),
    };
  }

  return { id: null, url: "" };
}

async function removeMedia(mediaId: string | null | undefined) {
  if (!mediaId) return;
  const fd = new FormData();
  fd.append("media_ids[0]", mediaId);
  await request("/admin/media/remove", { method: "POST", body: fd });
}

export default function CreateAdvertisementForm({
  edit,
  data,
  onClose,
  onSuccess,
  setIsLoading,
}: CreateAdvertisementFormProps) {
  const initialImg = data ? getAdImage(data) : { id: null, url: "" };
  const initialVideo = data ? getAdVideo(data) : { id: null, url: "" };

  // Prefer video when we have it; fallback: if img URL looks like video, treat as video
  const initialMedia: FormValues["media"] =
    initialVideo.url
      ? { type: "video", id: initialVideo.id, url: initialVideo.url }
      : initialImg.url
        ? isVideoUrl(initialImg.url)
          ? { type: "video", id: initialImg.id, url: initialImg.url }
          : { type: "image", id: initialImg.id, url: initialImg.url }
        : { type: "image", id: null, url: "" };

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as Resolver<FormValues>,
    defaultValues: {
      active: data?.active ?? false,
      duration: data?.duration ? Number(data.duration) : 60,
      media: initialMedia,
    },
  });

  const control = form.control as Control<FormValues>;
  const initialMediaIdRef = useRef<string | null>(initialMedia.id);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const res = edit
        ? await request(`/admin/advertisements/${data?.id}`, {
            method: "PUT",
            body: payload,
          })
        : await request("/admin/advertisements", {
            method: "POST",
            body: payload,
          });

      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["advertisements"] });
        toast.success(edit ? t("actions.updated") : t("actions.added"));
        onSuccess?.();
        onClose();
      }
      return res;
    },
    onMutate: () => setIsLoading?.(true),
    onSettled: () => setIsLoading?.(false),
    onError: (e: any) => {
      if (e?.errors?.errors) toast.error(e.errors.errors);
      else toast.error(t("actions.error"));
    },
  });

  const onSubmit = (values: FormValues) => {
    const payload: Record<string, unknown> = {
      active: values.active,
      duration: values.duration,
    };

    const hasMedia = !!values.media?.url?.trim();
    const files: Array<{ collection_name: string; url: string }> = [];
    if (hasMedia) {
      const coll = values.media!.type === "video" ? AD_VIDEO_COLLECTION : AD_COLLECTION;
      files.push({ collection_name: coll, url: values.media!.url.trim() });
    }

    if (edit) {
      const changed =
        hasMedia &&
        (values.media!.url.trim() !== initialMedia.url || values.media!.type !== initialMedia.type);
      if (changed) {
        payload.files = files;
      }
    } else if (files.length > 0) {
      payload.files = files;
    }

    mutation.mutate(payload);
  };

  const handleMediaChange = useCallback(
    (newFile: { id?: string | null; url: string; type?: "image" | "video" }) => {
      const newId = newFile.id != null ? String(newFile.id) : null;
      const type = newFile.type ?? "image";

      if (newFile.url && newId) {
        const prevId = initialMediaIdRef.current;
        if (prevId && prevId !== newId) {
          removeMedia(prevId).catch(() =>
            toast.warning(
              type === "video"
                ? t("advertisements.removeOldVideoWarning")
                : t("advertisements.removeOldImageWarning"),
            ),
          );
          initialMediaIdRef.current = newId;
        }
      }

      form.setValue(
        "media",
        { type, id: newId, url: newFile.url },
        { shouldValidate: true, shouldDirty: true },
      );
    },
    [form],
  );

  const handleMediaDelete = useCallback(() => {
    initialMediaIdRef.current = null;
    form.setValue(
      "media",
      { type: "image", id: null, url: "" },
      { shouldValidate: true, shouldDirty: true },
    );
  }, [form]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
        {edit ? t("advertisements.edit") : t("advertisements.create")}
      </h1>

      <FormProvider {...form}>
        <Form onSubmit={form.handleSubmit(onSubmit as (data: FormValues) => void)} className="space-y-4">
          {/* Active toggle */}
          <FormField
            name="active"
            control={control}
            render={({ field }) => (
              <FormItem className="flex items-center gap-3">
                <FormControl>
                  <div className="flex items-center gap-3 py-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={!!field.value}
                        onChange={(e) =>
                          form.setValue("active", e.target.checked)
                        }
                      />
                      <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-brand-500 transition-all" />
                      <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transform peer-checked:translate-x-5 transition-all" />
                    </label>
                  </div>
                </FormControl>
                <FormLabel className="block text-gray-800 dark:text-white mt-2 text-base">
                  {t("advertisements.active")}
                </FormLabel>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Duration */}
          <FormField
            name="duration"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("advertisements.duration")}
                </FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    className="w-full px-3 py-2 rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
                    value={field.value ?? ""}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value === "" ? "" : Number(e.target.value),
                      )
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Single input for image or video */}
          <FormField
            name="media"
            control={control}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-gray-800 dark:text-white mb-1">
                  {t("advertisements.image")} / {t("advertisements.video")}
                </FormLabel>
                <FormControl>
                  <FileUpload
                    modelName={AD_MODEL_NAME}
                    collection={AD_COLLECTION}
                    collections={{ image: AD_COLLECTION, video: AD_VIDEO_COLLECTION }}
                    setValueWithType={handleMediaChange}
                    file={
                      field.value?.url
                        ? {
                            id: field.value.id,
                            url: field.value.url,
                            isVideo: field.value.type === "video",
                          }
                        : undefined
                    }
                    setValue={() => {}}
                    onDelete={handleMediaDelete}
                    enableCrop={false}
                  />
                </FormControl>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t("advertisements.imageOrVideoHint")}
                </p>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-3 mt-2">
            <Button
              type="submit"
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm"
              isLoading={mutation.isPending}
              disabled={mutation.isPending}
            >
              {t("actions.save")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm"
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
