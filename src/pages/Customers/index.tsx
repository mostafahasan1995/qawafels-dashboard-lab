import { useState } from "react";
import CreateCustomer from "@/components/customers/CreateCustomer";
import CustomersDataTable from "@/components/customers/CustomersTable";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { t } from "i18next";
import { cn } from "@/lib/utils";

type Tab = "active" | "archived";

const Customers = () => {
  const [activeTab, setActiveTab] = useState<Tab>("active");

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.customers")}`}</title>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6">
        <div className="flex items-center justify-between pt-5 px-6">
          <Label className="text-2xl font-extrabold">{t("users.title")}</Label>
          <CreateCustomer />
        </div>

        <div className="mt-6 px-6">
          <div className="flex gap-2 border-b border-gray-200">
            <Button
              variant="ghost"
              onClick={() => setActiveTab("active")}
              className={cn(
                "rounded-none border-b-2 border-transparent pb-2 text-sm font-medium",
                activeTab === "active" &&
                  "border-brand-500 text-success-700",
              )}
            >
              الحسابات النشطة
            </Button>
            <Button
              variant="ghost"
              onClick={() => setActiveTab("archived")}
              className={cn(
                "rounded-none border-b-2 border-transparent pb-2 text-sm font-medium",
                activeTab === "archived" &&
                  "border-brand-500 text-success-700",
              )}
            >
              الحسابات المتوقفة
            </Button>
          </div>
        </div>

        <div className="mt-4 space-y-6">
          <CustomersDataTable isArchived={activeTab === "archived"} />
        </div>
      </div>
    </>
  );
};

export default Customers;
