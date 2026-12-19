import { useMutation } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { useRef, useState, useCallback } from "react";
import { Crop, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import VideoPreview from "@/components/common/VideoPreview";
import { useTranslation } from "react-i18next";
import Cropper from "react-easy-crop";
import { toast } from "react-toastify";

export type MediaType = "image" | "video";

interface FileInputProps {
  modelName:
    | "User"
    | "Bank"
    | "Partner"
    | "MedicalService"
    | "TransportService"
    | "Product"
    | "Auction"
    | "Offer"
    | "GroupAuction"
    | "SingleAuction"
    | "FinancialTransaction"
    | "GeneralSetting"
    | "Banner"
    | "PaymentPurpose"
    | "PaymentMethod"
    | "Advertisement";
  collection: string;
  setValue: (_file: { id?: string | null; url: string }) => void;
  file?: {
    id?: string | number | null;
    url: string;
    /** When true, show VideoPreview instead of img. Used when acceptImageOrVideo is true. */
    isVideo?: boolean;
  };
  onDelete?: () => void;
  className?: string;
  group?: boolean;
  isButton?: boolean;
  video?: boolean;
  onLoading?: (_pending: boolean) => void;
  enableCrop?: boolean;
  aspect?: number;
  /** When set, accepts both image and video; collection is chosen by file type. */
  collections?: { image: string; video: string };
  /** Called with type when acceptImageOrVideo (collections) is used. type optional when clearing. */
  setValueWithType?: (_file: { id?: string | null; url: string; type?: MediaType }) => void;
  /** When true, appends `media[collection][]` so Laravel validates `media.images` as an array. Default: true when `collection === "images"`. */
  mediaFieldAsArray?: boolean;
}

/**
 * HOTFIX: when a record has no image, the backend returns a placeholder such as
 * `/storage/images/default/default.webp` with `id: null`, and those files are
 * missing on the staging server (403). Treat them as "no file" so the box offers
 * an upload instead of a broken image. Remove once the backend fixes placeholders.
 */
function isBackendPlaceholder(file?: FileInputProps["file"]): boolean {
  return (
    !!file?.url && !file.id && file.url.includes("/storage/images/default/")
  );
}

export default function FileUpload({
  setValue,
  file: fileProp,
  modelName,
  collection,
  className,
  onDelete,
  group = false,
  video = false,
  onLoading,
  enableCrop = true,
  aspect,
  collections,
  setValueWithType,
  mediaFieldAsArray,
}: FileInputProps) {
  const file = isBackendPlaceholder(fileProp) ? undefined : fileProp;
  const acceptImageOrVideo = Boolean(collections);
  const effectiveCollection = (f: File) =>
    acceptImageOrVideo
      ? f.type.startsWith("image/")
        ? collections!.image
        : collections!.video
      : collection;
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation();

  // Crop state
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  /** Ref syncs on every crop change; state alone can be stale/null before first onCropComplete. */
  const croppedAreaPixelsRef = useRef<any>(null);
  /** Stores a blob URL of the original selected file so crop can work without CORS fetch. */
  const localBlobUrlRef = useRef<string | null>(null);
  const [isCropLoading, setIsCropLoading] = useState(false);

  const onCropAreaChange = useCallback((_: any, pixels: any) => {
    if (pixels && typeof pixels.width === "number") {
      croppedAreaPixelsRef.current = pixels;
    }
  }, []);

  const onCropComplete = useCallback((_: any, pixels: any) => {
    if (pixels && typeof pixels.width === "number") {
      croppedAreaPixelsRef.current = pixels;
      setCroppedAreaPixels(pixels);
    }
  }, []);

  function toAbsoluteMediaUrl(src: string): string {
    if (
      !src ||
      src.startsWith("http://") ||
      src.startsWith("https://") ||
      src.startsWith("blob:") ||
      src.startsWith("data:")
    ) {
      return src;
    }
    if (src.startsWith("//")) {
      return `${window.location.protocol}${src}`;
    }
    return new URL(src, window.location.origin).href;
  }

  /**
   * Cross-origin images must be loaded as a blob (CORS + optional Bearer) before
   * drawing to canvas; otherwise the canvas is tainted and toBlob throws SecurityError.
   */
  async function fetchImageAsBlobObjectUrl(imageUrl: string): Promise<string> {
    const token = localStorage.getItem("access_token");
    const apiBase =
      import.meta.env.VITE_API_BASE_URL || "https://api-staging.qawafels.com/api";
    let apiOrigin = "";
    try {
      apiOrigin = new URL(apiBase).origin;
    } catch {
      /* ignore */
    }

    const tryOnce = async (
      url: string,
      credentials: RequestCredentials,
      withAuth: boolean,
    ): Promise<string> => {
      const headers: Record<string, string> = {
        Accept: "image/*,*/*;q=0.8",
      };
      if (withAuth && token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch(url, {
        mode: "cors",
        credentials,
        headers,
      });
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      if (!blob.size) throw new Error("empty");
      const mime = blob.type || "";
      if (mime.includes("json") || mime.includes("text/html")) {
        throw new Error("wrong type");
      }
      return URL.createObjectURL(blob);
    };

    const urlsToTry: string[] = [imageUrl];
    try {
      const parsed = new URL(imageUrl);
      if (apiOrigin && parsed.origin !== window.location.origin) {
        const pathQuery = parsed.pathname + parsed.search;
        if (pathQuery && pathQuery !== "/") {
          const alt = `${apiOrigin}${pathQuery}`;
          if (alt !== imageUrl) urlsToTry.push(alt);
        }
      }
    } catch {
      /* invalid absolute url */
    }

    const modes: Array<{
      creds: RequestCredentials;
      auth: boolean;
    }> = [
      { creds: "include", auth: true },
      { creds: "include", auth: false },
      { creds: "omit", auth: true },
      { creds: "omit", auth: false },
    ];

    for (const u of urlsToTry) {
      for (const { creds, auth } of modes) {
        try {
          return await tryOnce(u, creds, auth);
        } catch {
          /* next */
        }
      }
    }

    throw new Error("FETCH_IMAGE_FAILED");
  }

  async function getCroppedImg(
    imageSrc: string,
    crop: { x: number; y: number; width: number; height: number },
  ): Promise<File> {
    const abs = toAbsoluteMediaUrl(imageSrc);
    const corsHint = t(
      "images.crop_cors_export_hint",
      "Cropping needs the image to be readable by the browser (CORS). Cancel to keep your original photo, or ask the backend to allow this admin origin and send Authorization when serving files.",
    );
    let blobUrl: string | null = null;
    let drawSrc: string;

    // Always fetch http(s) into a blob before drawing. Same-origin-looking URLs
    // (e.g. dev proxy) can still resolve to a cross-origin image and taint the canvas.
    if (abs.startsWith("blob:") || abs.startsWith("data:")) {
      drawSrc = abs;
    } else {
      try {
        blobUrl = await fetchImageAsBlobObjectUrl(abs);
        drawSrc = blobUrl;
      } catch {
        throw new Error(corsHint);
      }
    }

    const image = new Image();
    image.src = drawSrc;

    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(
        () => reject(new Error("Image load timed out")),
        45000,
      );
      image.onload = () => {
        clearTimeout(timeout);
        resolve();
      };
      image.onerror = () => {
        clearTimeout(timeout);
        if (blobUrl) URL.revokeObjectURL(blobUrl);
        reject(
          new Error(
            "Could not load the image for cropping. Check the URL or your network.",
          ),
        );
      };
    });

    const canvas = document.createElement("canvas");
    const w = Math.max(1, Math.round(crop.width));
    const h = Math.max(1, Math.round(crop.height));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      throw new Error("Canvas is not available");
    }

    try {
      ctx.drawImage(
        image,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        w,
        h,
      );
      ctx.getImageData(0, 0, 1, 1);
    } catch (e) {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      const isSecurity =
        e instanceof DOMException && e.name === "SecurityError";
      if (isSecurity || (e instanceof Error && e.message.includes("Tainted"))) {
        throw new Error(corsHint);
      }
      throw e instanceof Error
        ? e
        : new Error("Could not draw image for cropping.");
    }

    try {
      const file = await new Promise<File>((resolve, reject) => {
        try {
          canvas.toBlob(
            (b) => {
              if (blobUrl) URL.revokeObjectURL(blobUrl);
              if (!b) {
                reject(new Error(corsHint));
                return;
              }
              resolve(new File([b], "cropped.png", { type: "image/png" }));
            },
            "image/png",
            0.92,
          );
        } catch (syncErr) {
          if (blobUrl) URL.revokeObjectURL(blobUrl);
          reject(syncErr);
        }
      });
      return file;
    } catch (e) {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      const isSecurity =
        e instanceof DOMException && e.name === "SecurityError";
      if (isSecurity || (e instanceof Error && e.message.includes("Tainted"))) {
        throw new Error(corsHint);
      }
      throw e;
    }
  }

  const revokeCropSrcIfBlob = useCallback((src: string | null) => {
    if (src?.startsWith("blob:")) {
      URL.revokeObjectURL(src);
    }
  }, []);

  const exitCropper = useCallback(() => {
    croppedAreaPixelsRef.current = null;
    setCroppedAreaPixels(null);
    setCropSrc((prev) => {
      revokeCropSrcIfBlob(prev);
      return null;
    });
    setIsCropping(false);
  }, [revokeCropSrcIfBlob]);

  const openCropEditor = useCallback(async () => {
    if (!file?.url || video || file.isVideo) return;
    const url = file.url;

    setIsCropLoading(true);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
    croppedAreaPixelsRef.current = null;
    setCroppedAreaPixels(null);

    let safeSrc: string;
    if (localBlobUrlRef.current) {
      safeSrc = localBlobUrlRef.current;
    } else if (url.startsWith("blob:") || url.startsWith("data:")) {
      safeSrc = url;
    } else {
      try {
        const abs = toAbsoluteMediaUrl(url);
        const blobUrl = await fetchImageAsBlobObjectUrl(abs);
        safeSrc = blobUrl;
      } catch {
        setIsCropLoading(false);
        toast.error(
          t(
            "images.crop_cors_export_hint",
            "Cropping needs the image to be readable by the browser (CORS). Cancel to keep your original photo, or ask the backend to allow this admin origin and send Authorization when serving files.",
          ),
        );
        return;
      }
    }

    setCropSrc(safeSrc);
    setIsCropping(true);
    setIsCropLoading(false);
  }, [file?.url, file?.isVideo, video, t]);

  /* ===================== UPLOAD ===================== */
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const coll = effectiveCollection(file);
      console.log("[FileUpload] Starting upload:", file.name, modelName, coll);
      const formData = new FormData();
      formData.append("model_name", modelName);

      const useMediaArrayBracket =
        mediaFieldAsArray !== undefined
          ? mediaFieldAsArray
          : coll === "images";

      if (group) {
        formData.append(`media${coll}`, file);
      } else if (useMediaArrayBracket) {
        formData.append(`media[${coll}][]`, file);
      } else {
        formData.append(`media[${coll}]`, file);
      }

      const res = await request("/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      console.log("[FileUpload] Upload response:", res);
      if (res.success) {
        const uploaded = res.data?.[0];
        console.log("[FileUpload] Setting file URL & ID:", uploaded);
        const payload = {
          id: uploaded?.id ?? null,
          url: uploaded?.url,
        };
        if (acceptImageOrVideo && setValueWithType) {
          const type: MediaType = file.type.startsWith("image/") ? "image" : "video";
          setValueWithType({ ...payload, type });
        } else {
          setValue(payload);
        }
      } else {
        console.error("[FileUpload] Upload failed:", res);
      }

      return res;
    },
    onMutate: () => onLoading?.(true),
    onSettled: () => onLoading?.(false),
    onError: (e: any) => {
      onLoading?.(false);
      console.error("[FileUpload] Upload error:", e);
      if (e.errors.errors) toast.error(e.errors.errors);
      console.log(e);
    },
  });

  const handleCropSave = useCallback(async () => {
    const pixels = croppedAreaPixelsRef.current ?? croppedAreaPixels;
    if (!cropSrc || !pixels) {
      toast.warning(
        t(
          "images.crop_not_ready",
          "Wait for the image to load, or move the crop slightly, then try again.",
        ),
      );
      return;
    }
    const srcForCrop = cropSrc;
    const previousId = file?.id?.toString();

    try {
      const croppedFile = await getCroppedImg(srcForCrop, pixels);
      const res = await uploadMutation.mutateAsync(croppedFile);
      const ok =
        res &&
        typeof res === "object" &&
        "success" in res &&
        Boolean((res as { success?: boolean }).success);
      if (!ok) {
        toast.error(
          t(
            "images.crop_upload_failed",
            "Upload failed. Please try again.",
          ),
        );
        return;
      }

      if (previousId) {
        try {
          const formData = new FormData();
          formData.append("media_ids[0]", previousId);
          await request("/admin/media/remove", {
            method: "POST",
            body: formData,
          });
        } catch {
          /* replacing media succeeded; old file cleanup is best-effort */
        }
      }

      revokeCropSrcIfBlob(srcForCrop);
      setCropSrc(null);
      setIsCropping(false);
      croppedAreaPixelsRef.current = null;
      setCroppedAreaPixels(null);
      toast.success(
        t("images.crop_saved", "Cropped image saved"),
      );
    } catch (e) {
      console.error("[FileUpload] Crop save failed:", e);
      const msg =
        e instanceof Error && e.message
          ? e.message
          : t(
              "images.crop_save_failed",
              "Could not save the crop. Check your connection or try another image.",
            );
      toast.error(msg);
    }
  }, [
    cropSrc,
    croppedAreaPixels,
    file?.id,
    revokeCropSrcIfBlob,
    t,
    uploadMutation,
  ]);

  /* ===================== DELETE ===================== */
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const formData = new FormData();
      formData.append("media_ids[0]", id);

      const res = await request("/admin/media/remove", {
        method: "POST",
        body: formData,
      });

      if (res.success) {
        if (acceptImageOrVideo && setValueWithType) {
          setValueWithType({ id: null, url: "" });
        } else {
          setValue({ id: null, url: "" });
        }
        onDelete?.();
      }

      return res;
    },
    onMutate: () => onLoading?.(true), // notify parent
    onSettled: () => onLoading?.(false), // finished
    onError: () => {
      if (acceptImageOrVideo && setValueWithType) {
        setValueWithType({ id: null, url: "" });
      } else {
        setValue({ id: null, url: "" });
      }
      onLoading?.(false);
    },
  });

  const handleDelete = (id?: string) => {
    if (localBlobUrlRef.current) {
      URL.revokeObjectURL(localBlobUrlRef.current);
      localBlobUrlRef.current = null;
    }
    if (id) {
      deleteMutation.mutate(id);
      return;
    }

    if (acceptImageOrVideo && setValueWithType) {
      setValueWithType({ id: null, url: "" });
    } else {
      setValue({ id: null, url: "" });
    }
    onDelete?.();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    const selectedFile = event.target.files[0];

    const isImage = selectedFile.type.startsWith("image/");
    const isVideo = selectedFile.type.startsWith("video/");

    if (isImage || isVideo) {
      if (isImage) {
        if (localBlobUrlRef.current) URL.revokeObjectURL(localBlobUrlRef.current);
        localBlobUrlRef.current = URL.createObjectURL(selectedFile);
      }
      uploadMutation.mutate(selectedFile);
    } else {
      toast.error(t("advertisements.invalidFileType", "Please select an image or video file."));
    }

    event.target.value = "";
  };
  const hasFile = Boolean(file?.url);

  /* ===================== UI ===================== */
  return (
    <div
      role="button"
      onClick={() => {
        if (!hasFile) inputRef.current?.click();
      }}
      className={cn(
        "relative group h-[181px] w-full rounded-[10px] border border-dashed border-[#D1D1D6] bg-background dark:bg-gray-900 dark:text-white",
        "flex flex-col justify-center items-center gap-2 overflow-hidden",
        className,
      )}
    >
      {/* Hidden input */}
      <Input
        ref={inputRef}
        hidden
        type="file"
        accept={acceptImageOrVideo ? "image/*,video/*" : undefined}
        onChange={handleFileChange}
        disabled={isCropping || hasFile}
      />

      {/* Placeholder */}
      {!file?.url && !uploadMutation.isPending && !isCropping && (
        <span className="text-sm text-muted-foreground">
          {acceptImageOrVideo
            ? t("advertisements.imageOrVideoPlaceholder", "Click to add an image or video")
            : t("fileUploader.addImageFile")}
        </span>
      )}

      {/* Loader */}
      {uploadMutation.isPending && <Loader2 className="w-5 h-5 animate-spin" />}

      {/* Preview / Crop */}
      {(file?.url || isCropping) && (
        <div className="w-full h-full flex justify-center items-center relative">
          {/* Delete button */}
          {file?.url && !isCropping && (
            <>
              <Button
                variant="destructive"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(file.id?.toString() || undefined);
                }}
                className={cn(
                  "absolute top-2 left-2 z-20 w-7 h-7 rounded-full",
                  "bg-white text-destructive shadow-md border border-red-50",
                  "hover:bg-destructive hover:text-white",
                )}
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <X className="w-4 h-4" />
                )}
              </Button>
              {enableCrop && !video && !file?.isVideo && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    void openCropEditor();
                  }}
                  disabled={uploadMutation.isPending || isCropLoading}
                  className="absolute top-2 right-2 z-20 h-8 gap-1 bg-white/95 shadow-md border border-border"
                >
                  {isCropLoading ? (
                    <Loader2 className="size-3.5 shrink-0 animate-spin" />
                  ) : (
                    <Crop className="size-3.5 shrink-0" />
                  )}
                  {t("images.crop")}
                </Button>
              )}
            </>
          )}

          {/* Video */}
          {(video || file?.isVideo) && file?.url && (
            <VideoPreview url={file.url} className="w-full h-full" />
          )}

          {/* Image Cropper */}
          {isCropping && cropSrc && (
            <div className="relative isolate z-0 h-full min-h-[160px] w-full">
              <Cropper
                image={cropSrc}
                crop={crop}
                zoom={zoom}
                aspect={aspect ?? 1}
                rotation={0}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropAreaChange={onCropAreaChange}
                onCropComplete={onCropComplete}
              />

              {/* Zoom slider — above crop layer */}
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(+e.target.value)}
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute bottom-2 left-2 z-[60] w-[calc(100%-1rem)] h-1 rounded-lg accent-brand-500"
                dir="ltr"
              />

              {/* Confirm / Cancel — must sit above react-easy-crop overlay */}
              <div
                className="absolute top-2 right-2 z-[60] flex gap-2 pointer-events-auto"
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    exitCropper();
                  }}
                >
                  {t("actions.cancel")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    void handleCropSave();
                  }}
                  isLoading={uploadMutation.isPending}
                  className="bg-brand-500 text-white hover:bg-brand-600"
                >
                  {t("actions.save")}
                </Button>
              </div>
            </div>
          )}

          {/* Preview image when not cropping */}
          {!isCropping && file?.url && !video && !file?.isVideo && (
            <img
              src={file.url}
              alt="Uploaded file"
              className="max-w-full max-h-full object-contain"
            />
          )}
        </div>
      )}
    </div>
  );
}
