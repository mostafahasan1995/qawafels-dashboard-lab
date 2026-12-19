import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import { t } from "i18next";
import { Megaphone, Trash2, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import CardsSkeleton from "@/components/common/CardsSkeleton";
import NoDataCard from "@/components/common/NoDataCard";
import DeleteButton from "@/components/common/DeleteButton";
import VideoPreview from "@/components/common/VideoPreview";
import CreateAdvertisement from "@/components/advertisements/CreateAdvertisement";
import {
  getAdImage,
  getAdVideo,
  isVideoUrl,
} from "@/components/advertisements/CreateAdvertisementForm";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Advertisement {
  id: string;
  active: boolean;
  duration: number;
  // The backend may return image/video in any of these shapes.
  media_files?: {
    ad_image?: { id: string | null; url: string; collection_name?: string };
    ad_video?: { id: string | null; url: string; collection_name?: string };
  };
  media_file?: {
    ad_image?: { id: string | null; url: string };
    ad_video?: { id: string | null; url: string };
  };
  media?: Array<{ id: string; url: string; collection_name: string }>;
  image?: { id: string | null; url: string };
}

// ─── Media-remove helper ──────────────────────────────────────────────────────

async function removeMedia(mediaId: string | null | undefined) {
  if (!mediaId) return;
  const fd = new FormData();
  fd.append("media_ids[0]", String(mediaId));
  return request("/admin/media/remove", { method: "POST", body: fd });
}

// ─── Individual Ad Card ───────────────────────────────────────────────────────

interface AdCardProps {
  ad: Advertisement;
  onDeleted: () => void;
}

function AdCard({ ad, onDeleted }: AdCardProps) {
  const queryClient = useQueryClient();
  const [isDeleting, setIsDeleting] = useState(false);

  const img = getAdImage(ad);
  const vid = getAdVideo(ad);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      // Step 1: Remove associated media (best-effort)
      for (const id of [img.id, vid.id].filter(Boolean)) {
        try {
          await removeMedia(id);
        } catch {
          // best-effort – continue to record deletion
        }
      }
      // Step 2: Delete the record
      const res = await request(`/admin/advertisements/${ad.id}`, {
        method: "DELETE",
      });
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({ queryKey: ["advertisements"] });
        onDeleted();
      }
    } catch {
      toast.error(t("actions.error"));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="p-0 overflow-hidden">
      {/* Preview */}
      <CardHeader
        className="relative w-full rounded-t-xl overflow-hidden p-0"
        style={{ paddingTop: "56.25%" /* 16:9 */ }}
      >
        {vid.url ? (
          <VideoPreview
            url={vid.url}
            className="absolute inset-0 w-full h-full [&_video]:object-cover"
          />
        ) : img.url && isVideoUrl(img.url) ? (
          <VideoPreview
            url={img.url}
            className="absolute inset-0 w-full h-full [&_video]:object-cover"
          />
        ) : img.url ? (
          <img
            src={img.url}
            alt={t("advertisements.image")}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-800 gap-2">
            <Megaphone className="size-10 text-gray-400" />
            <span className="text-xs text-gray-400">
              {t("advertisements.image")}
            </span>
          </div>
        )}

        {/* Active badge */}
        <div className="absolute top-2 right-2">
          {ad.active ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-success-100 text-success-700 px-2 py-0.5 text-xs font-semibold">
              <CheckCircle2 className="size-3" />
              {t("advertisements.active")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-600 px-2 py-0.5 text-xs font-semibold">
              <XCircle className="size-3" />
              {t("advertisements.inactive")}
            </span>
          )}
        </div>
      </CardHeader>

      {/* Duration */}
      <div className="px-4 py-2 flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
        <Clock className="size-4 shrink-0" />
        <span>
          {t("advertisements.duration")}: <strong>{ad.duration}</strong>s
        </span>
      </div>

      {/* Actions */}
      <CardFooter className="px-4 pb-4 pt-0 flex flex-wrap gap-2">
        {/* Edit */}
        <CreateAdvertisement edit data={ad} />

        {/* Delete */}
        <DeleteButton
          trigger={
            <Button
              variant="secondary"
              className="bg-red-50 text-red-700 text-base px-3 py-2"
              isLoading={isDeleting}
            >
              <Trash2 className="size-4 mr-1" />
              {t("actions.delete")}
            </Button>
          }
          onClick={handleDelete}
          className="w-auto space-y-3 p-3"
          title={t("actions.sure")}
          isLoading={isDeleting}
        />
      </CardFooter>
    </Card>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const Advertisements = () => {
  const queryClient = useQueryClient();

  const { data, isFetching } = useQuery({
    queryKey: ["advertisements"],
    queryFn: () =>
      request<any>("/admin/advertisements?per_page=50"),
    placeholderData: keepPreviousData,
  });

  // Handle multiple Laravel API response shapes:
  // - { data: { data: [...] } }  (paginated)
  // - { data: [...] }             (flat array)
  // - { data: { advertisements: [...] } }  (resource keyed)
  const rawData = data?.data;
  const ads: Advertisement[] = Array.isArray(rawData?.data)
    ? rawData.data
    : Array.isArray(rawData?.advertisements)
      ? rawData.advertisements
      : Array.isArray(rawData)
        ? rawData
        : [];

  return (
    <>
      <title>{`${t("titles.ataya")} – ${t("advertisements.title")}`}</title>

      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-md">
              <Megaphone className="size-6 text-white" />
            </div>
            <h2 className="text-2xl font-extrabold text-gray-800 dark:text-white">
              {t("advertisements.title")}
            </h2>
          </div>

          <CreateAdvertisement
            onSuccess={() =>
              queryClient.invalidateQueries({ queryKey: ["advertisements"] })
            }
          />
        </div>

        {/* Content */}
        {ads.length < 1 ? (
          isFetching ? (
            <CardsSkeleton
              repeat={6}
              className="grid lg:grid-cols-3 md:grid-cols-2 gap-4 mt-4"
            />
          ) : (
            <div className="w-full mt-3 p-10">
              <NoDataCard />
            </div>
          )
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ads.map((ad) => (
              <AdCard
                key={ad.id}
                ad={ad}
                onDeleted={() =>
                  queryClient.invalidateQueries({
                    queryKey: ["advertisements"],
                  })
                }
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Advertisements;
