import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { t } from "i18next";
import { request } from "@/CubeFetcher";
import CreateModal from "@/components/common/CreateModal";
import SelectWithSearch from "@/components/common/SelectWithSearch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "react-toastify";
import { parseMoneyValue } from "@/utils/money";
import { Meta } from "@/components/common/Pagination/types";
import FileUpload from "@/components/form/form-elements/FileInputExample";

type UserRow = {
  id: string;
  name: string | null;
  phone?: string;
  user_refund_method?: "bank_transfer" | "stcp" | "cash" | null;
};

type UsersData = {
  data: UserRow[];
  meta: Meta;
};

export default function CreatePaymentModal({
  onCreated,
}: {
  onCreated?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<
    "cash" | "bank_transfer" | "stcp"
  >("cash");
  const [paymentProof, setPaymentProof] = useState<{
    id?: string | number | null;
    url: string;
  } | null>(null);

  const queryClient = useQueryClient();

  const { data: usersRes, isLoading: isUsersLoading } = useQuery({
    queryKey: ["users", "select"],
    queryFn: () => request<UsersData>("/admin/users?per_page=100"),
    enabled: open,
  });

  const usersItems = useMemo(() => {
    const users = usersRes?.data?.data ?? [];
    return users.map((u) => ({
      id: u.id,
      name: u.phone ? `${u.name ?? "-"} (${u.phone})` : (u.name ?? "-"),
    }));
  }, [usersRes]);

  const selectedUser = useMemo(() => {
    const users = usersRes?.data?.data ?? [];
    return users.find((u) => u.id === userId) ?? null;
  }, [usersRes, userId]);

  useEffect(() => {
    if (!selectedUser) return;

    const methodFromUser = selectedUser.user_refund_method;
    if (methodFromUser === "bank_transfer" || methodFromUser === "stcp") {
      setPaymentMethod(methodFromUser);
    } else {
      setPaymentMethod("cash");
    }
  }, [selectedUser]);

  const mutation = useMutation({
    mutationFn: async () => {
      const parsedAmount = parseMoneyValue(amount);
      if (parsedAmount === undefined || parsedAmount <= 0) {
        toast.error(t("create.required"));
        throw new Error("Invalid payment amount");
      }
      return request("/admin/financial-transactions", {
        method: "POST",
        body: {
          user_id: userId,
          purpose: "payment",
          payment_method: paymentMethod,
          amount: parsedAmount,
          files: paymentProof?.url
            ? [{ collection_name: "payment_proof", url: paymentProof.url }]
            : undefined,
        },
      });
    },
    onSuccess: (res: any) => {
      if (res?.success) {
        toast.success(t("actions.added"));
        queryClient.invalidateQueries({ queryKey: ["financial-transactions"] });
        onCreated?.();
        setOpen(false);
        setUserId("");
        setAmount("");
        setPaymentMethod("cash");
        setPaymentProof(null);
      }
    },
  });

  const parsedAmount = parseMoneyValue(amount);
  const canSubmit =
    Boolean(userId) &&
    parsedAmount !== undefined &&
    parsedAmount > 0 &&
    Boolean(paymentProof?.url);

  return (
    <CreateModal
      isOpen={open}
      setIsOpen={setOpen}
      trigger={<Button>{t("financialTransactions.createPayment")}</Button>}
      contentProps={{ className: "max-w-xl" }}
    >
      <div className="p-3 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            {t("financialTransactions.createPayment")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("financialTransactions.createPaymentHint")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2 sm:col-span-2">
            <Label className="text-sm font-semibold text-gray-700">
              {t("financialTransactions.fields.user")}
            </Label>
            <SelectWithSearch
              placeholder={
                isUsersLoading
                  ? t("actions.loading")
                  : t("financialTransactions.fields.selectUser")
              }
              buttonClass="w-full bg-gray-50"
              value={userId}
              setValue={setUserId}
              items={usersItems}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700">
              {t("financialTransactions.fields.amount")}
            </Label>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={t("financialTransactions.fields.amountPlaceholder")}
              dir="ltr"
              inputMode="decimal"
              className="bg-gray-50"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700">
              {t("financialTransactions.fields.paymentMethod")}
            </Label>
            <Select
              value={paymentMethod}
              onValueChange={(v) =>
                setPaymentMethod(v as "cash" | "bank_transfer" | "stcp")
              }
              disabled={!userId}
            >
              <SelectTrigger className="w-full bg-gray-50">
                <SelectValue
                  placeholder={t("financialTransactions.fields.paymentMethod")}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">{t("recharge.cash")}</SelectItem>
                <SelectItem value="bank_transfer">
                  {t("recharge.bank_transfer")}
                </SelectItem>
                <SelectItem value="stcp">{t("recharge.stcp")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label className="text-sm font-semibold text-gray-700">
              {t("financialTransactions.fields.paymentProof")}
            </Label>
            <FileUpload
              modelName="FinancialTransaction"
              collection="payment_proof"
              file={paymentProof ?? undefined}
              setValue={(f: { id?: string | null; url: string }) =>
                setPaymentProof(f)
              }
              onDelete={() => setPaymentProof(null)}
              className="h-40"
            />
            {!paymentProof?.url ? (
              <p className="text-xs text-red-600">
                {t("financialTransactions.fields.paymentProofRequired")}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={() => setOpen(false)}
            disabled={mutation.isPending}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            onClick={() => mutation.mutate()}
            isLoading={mutation.isPending}
            disabled={!canSubmit || mutation.isPending}
          >
            {t("actions.save")}
          </Button>
        </div>
      </div>
    </CreateModal>
  );
}
