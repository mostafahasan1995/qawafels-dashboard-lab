import { useQuery } from "@tanstack/react-query";
import { Animal, OfferDetails } from "./types";
import { request } from "@/CubeFetcher";
import Loading from "../common/Loading";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import DocumentsCard from "../AuctionOfferCommen/Documents/DocumentsCard";
import EditOfferStatus from "./EditOffer/EditOfferStatus";
import { useEffect, useState } from "react";
import EditOfferDetails from "./EditOffer/EditOfferDetails";
import EditImages from "../AuctionOfferCommen/EditImages";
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
} from "./OfferLocationMap";

const OfferDetailsPage = () => {
  const { id } = useParams<{ id?: string }>();
  const { data, isLoading } = useQuery({
    queryKey: ["offers", id],
    queryFn: () => request<OfferDetails>(`/admin/offers/${id}`),
  });
  const [animals, setAnimals] = useState<AnimalGroup>();
  const [animal, setAnimal] = useState<Animal>();
  const [canEdit, setCanEdit] = useState<boolean>();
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
    if (data?.data?.status === "inactive" || data?.data?.status === "sold")
      setCanEdit(false);
    else setCanEdit(true);
  }, [data]);
  const { t } = useTranslation();
  const offerCoords = data?.data
    ? getOfferCoordinates(data.data)
    : null;

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.offerDetails")}`}</title>
      {isLoading ? (
        <Loading />
      ) : (
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <div className="flex-1 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-muted-foreground lg:p-6 space-y-3">
            <div className="flex items-center justify-between mb-5 ">
              <h3 className=" text-lg font-semibold text-gray-800  ">
                {data?.data?.title}
              </h3>

              <div className="flex items-center gap-2">
                {data?.data?.status !== "sold" &&
                  data?.data?.status !== "inactive" &&
                  data?.data?.status && (
                    <EditOfferStatus
                      id={String(data?.data?.id)}
                      status={data?.data?.status}
                    />
                  )}
                <BackButton />
              </div>
            </div>

            {data?.data?.media_files.main_image && (
              <Card className="gap-1 transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900">
                <CardHeader>
                  <div className="flex justify-between">
                    <CardTitle className="text-xl">
                      {data.data.animal_type === "horse"
                        ? t("images.horse")
                        : t("images.camel")}
                    </CardTitle>
                    {canEdit && (
                      <EditImages
                        id={data.data.id}
                        mainImage={data.data.media_files.main_image}
                        additionalImages={
                          data.data.media_files.additional_images
                        }
                        video={data.data.media_files.video || undefined}
                        type="offers"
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
            <Card className="transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900">
              <CardHeader>
                <div className="flex justify-between">
                  <CardTitle className="text-xl">
                    {t("offers.details")}
                  </CardTitle>
                  {canEdit && <EditOfferDetails offer={data?.data} />}
                </div>
              </CardHeader>
              <CardContent className="w-full  grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4 items-start">
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.title")}
                  </span>
                  <p className="text-gray-700 dark:text-white ">
                    {data?.data?.title}
                  </p>
                </div>
                <div className="gap-2 grid lg:col-span-2">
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
                    {t("offers.price")}
                  </span>
                  <p className="text-brand-500 dark:text-white flex gap-2 items-center">
                    {data?.data?.price}
                    <SaudiRiyal className="size-4" />
                  </p>
                </div>
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("offers.deposit")}
                  </span>
                  <p className="text-brand-500 dark:text-white flex gap-2 items-center">
                    {data?.data?.deposit}
                    <SaudiRiyal className="size-4" />
                  </p>
                </div>
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("offers.offerEndDate")}
                  </span>
                  <p className="text-gray-700 dark:text-white">
                    {String(data?.data?.expired_at)}
                  </p>
                </div>
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("auctionDetails.status")}
                  </span>
                  <p className="text-gray-700 dark:text-white">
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
              </CardContent>
            </Card>
            {data?.data && (
              <Card className="transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900">
                <CardHeader>
                  <CardTitle className="text-xl">
                    {t("offers.locationMap")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="w-full">
                  {offerCoords ? (
                    <OfferLocationMap lat={offerCoords.lat} lng={offerCoords.lng} />
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {t("offers.mapNoCoordinates")}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
            {animals && (
              <AnimalGroupCard
                animals={animals}
                canEdit={canEdit}
                type="offers"
                data={data?.data}
              />
            )}
            {animal && data?.data && (
              <AnimalCard
                animal={animal}
                animal_type={data?.data?.horse ? "horse" : "camel"}
                data={data.data}
                type="offers"
                canEdit={canEdit}
              />
            )}
          </div>
          <div className="w-full lg:w-2/7 flex flex-col gap-4 bg-white py-10 px-3 rounded-2xl border border-gray-200  dark:bg-muted-foreground  dark:text-white dark:border-gray-800 ">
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
            <Card className="transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900">
              <CardHeader>
                <CardTitle className="text-xl">{t("owner.details")}</CardTitle>
              </CardHeader>
              <CardContent className="w-full space-y-4 ">
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("owner.name")}
                  </span>
                  <p className="text-gray-700 dark:text-white">
                    {data?.data?.created_by.name}
                  </p>
                </div>
                <div className="gap-2 grid">
                  <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
                    {t("owner.phone")}
                  </span>
                  <p className="text-gray-700 text-start w-fit">
                    <p dir="ltr">{data?.data?.created_by.phone}</p>
                  </p>
                </div>
              </CardContent>
            </Card>
            {data?.data && (
              <DocumentsCard
                medical={
                  data?.data?.media_files.medical_exam_certificate || undefined
                }
                owner={data?.data?.media_files.owner_document || undefined}
                info={data?.data?.media_files.info_certificate || undefined}
                id={data?.data?.id}
                auction_type="offers"
                canEdit={canEdit}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};
export default OfferDetailsPage;
