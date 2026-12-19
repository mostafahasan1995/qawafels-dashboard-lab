import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "react-toastify";
import { request } from "@/CubeFetcher";
import { Settings, Smartphone, SaudiRiyal } from "lucide-react";
import FileUpload from "@/components/form/form-elements/FileInputExample";
import { PhoneInput } from "../common/PhoneInput";
import CreateModal from "../common/CreateModal";
import { t } from "i18next";

type PaymentMethod = "cash" | "stcp" | "bank_transfer" | "wallet";

type StcpPaymentMethodDetails = {
  phone_number: string;
};

type BankTransferPaymentMethodDetails = {
  bank_name: string;
  user_name: string;
  iban: string;
};

interface TransactionData {
  id: string;
  unique_id: string;
  title?: string | null;
  buyer?: {
    id: string;
    name: string;
    phone: string;
  };
  seller?: {
    name: string;
    phone: string;
  };
  type?: string;
  payment_type?: string;
  process_status?: string;
  base_amount?: string;
  commission_amount?: string;
  commission_percentage?: string;
  tax_amount?: string;
  tax_percentage?: string;
  paid_amount?: string;
  remaining_amount?: string;
  total_amount?: string;
  can_paid_price?: boolean;
}

interface CompletePaymentModalProps {
  transaction: TransactionData;
  paymentMethod?: PaymentMethod | null;
  paymentMethodDetails?: any;
  onPaymentCompleted?: () => void;
  /** When provided, modal is controlled externally (e.g. from dropdown). No trigger is rendered. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const CompletePaymentModal = ({
  transaction,
  paymentMethod,
  paymentMethodDetails,
  onPaymentCompleted,
  open: controlledOpen,
  onOpenChange: onControlledOpenChange,
}: CompletePaymentModalProps) => {
  const transactionId = transaction.id;
  const uniqueId = transaction.unique_id;
  const remainingAmount = transaction.remaining_amount || "0";
  const commissionAmount = transaction.commission_amount || "0";
  const commissionPercentage = transaction.commission_percentage || "0";
  const taxAmount = transaction.tax_amount || "0";
  const taxPercentage = transaction.tax_percentage || "0";
  const totalAmount = transaction.total_amount || "0";
  const buyerName = transaction.buyer?.name || "";
  const statusLabel = transaction.process_status
    ? t(`status.${transaction.process_status}`)
    : "";
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined && onControlledOpenChange != null;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? onControlledOpenChange! : setInternalOpen;
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const [receiveMethod, setReceiveMethod] = useState<PaymentMethod>(
    paymentMethod || "cash",
  );

  const [stcpPhoneNumber, setStcpPhoneNumber] = useState<string>(
    paymentMethodDetails?.phone_number ?? paymentMethodDetails?.phone ?? "",
  );
  const [bankName, setBankName] = useState<string>(
    paymentMethodDetails?.bank_name ?? "",
  );
  const [bankUserName, setBankUserName] = useState<string>(
    paymentMethodDetails?.user_name ?? "",
  );
  const [bankIban, setBankIban] = useState<string>(
    paymentMethodDetails?.iban ?? "",
  );

  const [customerName, setCustomerName] = useState<string>(buyerName);
  const [paidAmount, setPaidAmount] = useState<string>(remainingAmount);

  const [paymentProofFile, setPaymentProofFile] = useState<
    { id?: string | null; url: string } | undefined
  >(undefined);

  const handleCompletePayment = async () => {
    if (receiveMethod === "wallet") {
      toast.error(t("completePay.walletError"));
      return;
    }

    if (!paymentProofFile?.url) {
      toast.error(t("completePay.proofRequired"));
      return;
    }

    if (receiveMethod === "stcp" && !stcpPhoneNumber.trim()) {
      toast.error(t("completePay.stcpPhoneRequired"));
      return;
    }

    if (
      receiveMethod === "bank_transfer" &&
      (!bankName.trim() || !bankUserName.trim() || !bankIban.trim())
    ) {
      toast.error(t("completePay.bankDetailsRequired"));
      return;
    }

    setIsLoading(true);
    try {
      const payload: any = {
        id: transactionId,
        payment_method: receiveMethod,
        files: [
          {
            collection_name: "payment_proof",
            url: paymentProofFile.url,
          },
        ],
      };

      if (receiveMethod === "stcp") {
        payload.payment_method_details = {
          phone_number: stcpPhoneNumber.trim(),
        } satisfies StcpPaymentMethodDetails;
      }

      if (receiveMethod === "bank_transfer") {
        payload.payment_method_details = {
          bank_name: bankName.trim(),
          user_name: bankUserName.trim(),
          iban: bankIban.trim(),
        } satisfies BankTransferPaymentMethodDetails;
      }

      const response = await request(
        `/admin/market-transactions/complete-payment`,
        {
          method: "POST",
          body: payload,
        },
      );

      if (response.success) {
        toast.success(t("completePay.success"));
        setOpen(false);
        setStep(1);
        onPaymentCompleted?.();
      } else {
        toast.error(response.message || t("completePay.failure"));
      }
    } catch (error) {
      console.error(t("completePay.failure") + " : ", error);
      toast.error(t("completePay.error"));
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setReceiveMethod(paymentMethod || "cash");
    setStcpPhoneNumber(
      paymentMethodDetails?.phone_number ?? paymentMethodDetails?.phone ?? "",
    );
    setBankName("");
    setBankUserName("");
    setBankIban("");
    setCustomerName("");
    setPaidAmount(remainingAmount);
    setPaymentProofFile(undefined);
  };

  return (
    <CreateModal
      isOpen={open}
      setIsOpen={(val) => {
        const newVal = typeof val === "function" ? val(open) : val;
        setOpen(newVal);
        if (!newVal) resetForm();
      }}
      trigger={
        isControlled ? undefined : (
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3 text-xs bg-success-50 hover:bg-success-100 text-success-700 border-success-200"
          >
            {t("completePay.trigger")}
          </Button>
        )
      }
      contentProps={{
        className:
          "p-0 overflow-y-auto max-h-[90vh] min-w-[800px] no-scrollbar ",
      }}
    >
      <DialogHeader className="px-4 pt-4 pb-3 sm:px-5 sm:pt-5 sm:pb-3 border-b bg-linear-to-b from-white to-slate-50">
        <DialogTitle className="flex flex-col gap-1 text-slate-900 text-base sm:text-lg font-extrabold text-start items-start">
          <span className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-success-100 text-success-700">
              <Settings className="h-3.5 w-3.5" />
            </span>
            {step === 1
              ? t("completePayment.step1Title")
              : t("completePayment.step2Title")}
          </span>
          <span className="text-xs text-start sm:text-[13px] text-slate-500 font-medium leading-relaxed">
            {step === 1
              ? t("completePayment.step1Description")
              : t("completePayment.step2Description")}
          </span>
        </DialogTitle>
        <DialogDescription className="mt-1 flex items-center justify-start gap-1 text-xs sm:text-sm text-slate-600">
          <span className="font-medium">{t("completePayment.totalDue")}</span>
          <span className="inline-flex items-center font-extrabold text-success-700">
            {totalAmount}
            <SaudiRiyal className="ms-1 h-4 w-4" />
          </span>
        </DialogDescription>
      </DialogHeader>

      <div className="p-1 sm:p-2 space-y-2 sm:space-y-2">
        {step === 1 ? (
          <div className="w-full flex justify-center">
            <div className="flex flex-col md:flex-row-reverse gap-3 w-full ">
              {/* Left: Amounts breakdown */}
              <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 text-xs sm:text-sm  w-full">
                <div className="flex items-center justify-between py-2 border-b border-dashed border-slate-200">
                  <span className="text-slate-500 font-semibold">
                    {t("completePayment.remainingAmount")}
                  </span>
                  <span className="font-extrabold text-slate-900 flex gap-1 items-center justify-start">
                    {remainingAmount} <SaudiRiyal className="size-3.5" />
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-dashed border-slate-200">
                  <span className="text-slate-500 font-semibold">
                    {t("completePayment.atayaTax")} ({commissionPercentage}%)
                  </span>
                  <span className="font-semibold text-slate-900 flex gap-1 items-center justify-start">
                    {commissionAmount} <SaudiRiyal className="size-3.5" />
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-dashed border-slate-200">
                  <span className="text-slate-500 font-semibold">
                    {t("completePayment.tax")} ({taxPercentage}%)
                  </span>
                  <span className="font-semibold text-slate-900 flex gap-1 items-center justify-start">
                    {taxAmount} <SaudiRiyal className="size-3.5" />
                  </span>
                </div>
                <div className="mt-2 pt-2 flex items-center justify-between border-t border-slate-200">
                  <span className="text-slate-600 font-semibold">
                    {t("completePayment.totalRequired")}
                  </span>
                  <span className="font-extrabold text-success-700 flex gap-1 items-center justify-start">
                    {totalAmount} <SaudiRiyal className="size-3.5" />
                  </span>
                </div>
              </div>

              {/* Right: Alert + Badges */}
              <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 space-y-3  w-full">
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs sm:text-[13px] text-amber-800 leading-relaxed font-medium">
                  <span className="font-semibold">
                    {t("completePayment.after")}
                  </span>{" "}
                  {t("completePayment.afterInspectionNotice")}
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                  <span className="inline-flex items-center gap-2 rounded-full border border-success-200 bg-success-50 px-3 py-1 text-[11px] sm:text-xs font-bold text-success-800">
                    {t("completePayment.transactionNumber")} {uniqueId}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] sm:text-xs font-bold text-slate-700">
                    {t("completePayment.currentStatus")}
                    {statusLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap gap-2 mb-1">
              <span className="inline-flex items-center gap-2 rounded-full border border-success-200 bg-success-50 px-3 py-1 text-[11px] sm:text-xs font-bold text-success-800">
                {t("completePayment.requiredAmount")} {remainingAmount}{" "}
                <SaudiRiyal className="size-3.5" />
              </span>
              {customerName && (
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] sm:text-xs font-bold text-slate-700">
                  {t("completePayment.customer")} {customerName}
                </span>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label className="text-xs sm:text-[13px] font-semibold text-slate-500">
                  {t("completePayment.customerName")}
                </Label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="h-10 text-sm font-semibold"
                />
              </div>

              <div>
                <Label className="text-xs sm:text-[13px] font-semibold text-slate-500">
                  {t("completePayment.receiveMethod")}
                </Label>
                <select
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-success-200"
                  value={receiveMethod}
                  onChange={(e) =>
                    setReceiveMethod(e.target.value as PaymentMethod)
                  }
                >
                  <option value="cash">{t("completePayment.cash")}</option>
                  <option value="stcp">{t("completePayment.stcp")}</option>
                  <option value="bank_transfer">
                    {t("completePayment.bankTransfer")}
                  </option>
                </select>
              </div>

              {receiveMethod === "stcp" && (
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs sm:text-[13px] font-semibold text-slate-500 flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-camel" />
                    {t("completePayment.stcpPhone")}
                  </Label>
                  <PhoneInput
                    value={stcpPhoneNumber}
                    onChange={(val) => setStcpPhoneNumber(String(val))}
                    className="h-11"
                    international
                    defaultCountry="SA"
                  />
                </div>
              )}

              {receiveMethod === "bank_transfer" && (
                <>
                  <div>
                    <Label className="text-xs sm:text-[13px] font-semibold text-slate-500">
                      {t("completePayment.bankName")}
                    </Label>
                    <Input
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder={t("completePayment.exampleBank")}
                      className="h-10 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-[13px] font-semibold text-slate-500">
                      {t("completePayment.bankAccountName")}
                    </Label>
                    <Input
                      value={bankUserName}
                      onChange={(e) => setBankUserName(e.target.value)}
                      placeholder={t("completePayment.exampleName")}
                      className="h-10 text-sm font-semibold"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs sm:text-[13px] font-semibold text-slate-500">
                      {t("completePayment.iban")}
                    </Label>
                    <Input
                      value={bankIban}
                      onChange={(e) => setBankIban(e.target.value)}
                      placeholder="SA4420000001234567891234"
                      className="h-10 text-sm font-semibold text-left"
                      dir="ltr"
                    />
                  </div>
                </>
              )}

              <div className="sm:col-span-2">
                <Label className="text-xs sm:text-[13px] font-semibold text-slate-500">
                  {t("completePayment.attachProof")}
                </Label>
                <div className="mt-1 rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 p-2 sm:p-3">
                  <FileUpload
                    modelName="FinancialTransaction"
                    collection="payment_proof"
                    file={paymentProofFile}
                    setValue={setPaymentProofFile}
                    enableCrop={false}
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs sm:text-[13px] font-semibold text-slate-500">
                  {t("completePayment.paidAmount")}
                </Label>
                <Input
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="h-10 text-sm font-semibold"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <DialogFooter className="px-4 pb-4 pt-2 sm:px-5 sm:pb-5 sm:pt-3 border-t bg-white flex flex-col sm:flex-row gap-2 sm:gap-3">
        <Button
          variant="outline"
          onClick={() => {
            if (step === 2) {
              setStep(1);
            } else {
              setOpen(false);
              resetForm();
            }
          }}
          className="w-full sm:w-auto"
        >
          {step === 2 ? t("actions.back") : t("actions.cancel")}
        </Button>
        <Button
          onClick={() => (step === 1 ? setStep(2) : handleCompletePayment())}
          disabled={isLoading}
          className="w-full sm:w-auto bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-200"
        >
          {step === 1
            ? t("completePayment.continue")
            : isLoading
              ? t("completePay.loading")
              : t("completePayment.confirmPayment")}
        </Button>
      </DialogFooter>
    </CreateModal>
  );
};

export default CompletePaymentModal;
