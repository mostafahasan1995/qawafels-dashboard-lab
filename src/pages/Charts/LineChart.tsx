import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import LineChartOne from "../../components/charts/line/LineChartOne";
import PageMeta from "../../components/common/PageMeta";
import { useTranslation } from "react-i18next";

export default function LineChart() {
  const { t } = useTranslation();
  return (
    <>
      <PageMeta
        title="React.js Chart Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Chart Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle={t("charts.lineChart")} />
      <div className="space-y-6">
        <ComponentCard title={t("charts.lineChartnum", { count: 1 })}>
          <LineChartOne />
        </ComponentCard>
      </div>
    </>
  );
}
