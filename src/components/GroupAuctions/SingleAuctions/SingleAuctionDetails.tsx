import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { useParams, useSearchParams } from "react-router";
import Loading from "@/components/common/Loading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import VideoPreview from "@/components/common/VideoPreview";
import DocumentsCard from "@/components/AuctionOfferCommen/Documents/DocumentsCard";
import { useEffect, useState } from "react";
import { SingleAuction } from "../types";
import { Animal } from "@/components/Auctions/types";
import CreateSingleAuction from "./CreateSingleAuction";
import { useTranslation } from "react-i18next";
import AnimalCard from "../commmen/AnimalDetails/Single/AnimalCard";
import BackButton from "@/components/common/BackButton";
import { StatusBadge } from "@/components/ui/status-badge";
import EditSingleAuctionStatus from "./EditStatus";
import { SaudiRiyal } from "lucide-react";
const SingleAuctionDetails = () => {
  const { id } = useParams<{
    id?: string;
  }>();
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");
  console.log(type);
  const { data, isLoading } = useQuery({
    queryKey: ["auctions", id],
    queryFn: () => request<SingleAuction>(`/admin/single-auctions/${id}`),
  });
  const [animal, setAnimal] = useState<Animal>();
  useEffect(() => {
    const d = data?.data;
    if (!d) return;

    const single = d.horse ?? d.camel;

    setAnimal(single);
  }, [data]);
  console.log(type);
  const { t } = useTranslation();
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.single")}`}</title>

      {isLoading ? (
        <Loading />
      ) : (
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <div className="flex-1 w-full rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 lg:p-6 space-y-3">
            <div className="flex items-center justify-between mb-5 lg:mb-7">
              <div className="space-y-2 flex-1">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-5 lg:mb-7 gap-4">
                  <div className="space-y-2 flex-1">
                    <span className="text-gray-500 text-sm">
                      {t("auctionDetails.desc")}
                    </span>

                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90 wrap-break-words">
                      {data?.data?.description || t("actions.noData")}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    {data?.data?.can_edit_status && (
                      <EditSingleAuctionStatus
                        id={data.data.id}
                        status={data.data.status}
                        className="px-4 py-3 bg-azure/15 hover:bg-azure/25 text-azure-deep dark:bg-gray-600 hover:dark:bg-gray-700 dark:text-white rounded-xl font-semibold text-sm transition"
                      />
                    )}

                    <BackButton />
                  </div>
                </div>
              </div>
            </div>
            <Card className="gap-1">
              <CardHeader>
                <div className="flex justify-between">
                  <CardTitle className="text-xl">
                    {" "}
                    {t("auctionDetails.imagesVideos")}
                  </CardTitle>
                  {data?.data?.can_edit_details && (
                    <CreateSingleAuction
                      animalType={data.data.horse ? "horse" : "camel"}
                      groupId={id}
                      edit={true}
                      data={data.data}
                      editStep={type === "public" ? 4 : 3}
                    />
                  )}
                </div>
              </CardHeader>
              <CardContent className="w-full">
                {/* Main Image */}
                <div>
                  <img
                    src={
                      data?.data?.media_files?.main_image?.url ||
                      "/images/no%20image.jpg"
                    }
                    alt="Main"
                    className="w-full h-80 object-cover rounded-xl"
                    onError={(e) => {
                      e.currentTarget.src = "/images/no%20image.jpg";
                    }}
                  />
                </div>

                {/* Additional Images */}
                {(data?.data?.media_files.additional_images?.length ||
                  data?.data?.media_files.video) && (
                  <div className="grid grid-cols-4 gap-4 mt-4">
                    {/* Additional Images */}
                    {data.data.media_files.additional_images?.map(
                      (img, idx) => (
                        <img
                          key={idx}
                          src={img.url}
                          alt={`Additional ${idx}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                      ),
                    )}

                    {data.data.media_files.video && (
                      <VideoPreview
                        url={data.data.media_files.video.url}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xl">
                    {" "}
                    {t("auctionDetails.pageTitle")}
                  </CardTitle>
                  {data?.data?.can_edit_details && (
                    <CreateSingleAuction
                      animalType={data.data.horse ? "horse" : "camel"}
                      edit
                      data={data.data}
                      editStep={1}
                    />
                  )}
                </div>
              </CardHeader>
              <CardContent className="w-full grid lg:grid-cols-3 grid-cols-2 gap-4 items-start">
                <div className="gap-2 grid">
                  <span className="text-gray-800 font-semibold text-md border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.startingPrice")}
                  </span>
                  <p className="text-brand-500 dark:text-white flex gap-2 items-center">
                    {data?.data?.starting_price}
                    {data?.data?.starting_price && (
                      <SaudiRiyal className="size-4" />
                    )}
                  </p>
                </div>
                <div className="gap-2 grid">
                  <span className="text-gray-800 font-semibold text-md border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.enteryPrice")}
                  </span>
                  <p className="text-brand-500 dark:text-white flex gap-2 items-center">
                    {data?.data?.market_entry_price}
                    {data?.data?.market_entry_price && (
                      <SaudiRiyal className="size-4" />
                    )}
                  </p>
                </div>

                <div className="gap-2 grid">
                  <span className="text-gray-800 font-semibold text-md border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.address")}
                  </span>
                  <p className="text-gray-700">
                    {data?.data?.country} {data?.data?.state}
                  </p>
                </div>
              </CardContent>
            </Card>
            {animal && data?.data && (
              <AnimalCard
                animal={animal}
                type={data?.data?.horse ? "horse" : "camel"}
                data={data.data}
              />
            )}
          </div>
          <div className="w-full lg:w-2/7 flex flex-col gap-4   px-3 rounded-2xl">
            <div className="flex items-center justify-start">
              {data?.data?.status && (
                <StatusBadge
                  status={data?.data?.status}
                  label={t(`status.${data?.data?.status}`)}
                />
              )}
            </div>
            {data?.data?.owner && (
              <Card className="shadow-md">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl">
                      {t("owner.details")}
                    </CardTitle>
                    {data?.data.can_edit_details && type === "public" && (
                      <CreateSingleAuction
                        animalType={data.data.horse ? "horse" : "camel"}
                        edit
                        data={data.data}
                        editStep={3}
                      />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="w-full space-y-4 items-start">
                  <div className="gap-2 grid">
                    <span className="text-gray-800 font-semibold text-md border-b border-gray-200 pb-1 inline-block w-3/4">
                      {t("owner.name")}
                    </span>
                    <p className="text-gray-700">{data?.data?.owner.name}</p>
                  </div>

                  <div className="gap-2 grid">
                    <span className="text-gray-800 font-semibold text-md border-b border-gray-200 pb-1 inline-block w-3/4">
                      {t("owner.phone")}
                    </span>
                    <p className="text-gray-700 text-start w-fit">
                      <p dir="ltr">{data?.data?.owner.phone}</p>
                    </p>
                  </div>
                  <div className="gap-2 grid">
                    <span className="text-gray-800 font-semibold text-md border-b border-gray-200 pb-1 inline-block w-3/4">
                      {t("auctionDetails.address")}
                    </span>
                    <p className="text-gray-700">
                      {data?.data?.owner.country} {data?.data?.owner.state}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {data?.data && (
              <div className="shadow-md rounded-xl">
                <DocumentsCard
                  medical={
                    data?.data?.media_files.medical_exam_certificate ||
                    undefined
                  }
                  canEdit={data.data.can_edit_details}
                  owner={data?.data?.media_files.owner_document || undefined}
                  info={data?.data?.media_files.info_certificate || undefined}
                  id={data?.data?.id}
                  auction_type="single-auction"
                  singleData={data.data}
                  type={type || undefined}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
export default SingleAuctionDetails;
