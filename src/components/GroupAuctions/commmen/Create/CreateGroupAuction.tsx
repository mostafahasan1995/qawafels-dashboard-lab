import CreateModal from "@/components/common/CreateModal";
import { useState } from "react";
import { GroupAuctionDetails } from "../../types";
import { Button } from "@/components/ui/button";
import { Loader2, Pencil, Plus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import CreateGroupAuctionForm from "./CreateForm";
import { useTranslation } from "react-i18next";

const CreateGroupAuction = ({
  id,
  edit,
  type = "public",
  animalType,
}: {
  id?: string;
  edit?: boolean;
  type?: "private" | "public";
  animalType?: "camel" | "horse";
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["auctions", type, id],
    queryFn: () => request<GroupAuctionDetails>(`/admin/group-auctions/${id}`),
    enabled: !!edit && !!id,
  });
  const { t } = useTranslation();
  return (
    <CreateModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      trigger={
        edit ? (
          <Button
            variant="ghost"
            className="bg-azure/10 text-azure-deep text-sm  py-1 px-2 rounded-sm flex justify-between"
            size={"sm"}
          >
            {t("actions.edit")}
            <Pencil className="size-4" />
          </Button>
        ) : (
          <Button
            variant={"secondary"}
            className="bg-brand-500 text-white text-base px-3 py-2 hover:bg-brand-600 rounded-xl sm:w-auto w-full"
          >
            <Plus className="w-4 h-4" />
            {t("singleAuction.createTitle")}
          </Button>
        )
      }
      contentProps={{
        className:
          "max-w-xl w-full sm:max-w-2xl overflow-y-auto max-h-[90vh] dark:bg-gray-900  dark:text-white",
      }}
    >
      {isLoading ? (
        <div className="w-full flex items-center justify-center my-3">
          <Loader2 className={"h-4 w-4 animate-spin"} />
        </div>
      ) : (
        <CreateGroupAuctionForm
          data={data?.data}
          edit={edit}
          onClose={() => setIsOpen(false)}
          auctionType={type}
          animalType={animalType}
        />
      )}
    </CreateModal>
  );
};
export default CreateGroupAuction;
