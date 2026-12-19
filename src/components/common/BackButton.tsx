import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { t } from "i18next";
import { cn } from "@/lib/utils";

const BackButton = ({ className }: { className?: string }) => {
  const navigate = useNavigate();

  return (
    <Button
      variant="outline"
      size={"sm"}
      onClick={() => {
        navigate(-1);
        setTimeout(() => window.location.reload(), 50);
      }}
      className={cn(
        "flex items-center justify-center gap-2 rounded-full p-3",
        className,
      )}
    >
      {t("actions.back")}
      <ArrowLeft className="w-4 h-4" />
    </Button>
  );
};

export default BackButton;
