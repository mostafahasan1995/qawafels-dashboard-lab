import { Button } from "@/components/ui/button";
import { Meta } from "./types";
import { Dispatch, SetStateAction } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { t } from "i18next";

const InfinitePagination = ({
  meta,
  setCursor,
  isLoading,
}: {
  meta?: Meta;
  setCursor: Dispatch<SetStateAction<string>>;
  isLoading: boolean;
}) => {
  if (isLoading || !meta?.next_cursor)
    return (
      <div className="flex justify-center mt-6">
        <Loader2 className="h-5 w-5 animate-spin text-gray-500" />
      </div>
    );

  return (
    <div className="flex  justify-center mt-6 ">
      <Button
        onClick={() => setCursor(meta?.next_cursor ?? "")}
        variant="outline"
        className="flex items-center gap-2 px-5 py-2 rounded-xl border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        <ChevronDown className="w-4 h-4" />
        {t("actions.showMore")}
      </Button>
    </div>
  );
};

export default InfinitePagination;
