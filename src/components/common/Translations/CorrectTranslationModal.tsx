import { useState } from "react";
import CreateModal from "../CreateModal";
import { Button } from "../../ui/button";
import { Globe, Loader2 } from "lucide-react";
import { request } from "@/CubeFetcher";
import { useQuery } from "@tanstack/react-query";
import CorrectTranslationForm from "./CorrectTranslationsForm";
import { ITranslation } from "./types";

interface CorrectTranslationModalProps {
  id: string;
  keyValue: string;
  model:
    | "Language"
    | "FrontendConstant"
    | "Specialty"
    | "MedicalService"
    | "AnimalColor"
    | "AnimalAge"
    | "AdditionalService"
    | "City"
    | "TransportService"
    | "Product"
    | "ProductType";
}

export default function CorrectTranslationModal({
  keyValue,
  id,
  model,
}: CorrectTranslationModalProps) {
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["translations", id],
    queryFn: () =>
      request<ITranslation[]>(`/admin/translations/show/${id}`, {
        method: "POST",
        body: { model },
      }),
    enabled: open,
  });
  return (
    <CreateModal
      isOpen={open}
      setIsOpen={setOpen}
      trigger={
        <Button
          variant="outline"
          className="  text-sm   py-1 px-2  rounded-sm"
          size={"sm"}
        >
          <Globe className="w-4 h-4 text-camel   hover:text-brand-500" />
        </Button>
      }
    >
      {isLoading ? (
        <div className="flex items-center justify-center w-full ">
          <Loader2 className="w-4 h-4 animate-spin" />
        </div>
      ) : (
        <CorrectTranslationForm
          keyValue={keyValue}
          model={model}
          id={id}
          setOpen={setOpen}
          data={data?.data || []}
        />
      )}
    </CreateModal>
  );
}
