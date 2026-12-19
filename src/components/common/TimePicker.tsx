import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "../ui/label";
import { useTranslation } from "react-i18next";

interface SimpleTimePickerProps {
  value?: string | null;
  onChange: (value: string) => void;
  removeSec?: boolean;
}

export function TimePicker({
  value,
  onChange,
  removeSec = false,
}: SimpleTimePickerProps) {
  const hours12 = Array.from({ length: 12 }, (_, i) =>
    String(i + 1).padStart(2, "0"),
  );
  const minutes = [...Array(60).keys()].map((m) => String(m).padStart(2, "0"));

  // parse incoming 24h value
  const [hour24Str = "00", minute = "00"] = value?.split(":") ?? [];
  const hour24 = Number(hour24Str);

  const period = hour24 >= 12 ? "PM" : "AM";
  let hour12Num = hour24 % 12;
  if (hour12Num === 0) hour12Num = 12;
  const hour12 = String(hour12Num).padStart(2, "0");

  const updateTime = (h12: string, m: string, p: string) => {
    let h = Number(h12) % 12;
    if (p === "PM") h += 12;

    const hh = String(h).padStart(2, "0");
    if (removeSec) onChange(`${hh}:${m}`);
    else onChange(`${hh}:${m}:00`);
  };

  const { t } = useTranslation();

  return (
    <div className="flex gap-2 w-full items-center">
      {/* Hour */}
      <Label>{t("time.hour")}</Label>
      <Select
        value={hour12}
        onValueChange={(h) => updateTime(h, minute, period)}
      >
        <SelectTrigger className="w-fit">
          <SelectValue placeholder={t("time.hour")} />
        </SelectTrigger>
        <SelectContent className="w-auto min-w-[60px]">
          {hours12.map((h) => (
            <SelectItem key={h} value={h}>
              {h}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Minute */}
      <Label>{t("time.min")}</Label>
      <Select
        value={minute}
        onValueChange={(m) => updateTime(hour12, m, period)}
      >
        <SelectTrigger className="w-fit">
          <SelectValue placeholder={t("time.min")} />
        </SelectTrigger>
        <SelectContent className="w-auto min-w-[60px]">
          {minutes.map((m) => (
            <SelectItem key={m} value={m}>
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* AM / PM */}
      <Select
        value={period}
        onValueChange={(p) => updateTime(hour12, minute, p)}
      >
        <SelectTrigger className="w-fit">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="w-auto min-w-[70px]">
          <SelectItem value="AM">AM</SelectItem>
          <SelectItem value="PM">PM</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
