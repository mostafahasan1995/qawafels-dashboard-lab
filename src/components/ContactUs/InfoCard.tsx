import { t } from "i18next";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

export default function InfoCard() {
  return (
    <Card>
      <CardHeader>
        <div className="flex sm:items-center sm:justify-between sm:flex-row flex-col space-y-2 justify-start items-start">
          <CardTitle className="text-lg"> {t("contact.title")}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-3 gap-7">
        <div className="space-y-2">
          <Label className="text-gray-600 "> {t("owner.phone")}</Label>
          <Input
            type="string"
            className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-gray-600">{t("vet.whatsNum")}</Label>
          <Input
            type="string"
            className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-gray-600">{t("recharge.email")}</Label>
          <Input
            type="string"
            className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
          />
        </div>
        <div className="space-y-2 ">
          <Label className="text-gray-600">
            {t("auctionDetails.address")}{" "}
          </Label>
          <Input
            type="string"
            className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
          />
        </div>
        <div className="space-y-2 ">
          <Label className="text-gray-600">{t("contact.start")}</Label>
          <Input
            type="string"
            className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
          />
        </div>
        <div className="space-y-2 ">
          <Label className="text-gray-600">{t("contact.end")}</Label>
          <Input
            type="string"
            className="w-full  px-3 py-2  rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none"
          />
        </div>
        <div className="space-y-4 ">
          <Button className="px-4 py-2 rounded-xl bg-brand-500 text-white">
            {t("actions.save")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
