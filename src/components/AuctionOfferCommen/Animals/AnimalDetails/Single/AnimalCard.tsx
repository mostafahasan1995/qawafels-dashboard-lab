import { Animal, IAuctionDetails } from "@/components/Auctions/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import EditAnimalDetails from "./EditAnimalDetails";
import { OfferDetails } from "@/components/offers/types";
import {
  readAnimalVaccinationStatus,
  vaccinationStatusFieldLabelKey,
  vaccinationStatusValueLabelKey,
} from "@/utils/animalVaccinationStatus";
import {
  formatDateOfBirthDisplay,
  hasDisplayableDateOfBirth,
} from "@/utils/animalDateOfBirth";
import { hasDisplayableAnimalColor } from "@/utils/animalColor";

export default function AnimalCard({
  animal,
  data,
  animal_type,
  type,
  canEdit,
}: {
  animal: Animal;
  animal_type: "camel" | "horse";
  type: "auctions" | "offers";
  data?: IAuctionDetails | OfferDetails;
  canEdit?: boolean;
}) {
  const { t } = useTranslation();
  const vaccinationStatus = readAnimalVaccinationStatus(animal);
  return (
    <Card className="transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900 text-white">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl text-gray-800">
            {animal_type === "horse"
              ? t("animal.horseDetails")
              : t("animal.camelDetails")}
          </CardTitle>
          {canEdit && <EditAnimalDetails animalData={data} type={type} />}
        </div>
      </CardHeader>

      <CardContent className="w-full grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4 items-start">
        <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.name")}
          </span>
          <p className="text-gray-700 dark:text-white">{animal?.name}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.fatherName")}
          </span>
          <p className="text-gray-700 dark:text-white">{animal?.father_name}</p>
        </div>

        <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.motherName")}
          </span>
          <p className="text-gray-700 dark:text-white">{animal?.mother_name}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.fatherMotherName")}
          </span>
          <p className="text-gray-700 dark:text-white">
            {animal?.mother_father_name}
          </p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.breed")}
          </span>
          <p className="text-gray-700 dark:text-white">{animal?.breed}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.type")}
          </span>
          <p className="text-gray-700 dark:text-white">
            {t(`${animal_type}.${animal?.type}`)}
          </p>
        </div>
        {(animal_type === "horse" ||
          hasDisplayableDateOfBirth(animal?.date_of_birth)) && (
          <div className="gap-2 grid">
            <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
              {t("animal.dateOfBirth")}
            </span>
            <p className="text-gray-700 dark:text-white">
              {formatDateOfBirthDisplay(animal?.date_of_birth)}
            </p>
          </div>
        )}
        {(animal_type === "horse" ||
          hasDisplayableAnimalColor(animal?.animal_color)) && (
          <div className="gap-2 grid">
            <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
              {t("animal.color")}
            </span>
            <p className="text-gray-700 dark:text-white">
              {animal?.animal_color}
            </p>
          </div>
        )}
        {animal_type === "camel" && animal?.animal_age ? (
          <div className="gap-2 grid">
            <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
              {t("animal.ageCategory")}
            </span>
            <p className="text-gray-700 dark:text-white">{animal.animal_age}</p>
          </div>
        ) : null}
        <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.height")}
          </span>
          <p className="text-gray-700 dark:text-white">{animal?.height}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.gender")}
          </span>
          <p className="text-gray-700 dark:text-white">
            {t(`gender.${animal?.gender}`)}
          </p>
        </div>
        {animal?.gender == "female" && (
          <div className="gap-2 grid">
            <span className="text-gray-800 dark:text-white font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
              {t(vaccinationStatusFieldLabelKey())}
            </span>
            <p className="text-gray-700 dark:text-white">
              {t(vaccinationStatusValueLabelKey(vaccinationStatus))}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
