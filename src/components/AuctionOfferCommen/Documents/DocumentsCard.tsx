import { IFile } from "../../Auctions/types";
import { Button } from "../../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import EditDocs from "./EditDocument";
import CreateSingleAuction from "@/components/GroupAuctions/SingleAuctions/CreateSingleAuction";
import { SingleAuction } from "@/components/GroupAuctions/types";
import { useTranslation } from "react-i18next";

interface DocumentsCardProps {
  medical?: IFile;
  owner?: IFile;
  info?: IFile;
  id: string;
  auction_type?: "offers" | "auctions" | "single-auction";
  canEdit?: boolean;
  singleData?: SingleAuction;
  type?: string;
}

export default function DocumentsCard({
  medical,
  owner,
  info,
  id,
  canEdit = false,
  singleData,
  auction_type = "auctions",
  type,
}: DocumentsCardProps) {
  const downloadFromUrl = (url: string, filename?: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "document";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const { t } = useTranslation();
  return (
    <Card className="transition-all hover:scale-[1.02] duration-300 hover:shadow-xl dark:hover:shadow-gray-600 dark:bg-gray-900">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{t("docs.title")}</CardTitle>
          {auction_type === "single-auction"
            ? singleData?.can_edit_details && (
                <CreateSingleAuction
                  animalType={singleData.horse ? "horse" : "camel"}
                  groupId={id}
                  edit
                  data={singleData}
                  editStep={type === "public" ? 5 : 4}
                />
              )
            : canEdit && (
                <EditDocs
                  medical_exam_certificate={medical}
                  info_certificate={info}
                  owner_document={owner}
                  id={id}
                  type={auction_type}
                />
              )}
        </div>
      </CardHeader>

      <CardContent className="max-w-md space-y-2">
        {!medical && !owner && !info && (
          <div className="text-center text-gray-500 py-4">
            {t("docs.nothing")}
          </div>
        )}

        {medical && (
          <div className="flex justify-between items-center">
            <span>{t("docs.medical")}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                downloadFromUrl(medical.url, "medical_exam_certificate")
              }
            >
              {t("docs.download")}
            </Button>
          </div>
        )}

        {owner && (
          <div className="flex justify-between items-center">
            <span>{t("docs.owner")}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadFromUrl(owner.url, "owner_document")}
            >
              {t("docs.download")}
            </Button>
          </div>
        )}

        {info && (
          <div className="flex justify-between items-center">
            <span>{t("docs.info")}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadFromUrl(info.url, "info_certificate")}
            >
              {t("docs.download")}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
