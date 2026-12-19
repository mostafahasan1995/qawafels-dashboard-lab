import { useMemo, useState } from "react";
import DataTable from "../../modules/dataTable";
import EditRefundStatus from "@/components/Refunds/EditStatus";
import { t } from "i18next";
import AddDeposite from "@/components/Refunds/AddDeposite";
import PaymentMethodDetailsCard from "../market-transactions/paymentMethodDetails";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { walletRefundRequests } from "./walletRefundRequests";

const parseMoney = (value: string): number => {
  const cleaned = (value ?? "").toString().replace(/[^0-9.]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
};

const formatSar = (value: number, original: string): string => {
  const v = Math.max(0, value);
  if ((original ?? "").toUpperCase().includes("SAR")) return `SAR ${v}`;
  return `${v}`;
};

const Refunds = () => {
  const navigate = useNavigate();
  const [refundRequests, setRefundRequests] = useState(walletRefundRequests);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return refundRequests;

    return refundRequests.filter((r) => {
      const haystack = [
        r.id,
        r.client,
        r.currentBalance,
        r.requestedAmount,
        r.refundMethod,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [refundRequests, search]);

  const lastFive = useMemo(() => filtered.slice(0, 5), [filtered]);
  const details = {
    id: "019b4a4a-6388-73bf-b820-e683a64ef064",
    name: "Emirates NBD Saudi Arabia",
    account_holder_name: "Qawafel Company",
    account_number: "0000000000",
    iban: "SA00 0000 0000 0000 0000 0000",
  };
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.refund")}`}</title>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">{t("refunds.title")}</h2>
          <div className="flex items-center gap-3">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("actions.search")}
              className="bg-white rounded-md px-3 py-2 w-64"
            />
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => navigate("/wallet/refunds/all")}
            >
              {t("actions.showAll")}
            </Button>
          </div>
        </div>

        <div className="mt-4  bg-white  border rounded-xl">
          <DataTable
            columns={[
              {
                accessorKey: "id",
                header: "#",
              },
              {
                accessorKey: "client",
                header: t("refunds.client"),
              },
              {
                accessorKey: "currentBalance",
                header: t("refunds.wallet"),
              },
              {
                accessorKey: "requestedAmount",
                header: t("refunds.req"),
              },
              {
                accessorKey: "refundMethod",
                header: t("refunds.method"),
                cell: ({ row }) => (
                  <PaymentMethodDetailsCard
                    details={details}
                    method={row.original.refundMethod}
                  />
                ),
              },
              {
                accessorKey: "actions",
                header: t("actions.title"),
                cell: ({ row }) => {
                  const maxAmount = parseMoney(row.original.requestedAmount);
                  return (
                    <div className="flex items-center justify-center space-x-3">
                      <EditRefundStatus />
                      <AddDeposite
                        maxAmount={maxAmount}
                        onPaid={(paid) => {
                          const next = Math.max(0, maxAmount - paid);
                          setRefundRequests((prev) =>
                            prev.map((r) =>
                              r.id === row.original.id
                                ? {
                                    ...r,
                                    requestedAmount: formatSar(
                                      next,
                                      row.original.requestedAmount,
                                    ),
                                  }
                                : r,
                            ),
                          );
                        }}
                      />
                    </div>
                  );
                },
              },
            ]}
            data={lastFive}
          />
        </div>
      </div>
    </>
  );
};
export default Refunds;
