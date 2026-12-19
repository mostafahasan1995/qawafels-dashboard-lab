import { ButtonHTMLAttributes, ReactElement } from "react";
import { Button } from "../ui/button";
import { Pencil } from "lucide-react";
import { t } from "i18next";

interface EditButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  title?: string;
  icon?: ReactElement;
}
const EditButton = ({ title, icon, ...props }: EditButtonProps) => {
  return (
    <Button
      variant="ghost"
      className="bg-brand-500 text-sm hover:bg-white border border-brand-500 hover:text-brand-500 text-white p-2 rounded-full   hover:shadow-[0_0_8px_rgba(166,116,60,0.55)] transition-all duration-300 hover:scale-105 hover:font-semibold"
      size={"sm"}
      {...props}
    >
      {title ?? t("actions.edit")}
      {icon ? icon : <Pencil className="w-4 h-4" />}
    </Button>
  );
};
export default EditButton;
