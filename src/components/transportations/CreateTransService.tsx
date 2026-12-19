import { useState } from "react";
import CreateModal from "../common/CreateModal";
import { Button } from "../ui/button";
import { TransportService } from "./types";
import CreateTransportForm from "./CreateTransportForm";
import { Pencil, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { Loader2 } from "lucide-react";

const CreateTransportServise = ({
  edit,
  data,
  onSuccess,
}: {
  edit?: boolean;
  data?: TransportService;
  onSuccess?: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  const detailQuery = useQuery({
    queryKey: ["admin", "transport-service", data?.id],
    queryFn: async () => {
      const r = await request(`/admin/transport-services/${data!.id}`);
      const wrapped = r as { data?: TransportService };
      return wrapped.data ?? (r as unknown as TransportService);
    },
    enabled: Boolean(isOpen && edit && data?.id),
  });

  const mergedData: TransportService | undefined =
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
            {t("transport.add")}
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
        <CreateTransportForm
          onClose={() => setIsOpen(false)}
          onSuccess={onSuccess}
          data={mergedData}
          edit={edit}
        />
      )}
    </CreateModal>
  );
};
export default CreateTransportServise;
