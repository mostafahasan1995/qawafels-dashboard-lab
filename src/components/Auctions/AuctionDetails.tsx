import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import Loading from "../common/Loading";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Animal, IAuctionDetails } from "./types";
import DocumentsCard from "../AuctionOfferCommen/Documents/DocumentsCard";
import EditAuctionDetails from "./EditAuction/EditAuctionDetails";
import { useEffect, useState } from "react";
import EditImages from "../AuctionOfferCommen/EditImages";
import EditAuctionState from "./EditAuction/EditAuctionStatus";
import VideoPreview from "../common/VideoPreview";
import { useTranslation } from "react-i18next";
import { AnimalGroup } from "../GroupAuctions/types";
import AnimalGroupCard from "../AuctionOfferCommen/Animals/AnimalDetails/Group/AnimalGroupCard";
import AnimalCard from "../AuctionOfferCommen/Animals/AnimalDetails/Single/AnimalCard";
import ServicesCard from "../AuctionOfferCommen/Animals/AnimalDetails/Group/ServicesCard";
import BackButton from "../common/BackButton";
import { StatusBadge } from "../ui/status-badge";
import { SaudiRiyal } from "lucide-react";
import OfferLocationMap, {
  getOfferCoordinates,
} from "../offers/OfferLocationMap";

const AuctionDetailsPage = () => {
  const { id } = useParams<{ id?: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ["auctions", id],
    queryFn: () => request<IAuctionDetails>(`/admin/auctions/${id}`),
  });
  const [animals, setAnimals] = useState<AnimalGroup>();
  const [animal, setAnimal] = useState<Animal>();
  useEffect(() => {
    const d = data?.data;
    if (!d) return;

    const group = d.horse_group ?? d.camel_group;
    const single = d.horse ?? d.camel;

    if (group) {
      setAnimals(group);
      setAnimal(undefined);
    } else if (single) {
      setAnimal(single);
      setAnimals(undefined);
    }
  }, [data]);
  const { t } = useTranslation();
  const auctionCoords = data?.data
    ? getOfferCoordinates(data.data)
    : null;

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.auctionDetails")}`}</title>
      {isLoading ? (
        <Loading />
      ) : (
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <div className="flex-1 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-muted-foreground lg:p-6 space-y-3">
            <div className="flex items-center justify-between mb-5 lg:mb-7">
              <h3 className=" text-lg font-semibold text-gray-800  ">
                {data?.data?.title}
              </h3>

              <div className="flex items-center gap-2">
                {data?.data?.can_edit_status && (
                  <EditAuctionState
                    id={data?.data?.id}
                    status={data.data.status}
                  />
                )}
                <BackButton />
              </div>
            </div>

            {data?.data?.media_files.main_image && (
              <Card className="gap-1 transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900 text-white">
                <CardHeader>
                  <div className="flex justify-between">
                    <CardTitle className="text-xl text-gray-800">
                      {t("auctionDetails.imagesVideos")}
                    </CardTitle>
                    {data.data.can_edit_details && (
                      <EditImages
                        id={data.data.id}
                        mainImage={data.data.media_files.main_image}
                        additionalImages={
                          data.data.media_files.additional_images
                        }
                        video={data.data.media_files.video || undefined}
                        type="auctions"
                      />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="w-full">
                  {/* Main Image */}
                  <div>
                    <img
                      src={data.data.media_files.main_image.url}
                      alt="Main"
                      className="w-full h-80 object-cover rounded-xl"
                    />
                  </div>

                  {/* Additional Images */}
                  {(data.data.media_files.additional_images?.length ||
                    data.data.media_files.video) && (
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
            )}
            <Card className="transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900 text-white">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xl text-gray-800">
                    {t("auctionDetails.pageTitle")}
                  </CardTitle>
                  {data?.data?.can_edit_details && (
                    <EditAuctionDetails auction={data?.data} />
                  )}
                </div>
              </CardHeader>
              <CardContent className="w-full grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4 items-start">
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.title")}
                  </span>

                  <p className="text-gray-700 dark:text-white ">
                    {data?.data?.title}
                  </p>
                </div>
                <div className="gap-2 grid md:col-span-2">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.desc")}
                  </span>
                  <p className="text-gray-700 dark:text-white">
                    {data?.data?.description}
                  </p>
                </div>
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.animalType")}
                  </span>
                  <p className="text-gray-700 dark:text-white">
                    {data?.data?.animal_type == "camel"
                      ? t("animal.camel")
                      : t("animal.horse")}
                  </p>
                </div>
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.auctionType")}
                  </span>
                  <p className="text-gray-700 dark:text-white">
                    {" "}
                    {t(`auctionDetails.${data?.data?.auction_type}`)}
                  </p>
                </div>
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.startingPrice")}
                  </span>
                  <p className="text-brand-500 dark:text-white flex gap-2 items-center">
                    {data?.data?.starting_price}

                    <SaudiRiyal className="size-4" />
                  </p>
                </div>
                {data?.data?.auction_type === "live" && (
                  <div className="gap-2 grid">
                    <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                      {t("auctionDetails.enteryPrice")}
                    </span>
                    <p className="text-brand-500 dark:text-white flex gap-2 items-center">
                      {data?.data?.market_entry_price}

                      <SaudiRiyal className="size-4" />
                    </p>
                  </div>
                )}
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.startDate")}
                  </span>
                  <p className="text-gray-700 dark:text-white">
                    {String(data?.data?.auction_start_time)}
                  </p>
                </div>
                {data?.data?.auction_type === "electronic" && (
                  <div className="gap-2 grid">
                    <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                      {t("auctionDetails.endDate")}
                    </span>
                    <p className="text-gray-700 dark:text-white">
                      {String(data?.data?.auction_end_time)}
                    </p>
                  </div>
                )}
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.auctionStatus")}
                  </span>
                  <p className="text-gray-700 dark:text-white">
                    {t(`status.${data?.data?.auction_state}`)}
                  </p>
                </div>
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.status")}
                  </span>
                  <p className="text-gray-700 dark:text-white">
                    {" "}
                    {t(`status.${data?.data?.status}`)}
                  </p>
                </div>
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.address")}
                  </span>
                  <p className="text-gray-700 dark:text-white">
                    {data?.data?.country} {data?.data?.state}
                  </p>
                </div>
                {data?.data?.last_bid?.user.name &&
                  data.data.status === "sold" && (
                    <div className="gap-2 grid">
                      <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                        {t("singleAuction.winner")}
                      </span>
                      <p className="text-gray-700 dark:text-white">
                        {data?.data?.last_bid.user.name}
                      </p>
                    </div>
                  )}
                {data?.data?.last_bid?.amount && (
                  <div className="gap-2 grid">
                    <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                      {t("singleAuction.winner")}
                    </span>
                    <p className="text-brand-500 dark:text-white flex gap-2 items-center">
                      {data?.data?.last_bid.amount}

                      <SaudiRiyal className="size-4" />
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
            {data?.data && (
              <Card className="transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900 text-white">
                <CardHeader>
                  <CardTitle className="text-xl text-gray-800">
                    {t("offers.locationMap")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="w-full">
                  {auctionCoords ? (
                    <OfferLocationMap
                      lat={auctionCoords.lat}
                      lng={auctionCoords.lng}
                    />
                  ) : (
                    <p className="text-sm text-gray-700 dark:text-white">
                      {t("offers.mapNoCoordinates")}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
            {animals && (
              <AnimalGroupCard
                type="auctions"
                animals={animals}
                canEdit={data?.data?.can_edit_details}
                data={data?.data}
              />
            )}
            {animal && data?.data && (
              <AnimalCard
                animal={animal}
                animal_type={data?.data?.horse ? "horse" : "camel"}
                data={data.data}
                type="auctions"
                canEdit={data.data.can_edit_details}
              />
            )}
          </div>
          <div className="w-full lg:w-2/7 flex flex-col gap-4 bg-white py-10 px-3 rounded-2xl border border-gray-200 dark:bg-muted-foreground">
            <div className="flex items-center justify-start">
              {data?.data?.status && (
                <StatusBadge
                  status={data?.data?.status}
                  label={t(`status.${data?.data?.status}`)}
                />
              )}
            </div>
            {animals?.additional_service && (
              <ServicesCard animals={animals} service="additional" />
            )}
            {animals?.custom_service && (
              <ServicesCard animals={animals} service="custom" />
            )}
            {data?.data?.created_by && (
              <Card className="transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900 text-black">
                <CardHeader>
                  <CardTitle className="text-xl">
                    {t("owner.details")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="w-full space-y-4 items-start">
                  <div className="gap-2 grid">
                    <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-3/4">
                      {t("owner.name")}
                    </span>
                    <p className="text-gray-700 dark:text-white">
                      {data?.data?.created_by.name}
                    </p>
                  </div>
                  <div className="gap-2 grid">
                    <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-3/4">
                      {t("owner.phone")}
                    </span>
                    <p className="text-gray-700 text-start w-fit">
                      <p dir="ltr">{data?.data?.created_by.phone}</p>
                    </p>
                  </div>
                  <div className="gap-2 grid">
                    <span className="text-gray-800 font-semibold text-md border-b border-gray-200 pb-1 inline-block w-3/4">
                      {t("auctionDetails.address")}
                    </span>
                    <p className="text-gray-700">
                      {data?.data?.created_by.country}{" "}
                      {data?.data?.created_by.state}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
            {data?.data && (
              <DocumentsCard
                medical={
                  data?.data?.media_files.medical_exam_certificate || undefined
                }
                canEdit={data.data.can_edit_details}
                owner={data?.data?.media_files.owner_document || undefined}
                info={data?.data?.media_files.info_certificate || undefined}
                id={data?.data?.id}
                auction_type="auctions"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};
export default AuctionDetailsPage;
