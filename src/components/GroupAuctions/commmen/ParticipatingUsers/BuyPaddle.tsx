import CreateModal from "@/components/common/CreateModal";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import BuyPaddleForm from "./BuyPaddleForm";
import { t } from "i18next";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function BuyPaddle({
  groupId,
  paddlePrice,
  premuimPrice,
  premuimUse,
  trigger,
}: {
  groupId: string;
  paddlePrice: number;
  premuimPrice: number;
  premuimUse: number;
  // Optional custom trigger button. If not provided, use default green CTA.
  trigger?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successData, setSuccessData] = useState<{
    paddleNumber: string;
    userName: string;
  } | null>(null);

  const handleSuccess = (data: { paddleNumber: string; userName: string }) => {
    setSuccessData(data);
    setIsOpen(false); // Close buy paddle modal
    // Small delay to ensure buy paddle modal closes first
    setTimeout(() => {
      setShowSuccessModal(true);
    }, 200);
  };

  return (
    <>
      <CreateModal
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        trigger={
          trigger ?? (
            <Button
              variant={"secondary"}
              className="bg-linear-to-r from-brand-500 to-camel text-white text-base px-5 py-2 hover:from-brand-600 hover:to-camel rounded-full shadow-lg shadow-brand-500/20"
            >
              {t("paddle.buy")}
            </Button>
          )
        }
        contentProps={{
          className: "sm:min-w-1/2 md:w-3/4 min-w-full max-h-11/12 overflow-auto",
        }}
      >
        <div className=" overflow-auto">
          <h1 className="text-2xl font-bold  text-gray-800 dark:text-white  mb-3">
            {t("paddle.buyTitle")}
          </h1>
          <BuyPaddleForm
            groupId={groupId}
            isModalOpen={isOpen}
            onClose={() => setIsOpen(false)}
            onSuccess={handleSuccess}
            paddlePrice={paddlePrice}
            premiumPaddlePrice={premuimPrice}
            premiumUseTimes={premuimUse}
          />
        </div>
      </CreateModal>

      {/* Success Modal - Completely separate from buy paddle modal */}
      <Dialog
        open={showSuccessModal}
        onOpenChange={(open) => {
          if (!open) {
            setShowSuccessModal(false);
            setSuccessData(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl text-brand-500 text-start">
              {t("actions.success")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-success-50 border border-success-200 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-2">
                {t("paddle.paddleNumber")}
              </p>
              <p className="text-2xl font-bold text-gray-800">
                {successData?.paddleNumber || "—"}
              </p>
            </div>
            <div className="bg-azure/10 border border-azure/30 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-2">
                {t("paddle.userName")}
              </p>
              <p className="text-xl font-semibold text-gray-800">
                {successData?.userName || "—"}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                setShowSuccessModal(false);
                setSuccessData(null);
              }}
              className="bg-brand-500 hover:bg-brand-600"
            >
              {t("actions.close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
