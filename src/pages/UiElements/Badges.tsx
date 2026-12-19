import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import Badge from "../../components/ui/badge/Badge";
import { PlusIcon } from "../../icons";
import PageMeta from "../../components/common/PageMeta";
import ComponentCard from "../../components/common/ComponentCard";
import { useTranslation } from "react-i18next";

export default function Badges() {
  const { t } = useTranslation();
  return (
    <div>
      <PageMeta
        title="React.js Badges Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Badges Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle={t("Badges.title")} />
      <div className="space-y-5 sm:space-y-6">
        <ComponentCard title={t("Badges.lightBg")}>
          <div className="flex flex-wrap gap-4 sm:items-center sm:justify-center">
            {/* Light Variant */}
            <Badge variant="light" color="primary">
              {t("Badges.primary")}
            </Badge>
            <Badge variant="light" color="success">
              {t("Badges.success")}
            </Badge>{" "}
            <Badge variant="light" color="error">
              {t("Badges.error")}
            </Badge>{" "}
            <Badge variant="light" color="warning">
              {t("Badges.warning")}
            </Badge>{" "}
            <Badge variant="light" color="info">
              {t("Badges.info")}
            </Badge>
            <Badge variant="light" color="light">
              {t("Badges.light")}
            </Badge>
            <Badge variant="light" color="dark">
              {t("Badges.dark")}
            </Badge>
          </div>
        </ComponentCard>
        <ComponentCard title={t("Badges.solidBg")}>
          <div className="flex flex-wrap gap-4 sm:items-center sm:justify-center">
            {/* Light Variant */}
            <Badge variant="solid" color="primary">
              {t("Badges.primary")}
            </Badge>
            <Badge variant="solid" color="success">
              {t("Badges.success")}
            </Badge>{" "}
            <Badge variant="solid" color="error">
              {t("Badges.error")}
            </Badge>{" "}
            <Badge variant="solid" color="warning">
              {t("Badges.warning")}
            </Badge>{" "}
            <Badge variant="solid" color="info">
              {t("Badges.info")}
            </Badge>
            <Badge variant="solid" color="light">
              {t("Badges.light")}
            </Badge>
            <Badge variant="solid" color="dark">
              {t("Badges.dark")}
            </Badge>
          </div>
        </ComponentCard>
        <ComponentCard title={t("Badges.lightLeft")}>
          <div className="flex flex-wrap gap-4 sm:items-center sm:justify-center">
            <Badge variant="light" color="primary" startIcon={<PlusIcon />}>
              {t("Badges.primary")}
            </Badge>
            <Badge variant="light" color="success" startIcon={<PlusIcon />}>
              {t("Badges.success")}
            </Badge>{" "}
            <Badge variant="light" color="error" startIcon={<PlusIcon />}>
              {t("Badges.error")}
            </Badge>{" "}
            <Badge variant="light" color="warning" startIcon={<PlusIcon />}>
              {t("Badges.warning")}
            </Badge>{" "}
            <Badge variant="light" color="info" startIcon={<PlusIcon />}>
              {t("Badges.info")}
            </Badge>
            <Badge variant="light" color="light" startIcon={<PlusIcon />}>
              {t("Badges.light")}
            </Badge>
            <Badge variant="light" color="dark" startIcon={<PlusIcon />}>
              {t("Badges.dark")}
            </Badge>
          </div>
        </ComponentCard>
        <ComponentCard title={t("Badges.solidLeft")}>
          <div className="flex flex-wrap gap-4 sm:items-center sm:justify-center">
            <Badge variant="solid" color="primary" startIcon={<PlusIcon />}>
              {t("Badges.primary")}
            </Badge>
            <Badge variant="solid" color="success" startIcon={<PlusIcon />}>
              {t("Badges.success")}
            </Badge>{" "}
            <Badge variant="solid" color="error" startIcon={<PlusIcon />}>
              {t("Badges.error")}
            </Badge>{" "}
            <Badge variant="solid" color="warning" startIcon={<PlusIcon />}>
              {t("Badges.warning")}
            </Badge>{" "}
            <Badge variant="solid" color="info" startIcon={<PlusIcon />}>
              {t("Badges.info")}
            </Badge>
            <Badge variant="solid" color="light" startIcon={<PlusIcon />}>
              {t("Badges.light")}
            </Badge>
            <Badge variant="solid" color="dark" startIcon={<PlusIcon />}>
              {t("Badges.dark")}
            </Badge>
          </div>
        </ComponentCard>
        <ComponentCard title={t("Badges.lightRight")}>
          <div className="flex flex-wrap gap-4 sm:items-center sm:justify-center">
            <Badge variant="light" color="primary" endIcon={<PlusIcon />}>
              {t("Badges.primary")}
            </Badge>
            <Badge variant="light" color="success" endIcon={<PlusIcon />}>
              {t("Badges.success")}
            </Badge>{" "}
            <Badge variant="light" color="error" endIcon={<PlusIcon />}>
              {t("Badges.error")}
            </Badge>{" "}
            <Badge variant="light" color="warning" endIcon={<PlusIcon />}>
              {t("Badges.warning")}
            </Badge>{" "}
            <Badge variant="light" color="info" endIcon={<PlusIcon />}>
              {t("Badges.info")}
            </Badge>
            <Badge variant="light" color="light" endIcon={<PlusIcon />}>
              {t("Badges.light")}
            </Badge>
            <Badge variant="light" color="dark" endIcon={<PlusIcon />}>
              {t("Badges.dark")}
            </Badge>
          </div>
        </ComponentCard>
        <ComponentCard title={t("Badges.solidRight")}>
          <div className="flex flex-wrap gap-4 sm:items-center sm:justify-center">
            <Badge variant="solid" color="primary" endIcon={<PlusIcon />}>
              {t("Badges.primary")}
            </Badge>
            <Badge variant="solid" color="success" endIcon={<PlusIcon />}>
              {t("Badges.success")}
            </Badge>{" "}
            <Badge variant="solid" color="error" endIcon={<PlusIcon />}>
              {t("Badges.error")}
            </Badge>{" "}
            <Badge variant="solid" color="warning" endIcon={<PlusIcon />}>
              {t("Badges.warning")}
            </Badge>{" "}
            <Badge variant="solid" color="info" endIcon={<PlusIcon />}>
              {t("Badges.info")}
            </Badge>
            <Badge variant="solid" color="light" endIcon={<PlusIcon />}>
              {t("Badges.light")}
            </Badge>
            <Badge variant="solid" color="dark" endIcon={<PlusIcon />}>
              {t("Badges.dark")}
            </Badge>
          </div>
        </ComponentCard>
      </div>
    </div>
  );
}
