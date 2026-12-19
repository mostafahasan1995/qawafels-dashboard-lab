import { useState } from "react";
import ComponentCard from "../../common/ComponentCard";
import Label from "../Label";
import Select from "../Select";
import MultiSelect from "../MultiSelect";
import { useTranslation } from "react-i18next";

export default function SelectInputs() {
  const { t } = useTranslation();
  const options = [
    { value: "marketing", label: t("form.defaultInputs.Marketing") },
    { value: "template", label: t("form.defaultInputs.Template") },
    { value: "development", label: t("form.defaultInputs.Development") },
  ];
  const handleSelectChange = (value: string) => {
    console.log("Selected value:", value);
  };
  const [selectedValues, setSelectedValues] = useState<string[]>([]);

  const multiOptions = [
    {
      value: "1",
      text: t("form.selectIputs.Option", { count: 1 }),
      selected: false,
    },
    {
      value: "2",
      text: t("form.selectIputs.Option", { count: 2 }),
      selected: false,
    },
    {
      value: "3",
      text: t("form.selectIputs.Option", { count: 3 }),
      selected: false,
    },
    {
      value: "4",
      text: t("form.selectIputs.Option", { count: 4 }),
      selected: false,
    },
    {
      value: "5",
      text: t("form.selectIputs.Option", { count: 5 }),
      selected: false,
    },
  ];
  return (
    <ComponentCard title={t("form.selectIputs.title")}>
      <div className="space-y-6">
        <div>
          <Label>{t("form.selectIputs.selectInput")}</Label>
          <Select
            options={options}
            placeholder={t("form.selectIputs.selectOption")}
            onChange={handleSelectChange}
            className="dark:bg-dark-900"
          />
        </div>
        <div>
          <MultiSelect
            label={t("form.selectIputs.multiSelect")}
            options={multiOptions}
            defaultSelected={["1", "3"]}
            onChange={(values) => setSelectedValues(values)}
          />
          <p className="sr-only">
            {t("form.selectIputs.selectedValues")}: {selectedValues.join(", ")}
          </p>
        </div>
      </div>
    </ComponentCard>
  );
}
