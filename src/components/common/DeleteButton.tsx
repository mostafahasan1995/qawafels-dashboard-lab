import { PopoverClose } from "@radix-ui/react-popover";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { useState } from "react";
import { t } from "i18next";
import { cn } from "@/lib/utils";

interface DeleteButtonProps {
  trigger: React.ReactNode;
  title?: string;
  description?: string;
  onClick: () => void;
  className?: string;
  isLoading?: boolean;
}

const DeleteButton = ({
  trigger,
  title,
  description,
  className = "",
  onClick,
  isLoading,
}: DeleteButtonProps) => {
  const lan = localStorage.getItem("language");
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className={cn("max-w-fit gap-1", className)}
        align="start"
        dir={lan === "ar" ? "rtl" : "ltr"}
      >
        <Label className="text-sm  text-gray-500">
          {title ? title : t("actions.sure")}
        </Label>
        {description && <p className="text-gray-400">{description}</p>}
        <div className="flex space-x-2  justify-start">
          <Button
            onClick={async () => {
              await onClick();
              setIsOpen(false);
            }}
            variant="destructive"
            size="sm"
            className="text-white p-2"
            isLoading={isLoading}
          >
            {t("actions.delete")}
          </Button>
          <PopoverClose asChild>
            <Button variant="secondary" size="sm" className=" p-2">
              {t("actions.cancel")}
            </Button>
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
};
export default DeleteButton;
