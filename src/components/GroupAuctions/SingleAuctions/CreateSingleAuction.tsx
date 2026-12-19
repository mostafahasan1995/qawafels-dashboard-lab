import CreateModal from "@/components/common/CreateModal";
import { SingleAuction } from "../types";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import CreateSingleAuctionForm from "./CreateSingleAuctionForm";
import { useTranslation } from "react-i18next";
import SortingOptions from "./Group/SortingOptionsModal";

const CreateSingleAuction = ({
  edit = false,
  withSort = false,
  editStep,
  groupId,
  data,
  animalType,
}: {
  edit?: boolean;
  withSort?: boolean;
  editStep?: number;
  groupId?: string;
  data?: SingleAuction;
  animalType: "camel" | "horse";
  maxDay?: number;
}) => {
  const [sortDetails, setSortDetails] = useState<{
    id?: string;
  }>({ id: data?.id || undefined });
  const [isOpen, setIsOpen] = useState(false);
  const [openSort, setopenSort] = useState(false);
  const { t } = useTranslation();
  function onSuccess() {
    if (withSort) setopenSort(true);
    setIsOpen(false);
  }
  return (
    <>
      <CreateModal
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        trigger={
          edit ? (
            <Button
              variant={"ghost"}
              className="text-brand-500 text-base px-3 py-2 hover:text-success-700 rounded-md hover:underline"
            >
              {t("actions.edit")}
            </Button>
          ) : (
            <Button
              variant={"secondary"}
              className="bg-linear-to-r from-brand-500 to-camel text-white text-base px-5 py-2 hover:from-brand-600 hover:to-camel rounded-full shadow-lg shadow-brand-500/20 hover:shadow-xl transition-all duration-300"
            >
              <Plus className="w-4 h-4" />
              {t("actions.add")}
            </Button>
          )
        }
        contentProps={{
          className: "min-w-fit overflow-y-auto max-h-[90vh]",
        }}
      >
        <CreateSingleAuctionForm
          setSortDetails={setSortDetails}
          onClose={() => setIsOpen(false)}
          onSuccess={onSuccess}
          groupId={groupId}
          animalType={animalType}
          data={data}
          edit={edit}
          editStep={editStep}
        />
      </CreateModal>
      {sortDetails.id && withSort && (
        <SortingOptions
          singleAuctionId={sortDetails.id}
          animalType={animalType}
          open={openSort}
          setOpen={setopenSort}
          edit={edit}
        />
      )}
    </>
  );
};
export default CreateSingleAuction;
