import { t } from "i18next";
import { Card, CardContent } from "../ui/card";
import { FooterGroup } from "./types";
import { isEmailValue, isTranslatableText } from "./utils";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "../ui/button";
import { toast } from "react-toastify";
import InfoCardEdit from "./Edit/InfoCardEdit";

interface InfoCardProps {
  location?: FooterGroup;
  email?: FooterGroup;
}
const InfoCard = ({ location, email }: InfoCardProps) => {
  const lan = localStorage.getItem("language");
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(isEmailValue(email) ? email.value : "");
    toast.success(t("footer.copied"));
    setCopied(true);
    setTimeout(() => setCopied(false), 20000);
  };
  return (
    <Card className="w-full transition-all hover:scale-[1.02] duration-300 hover:shadow-2xl">
      <CardContent className="flex flex-col gap-3">
        <div className="flex justify-between">
          <h3 className="text-xl font-semibold text-brand-500">
            {t("footer.details")}
          </h3>
          <InfoCardEdit location={location} email={email} title />
        </div>
        <p className="text-lg leading-relaxed font-semibold">
          {t("footer.location")}
        </p>
        <p className="text-lg leading-relaxed ">
          {isTranslatableText(location) &&
            (lan === "ar" ? location.value.ar : location.value.en)}
        </p>

        <p className="text-lg leading-relaxed font-semibold">
          {t("footer.contact")}
        </p>
        <div className="flex gap-2 items-center" dir="ltr">
          <p className="text-lg leading-relaxed text-azure-deep hover:underline ">
            {isEmailValue(email) && email.value}
          </p>
          <Button
            variant={"ghost"}
            onClick={handleCopy}
            className="px-2 py-1 rounded hover:bg-gray-300 text-sm text-azure-deep"
            title="Copy email to clipboard"
            disabled={copied}
          >
            {copied ? (
              <Check className="size-4" />
            ) : (
              <Copy className="size-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default InfoCard;
