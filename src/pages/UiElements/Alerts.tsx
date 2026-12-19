import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import Alert from "../../components/ui/alert/Alert";
import PageMeta from "../../components/common/PageMeta";
import { useTranslation } from "react-i18next";

export default function Alerts() {
  const { t } = useTranslation();
  return (
    <>
      <PageMeta
        title="React.js Alerts Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Alerts Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle={t("alerts.title")} />
      <div className="space-y-5 sm:space-y-6">
        <ComponentCard title={t("alerts.success")}>
          <Alert
            variant="success"
            title={t("alerts.successTitle")}
            message={t("alerts.message")}
            showLink={true}
            linkHref="/"
            linkText={t("alerts.learnMore")}
          />
          <Alert
            variant="success"
            title={t("alerts.successTitle")}
            message={t("alerts.message")}
            showLink={false}
          />
        </ComponentCard>
        <ComponentCard title={t("alerts.warning")}>
          <Alert
            variant="warning"
            title={t("alerts.warningTitle")}
            message={t("alerts.message")}
            showLink={true}
            linkHref="/"
            linkText={t("alerts.learnMore")}
          />
          <Alert
            variant="warning"
            title={t("alerts.warningTitle")}
            message={t("alerts.message")}
            showLink={false}
          />
        </ComponentCard>{" "}
        <ComponentCard title={t("alerts.error")}>
          <Alert
            variant="error"
            title={t("alerts.errorTitle")}
            message={t("alerts.message")}
            showLink={true}
            linkHref="/"
            linkText={t("alerts.learnMore")}
          />
          <Alert
            variant="error"
            title={t("alerts.errorTitle")}
            message={t("alerts.message")}
            showLink={false}
          />
        </ComponentCard>{" "}
        <ComponentCard title={t("alerts.info")}>
          <Alert
            variant="info"
            title={t("alerts.infoTitle")}
            message={t("alerts.message")}
            showLink={true}
            linkHref="/"
            linkText={t("alerts.learnMore")}
          />
          <Alert
            variant="info"
            title={t("alerts.infoTitle")}
            message={t("alerts.message")}
            showLink={false}
          />
        </ComponentCard>
      </div>
    </>
  );
}
