import { useState } from "react";
import ComponentCard from "../../common/ComponentCard";
import Input from "../input/InputField";
import Label from "../Label";
import { useTranslation } from "react-i18next";
export default function InputStates() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [emailTwo, setEmailTwo] = useState("");
  const [error, setError] = useState(false);

  // Simulate a validation check
  const validateEmail = (value: string) => {
    const isValidEmail =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value);
    setError(!isValidEmail);
    return isValidEmail;
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    validateEmail(value);
  };
  const handleEmailTwoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmailTwo(value);
    validateEmail(value);
  };
  return (
    <ComponentCard
      title={t("form.inputState.title")}
      desc={t("form.inputState.disc")}
    >
      <div className="space-y-5 sm:space-y-6">
        {/* Error Input */}
        <div>
          <Label>{t("form.inputState.email")}</Label>
          <Input
            type="email"
            value={email}
            error={error}
            onChange={handleEmailChange}
            placeholder={t("form.inputState.enterEmail")}
            hint={error ? t("form.inputState.hint") : ""}
          />
        </div>

        {/* Success Input */}
        <div>
          <Label>{t("form.inputState.email")}</Label>
          <Input
            type="email"
            value={emailTwo}
            success={!error}
            onChange={handleEmailTwoChange}
            placeholder={t("form.inputState.enterEmail")}
            hint={!error ? t("form.inputState.hintValid") : ""}
          />
        </div>

        {/* Disabled Input */}
        <div>
          <Label>{t("form.inputState.email")}</Label>
          <Input
            type="text"
            value="disabled@example.com"
            disabled={true}
            placeholder={t("form.inputState.disabled")}
          />
        </div>
      </div>
    </ComponentCard>
  );
}
