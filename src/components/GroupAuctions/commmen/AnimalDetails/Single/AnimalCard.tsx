import { Animal } from "@/components/Auctions/types";
import CreateSingleAuction from "@/components/GroupAuctions/SingleAuctions/CreateSingleAuction";
import { SingleAuction } from "@/components/GroupAuctions/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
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
  type,
}: {
  animal: Animal;
  type: "camel" | "horse";
  data?: SingleAuction;
}) {
  const { t } = useTranslation();
  const vaccinationStatus = readAnimalVaccinationStatus(animal);
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl">
            {type === "horse"
              ? t("animal.horseDetails")
              : t("animal.camelDetails")}
          </CardTitle>
          {data?.can_edit_details && (
            <CreateSingleAuction
              animalType={type}
              edit
              data={data}
              editStep={2}
            />
          )}
        </div>
      </CardHeader>

      <CardContent className="w-full grid lg:grid-cols-3 grid-cols-2 gap-4 items-start">
        <div className="gap-2 grid">
          <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.name")}
          </span>
          <p className="text-gray-700">{animal?.name}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.fatherName")}
          </span>
          <p className="text-gray-700">{animal?.father_name}</p>
        </div>

        <div className="gap-2 grid">
          <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.motherName")}
          </span>
          <p className="text-gray-700">{animal?.mother_name}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.fatherMotherName")}
          </span>
          <p className="text-gray-700">{animal?.mother_father_name}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.breed")}
          </span>
          <p className="text-gray-700">{animal?.breed}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.type")}
          </span>
          <p className="text-gray-700">{t(`${type}.${animal?.type}`)}</p>
        </div>
        {(type === "horse" || hasDisplayableDateOfBirth(animal?.date_of_birth)) && (
          <div className="gap-2 grid">
            <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
              {t("animal.dateOfBirth")}
            </span>
            <p className="text-gray-700">
              {formatDateOfBirthDisplay(animal?.date_of_birth)}
            </p>
          </div>
        )}
        {(type === "horse" || hasDisplayableAnimalColor(animal?.animal_color)) && (
          <div className="gap-2 grid">
            <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
              {t("animal.color")}
            </span>
            <p className="text-gray-700">{animal?.animal_color}</p>
          </div>
        )}
        {type === "camel" && animal?.animal_age ? (
          <div className="gap-2 grid">
            <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
              {t("animal.ageCategory")}
            </span>
            <p className="text-gray-700">{animal.animal_age}</p>
          </div>
        ) : null}
        <div className="gap-2 grid">
          <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.height")}
          </span>
          <p className="text-gray-700">{animal?.height}</p>
        </div>
        <div className="gap-2 grid">
          <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
            {t("animal.gender")}
          </span>
          <p className="text-gray-700">{t(`gender.${animal?.gender}`)}</p>
        </div>
        {animal?.gender == "female" && (
          <div className="gap-2 grid">
            <span className="text-gray-800 font-medium text-lg border-b border-gray-200 pb-1 inline-block w-2/3">
              {t(vaccinationStatusFieldLabelKey())}
            </span>
            <p className="text-gray-700">
              {t(vaccinationStatusValueLabelKey(vaccinationStatus))}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
