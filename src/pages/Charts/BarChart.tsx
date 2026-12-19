import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import BarChartOne from "../../components/charts/bar/BarChartOne";
import PageMeta from "../../components/common/PageMeta";
import { useTranslation } from "react-i18next";

export default function BarChart() {
  const { t } = useTranslation();
  return (
    <div>
      <PageMeta
        title="React.js Chart Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Chart Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle={t("charts.barChart")} />
      <div className="space-y-6">
        <ComponentCard title={t("charts.barChartnum", { count: 1 })}>
          <BarChartOne />
        </ComponentCard>
      </div>
    </div>
  );
}
