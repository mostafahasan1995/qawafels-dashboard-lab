import { useTranslation } from "react-i18next";
import ComponentCard from "../../common/ComponentCard";
import Switch from "../switch/Switch";

export default function ToggleSwitch() {
  const handleSwitchChange = (checked: boolean) => {
    console.log("Switch is now:", checked ? "ON" : "OFF");
  };
  const { t } = useTranslation();
  return (
    <ComponentCard title={t("form.toggleSwitch.title")}>
      <div className="flex gap-4">
        <Switch
          label={t("form.toggleSwitch.default")}
          defaultChecked={true}
          onChange={handleSwitchChange}
        />
        <Switch
          label={t("form.toggleSwitch.checked")}
          defaultChecked={true}
          onChange={handleSwitchChange}
        />
        <Switch label={t("form.toggleSwitch.disabled")} disabled={true} />
      </div>{" "}
      <div className="flex gap-4">
        <Switch
          label={t("form.toggleSwitch.default")}
          defaultChecked={true}
          onChange={handleSwitchChange}
          color="gray"
        />
        <Switch
          label={t("form.toggleSwitch.checked")}
          defaultChecked={true}
          onChange={handleSwitchChange}
          color="gray"
        />
        <Switch
          label={t("form.toggleSwitch.disabled")}
          disabled={true}
          color="gray"
        />
      </div>
    </ComponentCard>
  );
}
