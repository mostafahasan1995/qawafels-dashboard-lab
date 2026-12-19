import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import AnimalColors from "@/components/AnimalSettings/AnimalColor";
import { useTranslation } from "react-i18next";
import FeesSettingsForm from "@/components/AnimalSettings/FeesSettingsForm";
import { Palette } from "lucide-react";

const HorseSettings = () => {
  const { t } = useTranslation();
  const lan = localStorage.getItem("language");
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.horseSettings")}`}</title>
      <div className="space-y-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              {lan === "ar" ? "إعدادات الرسوم" : "Fees Settings"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FeesSettingsForm animalType="horse" />
          </CardContent>
        </Card>

        <Card className="relative border border-brand-100 rounded-3xl bg-white shadow-sm overflow-hidden">
          <CardHeader className="pb-2 pt-6 px-8">
            <CardTitle className="text-2xl font-bold tracking-tight text-gray-800">
              {t("horseSettings.detailsSettings")}
            </CardTitle>
            <p className="text-sm text-gray-500 mt-1">
              {t("horseSettings.desc")}
            </p>
          </CardHeader>

          <CardContent className="grid md:grid-cols-2 gap-8 px-8 pb-8 pt-4">
            {/* COLORS */}
            <div className="group rounded-2xl border border-brand-100 bg-brand-50/40 p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-brand-300">
              <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center mb-4">
                <Palette className="w-6 h-6 text-brand-600" />
              </div>

              <Label className="text-lg font-semibold text-gray-800 block mb-2">
                {t("horseSettings.horseColors")}
              </Label>

              <p className="text-sm text-gray-500 mb-5">
                {t("horseSettings.colorDesc")}
              </p>

              <AnimalColors
                animalType="horse"
                trigger={
                  <Button className="w-full rounded-xl text-base  h-11 font-medium bg-brand-500 hover:bg-brand-600 text-white transition">
                    {t("horseSettings.viewColors")}
                  </Button>
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
export default HorseSettings;
