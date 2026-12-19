import AnnualAuctionTable from "@/components/GroupAuctions/AnnualAuctions/AnnualAuctionTable";
import CreateGroupAuction from "@/components/GroupAuctions/commmen/Create/CreateGroupAuction";
import PrivateAuctionTable from "@/components/GroupAuctions/PrivateAuctions/PrivateAuctionsTable";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function GroupAuctions({
  animalType,
}: {
  animalType: "camel" | "horse";
}) {
  const [step, setStep] = useState(1);
  const { t } = useTranslation();
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.group")}`}</title>

      <div className="flex md:items-center md:justify-between flex-col md:flex-row justify-start items-start space-x-2 ">
        <div className="flex flex-wrap items-center  justify-start space-y-2 space-x-6 sm:pt-5 px-6 ">
          <Label
            className={`pb-1 mb-3 inline-block w-fit border-b cursor-pointer sm:text-xl text-lg hover:border-gray-800 hover:text-gray-800 h-8 transition-all duration-300 ${
              step === 1
                ? "text-gray-900 border-gray-900 dark:text-white font-bold "
                : "text-gray-400 border-gray-200 dark:text-gray-400 font-semibold"
            }`}
            onClick={() => setStep(1)}
          >
            {t("groupAuction.annual")}
          </Label>
          <Label
            className={`pb-1 mb-3 inline-block w-fit border-b cursor-pointer sm:text-xl text-lg hover:border-gray-800 hover:text-gray-800 h-8  transition-all duration-300 ${
              step === 2
                ? "text-gray-900 border-gray-900 dark:text-white font-bold "
                : "text-gray-400 border-gray-200 dark:text-gray-400 font-semibold "
            }`}
            onClick={() => setStep(2)}
          >
            {t("groupAuction.private")}
          </Label>
        </div>
        <CreateGroupAuction
          type={step === 1 ? "public" : "private"}
          animalType={animalType}
        />
      </div>
      {step === 1 && <AnnualAuctionTable animalType={animalType} />}
      {step === 2 && <PrivateAuctionTable animalType={animalType} />}
    </>
  );
}
