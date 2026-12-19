import BanksDataTable from "@/components/banks/BanksDataTable";
import CreateBank from "@/components/banks/CreateBank";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "i18next";
import { useMemo, useState } from "react";

const Banks = () => {
  const lan = useMemo(() => localStorage.getItem("language") ?? "ar", []);
  const [search, setSearch] = useState("");

  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.banks")}`}</title>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 lg:p-6">
        <div className="flex items-center justify-between pt-5 px-6">
          <Label className="text-2xl font-extrabold">{t("banks.title")}</Label>
          <CreateBank />
        </div>

        <div className="mt-4 px-6">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("actions.search")}
            dir={lan === "ar" ? "rtl" : "ltr"}
            className="bg-white rounded-md px-3 py-2 w-full sm:w-[360px]"
          />
        </div>

        <div className="mt-4 border rounded-xl">
          <BanksDataTable search={search} />
        </div>
      </div>
    </>
  );
};

export default Banks;
