import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ResponsiveImage from "../../components/ui/images/ResponsiveImage";
import TwoColumnImageGrid from "../../components/ui/images/TwoColumnImageGrid";
import ThreeColumnImageGrid from "../../components/ui/images/ThreeColumnImageGrid";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import { useTranslation } from "react-i18next";

export default function Images() {
  const { t } = useTranslation();
  return (
    <>
      <PageMeta
        title="React.js Images Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Images page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle={t("images.title")} />
      <div className="space-y-5 sm:space-y-6">
        <ComponentCard title={t("images.responsive")}>
          <ResponsiveImage />
        </ComponentCard>
        <ComponentCard title={t("images.twoGrid")}>
          <TwoColumnImageGrid />
        </ComponentCard>
        <ComponentCard title={t("images.threeGrid")}>
          <ThreeColumnImageGrid />
        </ComponentCard>
      </div>
    </>
  );
}
