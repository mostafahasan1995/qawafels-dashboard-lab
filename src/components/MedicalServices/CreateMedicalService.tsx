import { useState } from "react";
import CreateModal from "../common/CreateModal";
import { Button } from "../ui/button";
import { Pencil, Plus } from "lucide-react";
import { MedicalServices } from "./types";
import CreateMedicalServiceForm from "./CreateMedicalServiceForm";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { Loader2 } from "lucide-react";

const CreateMedicalService = ({
  edit,
  data,
  onSuccess,
  referenceStates,
  referenceSpecialties,
}: {
  edit?: boolean;
  data?: MedicalServices;
  onSuccess?: () => void;
  referenceStates?: { id: string; name: string }[];
  referenceSpecialties?: { id: string; name: string }[];
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  const detailQuery = useQuery({
    queryKey: ["admin", "medical-service", data?.id],
    queryFn: async () => {
      const r = await request(`/admin/medical-services/${data!.id}`);
      const wrapped = r as { data?: MedicalServices };
      return wrapped.data ?? (r as unknown as MedicalServices);
    },
    enabled: Boolean(isOpen && edit && data?.id),
  });

  const mergedData: MedicalServices | undefined =
    edit && data ? (detailQuery.data ?? data) : undefined;

  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        edit ? (
          <Button
            variant="ghost"
            className="bg-brand-500   hover:bg-brand-600  text-sm  hover:text-white text-white py-1 px-2  rounded-sm"
            size={"sm"}
          >
            {t("actions.edit")}
            <Pencil className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            variant={"secondary"}
            className="bg-brand-500 text-white text-base px-3 py-2 hover:bg-brand-600 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            {t("vet.add")}
          </Button>
        )
      }
      contentProps={{
        className:
          "max-w-xl w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-gray-900 dark:text-white",
      }}
    >
      {edit && data?.id && detailQuery.isFetching && !detailQuery.data ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      ) : (
        <CreateMedicalServiceForm
          onClose={() => setIsOpen(false)}
          onSuccess={() => {
            setIsOpen(false);
            onSuccess?.();
          }}
          data={mergedData}
          edit={edit}
          referenceStates={referenceStates}
          referenceSpecialties={referenceSpecialties}
        />
      )}
    </CreateModal>
  );
};
export default CreateMedicalService;
