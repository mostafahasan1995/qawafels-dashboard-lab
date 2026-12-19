import { AnimalGroup } from "@/components/GroupAuctions/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EditAnimalGroupDetails from "./EditAnimalGroupDetails";
import { IAuctionDetails } from "@/components/Auctions/types";
import { OfferDetails } from "@/components/offers/types";
import { t } from "i18next";

export default function AnimalGroupCard({
  animals,
  type,
  canEdit,
  data,
}: {
  animals: AnimalGroup;
  type: "auctions" | "offers";
  canEdit?: boolean;
  data?: IAuctionDetails | OfferDetails;
}) {
  console.log(animals);
  return (
    <Card className="transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900 text-white">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl text-gray-800">
            {t("animalGroup.details")}
          </CardTitle>
          {canEdit && <EditAnimalGroupDetails type={type} animalData={data} />}
        </div>
      </CardHeader>

      <CardContent className="w-full grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4 items-start">
        <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-semibold text-md border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animalGroup.number")}
          </span>
          <p className="text-gray-700 dark:text-white">{animals?.count}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-semibold text-md border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.breed")}
          </span>
          <p className="text-gray-700 dark:text-white">{animals?.breed}</p>
        </div>

        {/* <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-semibold text-md border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.color")}
          </span>
          <p className="text-gray-700 dark:text-white">
            {animals?.animal_color}
          </p>
        </div> */}
      </CardContent>
    </Card>
  );
}
