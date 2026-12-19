import CreateModal from "@/components/common/CreateModal";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import CreateSingleAuctionGroupForm from "./CreateSingleAuctionGroupForm";
import { useSortGroupStore } from "../../commmen/details/SortingDetailsStore";
import AddToAuctionGroup from "./AddToAuctionGroup";
import { Group } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { t } from "i18next";
import { invalidateAfterAuctionGroupMutate } from "../../utils/invalidateGroupAuctionQueries";

const SortingOptions = ({
  open,
  setOpen,
  singleAuctionId,
  animalType,
  edit = false,
}: {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  singleAuctionId: string;
  animalType?: "camel" | "horse";
  edit?: boolean;
}) => {
  const { maxAllowedDay, groupId } = useSortGroupStore();
  const [showCreateNew, setShowCreateNew] = useState<boolean>(
    animalType !== "horse",
  );
  const queryClient = useQueryClient();
  async function onSuccess() {
    await invalidateAfterAuctionGroupMutate(queryClient, groupId);
    setOpen(false);
  }
  return (
    <CreateModal
      isOpen={open}
      setIsOpen={setOpen}
      trigger={
        edit && (
          <Button
            variant="ghost"
            className="bg-success-50 text-success-800 text-sm  py-1 px-2 rounded-sm flex justify-between  hover:text-success-900 hover:bg-success-100"
            size={"sm"}
          >
            {t("room.sort")}
            <Group className="size-3.5" />
          </Button>
        )
      }
      contentProps={{
        className: "min-w-fit overflow-y-auto max-h-[90vh]",
      }}
    >
      {animalType === "camel" && (
        <div className="flex items-center justify-start gap-3 py-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={showCreateNew}
              onChange={() => {
                setShowCreateNew(!showCreateNew);
              }}
            />
            <div className="w-10 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:bg-brand-500 transition-all"></div>
            <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transform peer-checked:translate-x-5 transition-all"></div>
          </label>
          <Label className="cursor-pointer select-none">{t("room.new")}</Label>
        </div>
      )}
      {!showCreateNew && animalType !== "horse" ? (
        <AddToAuctionGroup
          id={singleAuctionId}
          onClose={() => setOpen(false)}
          onSuccess={onSuccess}
        />
      ) : (
        <CreateSingleAuctionGroupForm
          onClose={() => setOpen(false)}
          onSuccess={onSuccess}
          id={singleAuctionId}
          animal_type={animalType}
          max={maxAllowedDay || 1}
        />
      )}
    </CreateModal>
  );
};
export default SortingOptions;
