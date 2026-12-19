import { useState } from "react";
import { Button } from "../ui/button";
import { Card, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { request } from "../../CubeFetcher";
import { toast } from "react-toastify";
import CreateBanner from "./CreateBanner";
import BannerCountdown from "./BannerCountdown";
import DeleteButton from "../common/DeleteButton";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { IFile } from "../Auctions/types";
import {
  bannersListQueryKey,
  isCountdownActive,
  type BannerCategory,
} from "@/lib/banners";

export interface Banner {
  id: string;
  /** May be string or number from API; used for default ordering */
  sorting?: string | number;
  ar_title: string;
  en_title: string;
  ar_body: string;
  en_body: string;
  status?: boolean;
  color: string;
  ar_button_name?: string;
  en_button_name?: string;
  button_link?: string;
  /** Countdown timer target, e.g. "2026-08-07 23:10:00"; null when the timer is off */
  countdown_end_at?: string | null;
  media_files: {
    mobile: IFile;
    web: IFile;
  };
}
interface BannerProps {
  className: string;
  banner: Banner;
  /** Route section; API may omit category on each row */
  bannerCategory: BannerCategory;
  onSuccess?: () => void;
}
const BannerCard = ({
  className = "",
  banner,
  bannerCategory,
  onSuccess,
}: BannerProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(true);
      const res = await request(`/admin/banners/${id}`, {
        method: "DELETE",
      });
      setIsDeleting(false);
      if (res.success) {
        toast.success(t("actions.deleted"));
        queryClient.invalidateQueries({
          queryKey: bannersListQueryKey(bannerCategory),
        });
      }
    } catch {
      setIsDeleting(false);
    }
  };

  const lan = localStorage.getItem("language");

  const hasColor = banner.color && banner.color.trim() !== "";
  const bgColor = hasColor
    ? banner.color.startsWith("#")
      ? banner.color
      : `#${banner.color}`
    : undefined;

  const webImage = banner.media_files?.web?.url;

  return (
    <Card className={`p-0 ${className}`}>
      <CardHeader
        className="relative w-full rounded-xl mb-3 overflow-hidden"
        style={{
          paddingTop: "40%",
          backgroundColor: hasColor ? bgColor : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundImage:
            !hasColor && webImage ? `url(${webImage})` : undefined,
        }}
      >
        <div className="absolute inset-0 flex items-center justify-start p-2 bg-black/30">
          <CardTitle
            className="text-white"
            dangerouslySetInnerHTML={{
              __html: lan === "ar" ? banner.ar_title : banner.en_title,
            }}
          ></CardTitle>
        </div>
        {isCountdownActive(banner.countdown_end_at) && (
          <BannerCountdown
            endAt={banner.countdown_end_at}
            className="absolute bottom-3 end-3"
          />
        )}
      </CardHeader>

      <CardFooter className="p-0 mt-3">
        <div className="flex space-x-2 w-full justify-start">
          <CreateBanner
            section={bannerCategory}
            onSuccess={onSuccess}
            edit
            data={banner}
          />
          <DeleteButton
            trigger={
              <Button
                variant={"secondary"}
                className="bg-red-50 text-red-700 text-base px-3 py-2"
              >
                {t("actions.delete")}
              </Button>
            }
            onClick={() => handleDelete(banner.id)}
            className="w-auto space-y-3 p-3"
            title={t("actions.sure")}
            isLoading={isDeleting}
          />
        </div>
      </CardFooter>
    </Card>
  );
};

export default BannerCard;
