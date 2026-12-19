import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Download, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  downloadGroupAuctionSingleAuctionsImportTemplate,
  importGroupAuctionSingleAuctions,
} from "./import/groupAuctionSingleAuctionsImportApi";
import { invalidateAfterGroupAuctionImport } from "../utils/invalidateGroupAuctionQueries";

// The API template is a macro workbook (.xlsm), so that type must be accepted too.
const EXCEL_ACCEPT =
  ".xlsx,.xlsm,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel.sheet.macroEnabled.12,application/vnd.ms-excel";

function isExcelFile(file: File): boolean {
  return /\.(xlsx|xlsm|xls)$/i.test(file.name);
}

const buttonClass =
  "rounded-full border-emerald-200 bg-white px-4 py-2 text-emerald-800 hover:bg-emerald-50";

/**
 * Two buttons: download the template (so the user sees its shape), and import
 * a filled file picked from the file explorer; the backend does the rest.
 */
export default function ImportSingleAuctionsFromExcel({
  groupId,
  disabled,
  onImportSuccess,
}: {
  groupId: string;
  animalType?: "camel" | "horse";
  disabled?: boolean;
  onImportSuccess?: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const handleDownloadTemplate = async () => {
    setIsDownloading(true);
    try {
      await downloadGroupAuctionSingleAuctionsImportTemplate(groupId);
    } catch (error) {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : t("singleAuctionImport.downloadFailed"),
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Clear the input so picking the same file again still fires a change.
    e.target.value = "";
    if (!file) return;
    if (!isExcelFile(file)) {
      toast.error(t("singleAuctionImport.onlyExcelAllowed"));
      return;
    }
    setIsImporting(true);
    try {
      const message = await importGroupAuctionSingleAuctions(groupId, file);
      toast.success(message || t("singleAuctionImport.importSuccess"));
      await invalidateAfterGroupAuctionImport(queryClient, groupId);
      onImportSuccess?.();
    } catch (error) {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : t("singleAuctionImport.importFailed"),
      );
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={disabled || isDownloading}
        isLoading={isDownloading}
        onClick={handleDownloadTemplate}
        className={buttonClass}
      >
        <Download className="w-4 h-4 me-1" />
        {t("singleAuctionImport.downloadTemplate")}
      </Button>

      <input
        ref={fileInputRef}
        type="file"
        accept={EXCEL_ACCEPT}
        className="hidden"
        onChange={handleFileChange}
      />
      <Button
        type="button"
        variant="outline"
        disabled={disabled || isImporting}
        isLoading={isImporting}
        onClick={() => fileInputRef.current?.click()}
        className={buttonClass}
      >
        <FileSpreadsheet className="w-4 h-4 me-1" />
        {t("singleAuctionImport.importFromExcel")}
      </Button>
    </>
  );
}
