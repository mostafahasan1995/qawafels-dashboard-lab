import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Eye, Settings } from "lucide-react";
import { useState } from "react";
import EditSingleAuctionStatus from "./EditStatus";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import SortingOptions from "./Group/SortingOptionsModal";
import DeleteSingleAuction from "./DeleteSingleAuctions";

export default function SingleAuctionSettings({
  id,
  status,
  animal_type,
  canEdit = false,
  auction_group_id,
  canDelete,
}: {
  id: string;
  status?: string;
  animal_type?: "camel" | "horse";
  auction_group_id?: string;
  canEdit?: boolean;
  canDelete: boolean;
}) {
  const lan = localStorage.getItem("language");
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");
  const [isOpen, setIsOpen] = useState(false);
  const [openSort, setopenSort] = useState(false);
  const { t } = useTranslation();
  console.log(type);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="bg-gray-100 text-gray-800 text-sm  py-1 px-2 rounded-sm"
          size={"sm"}
        >
          {t("settingsButton.title")}
          <Settings className="size-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={"max-w-fit"}
        align="start"
        dir={lan === "ar" ? "rtl" : "ltr"}
      >
        <div className="flex flex-col space-y-2">
          {status && canEdit && (
            <EditSingleAuctionStatus
              id={id}
              status={status}
              auction_group_id={auction_group_id}
            />
          )}
          {status === "accepted" && canEdit && (
            <SortingOptions
              singleAuctionId={id}
              animalType={animal_type}
              open={openSort}
              setOpen={setopenSort}
              edit={true}
            />
          )}
          <Link
            to={{
              pathname: `/group-auctions/single-auctions/${id}`,
              search: `?type=${type}`,
            }}
          >
            <Button
              variant="ghost"
              className="bg-dawn-pink text-brand-700 text-sm w-full py-1 px-2 rounded-sm flex justify-between hover:text-brand-800 hover:bg-pearl-bush"
              size={"sm"}
            >
              {t("singleAuction.details")}
              <Eye className="size-3.5" />
            </Button>
          </Link>
          {canDelete && <DeleteSingleAuction id={id} />}
        </div>
      </PopoverContent>
    </Popover>
  );
}
