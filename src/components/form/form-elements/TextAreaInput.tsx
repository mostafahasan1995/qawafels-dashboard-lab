import { useState } from "react";
import ComponentCard from "../../common/ComponentCard";
import TextArea from "../input/TextArea";
import Label from "../Label";
import { useTranslation } from "react-i18next";

export default function TextAreaInput() {
  const [message, setMessage] = useState("");
  const [messageTwo, setMessageTwo] = useState("");
  const { t } = useTranslation();

  return (
    <ComponentCard title={t("form.textArea.title")}>
      <div className="space-y-6">
        {/* Default TextArea */}
        <div>
          <Label>{t("form.textArea.description")}</Label>
          <TextArea
            value={message}
            onChange={(value) => setMessage(value)}
            rows={6}
            placeholder={t("form.textArea.placeholder")}
          />
        </div>

        {/* Disabled TextArea */}
        <div>
          <Label>{t("form.textArea.description")}</Label>
          <TextArea
            rows={6}
            disabled
            placeholder={t("form.textArea.placeholder")}
          />
        </div>

        {/* Error TextArea */}
        <div>
          <Label>{t("form.textArea.description")}</Label>
          <TextArea
            rows={6}
            value={messageTwo}
            error
            onChange={(value) => setMessageTwo(value)}
            hint={t("form.textArea.hint")}
            placeholder={t("form.textArea.placeholder")}
          />
        </div>
      </div>
    </ComponentCard>
  );
}
