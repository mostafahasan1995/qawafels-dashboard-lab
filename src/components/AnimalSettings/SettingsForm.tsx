import { useMemo, useState, useEffect } from "react";

import { Button } from "../ui/button";

import { Input } from "../ui/input";

import { Label } from "../ui/label";

import { t } from "i18next";

import {
  useNormalPaddlePlan,
  useUpdateNormalPaddlePlan,
} from "@/hooks/useNormalPaddlePlan";

import { toast } from "react-toastify";
import { SaudiRiyal } from "lucide-react";

const HorseSettingsForm = () => {
  const { data: paddlePlan, isLoading, error } = useNormalPaddlePlan("horse");

  const updatePaddlePlan = useUpdateNormalPaddlePlan();

  const [paddleFeeNormal, setPaddleFeeNormal] = useState<string>("");

  console.log("🚀 ~ HorseSettingsForm ~ paddleFeeNormal:", paddleFeeNormal);

  // Initialize form with API data

  useEffect(() => {
    if (paddlePlan) {
      setPaddleFeeNormal(paddlePlan.price);
    }
  }, [paddlePlan]);

  const paddleFeeValue = useMemo(
    () => paddleFeeNormal,

    [paddleFeeNormal],
  );

  const setPaddleFeeValue = (v: string) => {
    setPaddleFeeNormal(v);
  };

  const handleSave = () => {
    if (paddleFeeNormal) {
      updatePaddlePlan.mutate(
        { animalType: "horse", price: paddleFeeNormal },

        {
          onSuccess: () => {
            toast.success("تم تحديث سعر المضاربة العادية بنجاح");
          },

          onError: () => {
            toast.error("فشل في تحديث سعر المضاربة العادية");
          },
        },
      );
    }
  };

  return (
    <div className=" bg-white space-y-4">
      {isLoading && (
        <div className="text-center py-4">
          <div className="text-gray-500">جاري تحميل بيانات المضاربة...</div>
        </div>
      )}

      {error && (
        <div className="text-center py-4">
          <div className="text-red-500">فشل في تحميل بيانات المضاربة</div>
        </div>
      )}

      {!isLoading && !error && (
        <>
          <div className="space-x-4 space-y-4">
            <h2 className="font-semibold">{t("platSettings.offer")}</h2>

            <div className="grid sm:grid-cols-2 grid-cols-1 space-y-4 sm:space-x-4">
              <div className="space-y-2">
                <Label className="text-gray-600">
                  {t("platSettings.addOffer")}
                  <SaudiRiyal className="size-4" />
                </Label>

                <Input
                  type="number"
                  className="border-none bg-gray-100 rounded-xl  px-3 py-2"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-600">
                  {t("platSettings.buyer")}
                </Label>

                <Input
                  type="number"
                  className="border-none bg-gray-100 rounded-xl  px-3 py-2"
                />
              </div>
            </div>
          </div>

          <div className="space-x-4 space-y-4">
            <h2 className="font-semibold">{t("platSettings.auction")}</h2>

            <div className="grid sm:grid-cols-2 grid-cols-1 space-y-4 sm:space-x-4">
              <div className="space-y-2">
                <Label className="text-gray-600">
                  {t("platSettings.addAuction")}
                  <SaudiRiyal className="size-4" />
                </Label>

                <Input
                  type="number"
                  className="border-none bg-gray-100 rounded-xl  px-3 py-2"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-600 ">
                  {t("platSettings.padd")}
                  <SaudiRiyal className="size-4" />
                </Label>

                <Input
                  type="number"
                  value={paddleFeeValue}
                  onChange={(e) => setPaddleFeeValue(e.target.value)}
                  placeholder={t("platSettings.norCom")}
                  className="border-none bg-gray-100 rounded-xl  px-3 py-2"
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 ">
            <Button
              className="px-4 py-2 rounded-xl bg-brand-500 text-white"
              onClick={handleSave}
              disabled={updatePaddlePlan.isPending}
            >
              {updatePaddlePlan.isPending
                ? t("actions.loading")
                : t("actions.save")}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default HorseSettingsForm;
