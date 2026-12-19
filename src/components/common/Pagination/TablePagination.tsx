import { Button } from "@/components/ui/button";
import { Meta } from "./types";
import { Dispatch, SetStateAction } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { t } from "i18next";

const TablePagination = ({
  meta,
  setCursor,
  isLoading = false,
}: {
  meta: Meta;
  setCursor: Dispatch<SetStateAction<string>>;
  /** When true, prev/next show loading and are disabled until the request finishes */
  isLoading?: boolean;
}) => {
  return (
    <div className="flex items-center justify-right  gap-4 mt-6 ">
      <Button
        onClick={() => setCursor(meta.prev_cursor ?? "")}
        disabled={!meta.prev_cursor || isLoading}
        isLoading={isLoading}
        variant="outline"
        className="px-5 py-2 rounded-xl border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition "
      >
        <ChevronLeft className="w-4 h-4 rtl:rotate-180" />

        {t("actions.prev")}
      </Button>
      <Button
        onClick={() => setCursor(meta.next_cursor ?? "")}
        disabled={!meta.next_cursor || isLoading}
        isLoading={isLoading}
        variant="outline"
        className="px-5 py-2 rounded-xl border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {t("actions.next")}
        <ChevronRight className="w-4 h-4 rtl:rotate-180" />
      </Button>
    </div>
  );
};

export default TablePagination;
