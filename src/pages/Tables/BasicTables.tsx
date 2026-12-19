import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import BasicTableOne from "../../components/tables/BasicTables/BasicTableOne";
import { useTranslation } from "react-i18next";

export default function BasicTables() {
  const { t } = useTranslation();
  return (
    <>
      <PageMeta
        title="React.js Basic Tables Dashboard | TailAdmin - Next.js Admin Dashboard Template"
        description="This is React.js Basic Tables Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle={t("form.basicTables.title")} />
      <div className="space-y-6">
        <ComponentCard title={t("form.basicTables.subTitle", { count: 1 })}>
          <BasicTableOne />
        </ComponentCard>
      </div>
    </>
  );
}
