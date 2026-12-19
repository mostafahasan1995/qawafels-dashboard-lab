import { t } from "i18next";
import { Frown } from "lucide-react";

interface NoDataCardProps {
  title?: string;
  description?: string;
  buttonText?: string;
  onButtonClick?: () => void;
  icon?: React.ReactNode;
}

const NoDataCard = ({
  title = t("actions.noData"),
  description = t("actions.noDataDescription"),
}: NoDataCardProps) => {
  return (
    <div className="bg-transparent w-full">
      <div className="flex items-center justify-center text-gray-700 my-2">
        <Frown className="size-30" />
      </div>
      <div className="flex flex-col items-center text-center space-y-2">
        {title && (
          <h2 className="font-semibold text-xl sm:text-2xl text-gray-700 dark:text-gray-100">
            {title}
          </h2>
        )}
        {description && (
          <span className="text-gray-500 dark:text-gray-400 text-sm sm:text-base ">
            {description}
          </span>
        )}
      </div>
    </div>
  );
};

export default NoDataCard;
