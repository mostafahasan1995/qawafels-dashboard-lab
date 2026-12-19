import * as React from "react";
import { format, parse, isValid } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { DateRange } from "react-day-picker";
import { useTranslation } from "react-i18next";

const DISPLAY_FORMAT = "yyyy-MM-dd";

interface DateRangeValue {
  from?: string;
  to?: string;
}

export function RangeDatePicker({
  value,
  onChange,
  className,
}: {
  value?: DateRangeValue;
  onChange?: (value: DateRangeValue | undefined) => void;
  className?: string;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);

  // Convert string values → DateRange
  const initialRange = React.useMemo<DateRange | undefined>(() => {
    if (!value?.from) return undefined;

    const from = parse(value.from, DISPLAY_FORMAT, new Date());
    const to = value.to
      ? parse(value.to, DISPLAY_FORMAT, new Date())
      : undefined;

    return {
      from: isValid(from) ? from : undefined,
      to: to && isValid(to) ? to : undefined,
    };
  }, [value]);

  const [range, setRange] = React.useState<DateRange | undefined>(initialRange);

  React.useEffect(() => {
    setRange(initialRange);
  }, [initialRange]);

  const handleSelect = (selected: DateRange | undefined) => {
    setRange(selected);

    if (!selected?.from) {
      onChange?.(undefined);
      return;
    }

    onChange?.({
      from: format(selected.from, DISPLAY_FORMAT),
      to: selected.to ? format(selected.to, DISPLAY_FORMAT) : undefined,
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "w-[280px] justify-start text-left font-medium",
            !range?.from && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {range?.from
            ? range.to
              ? `${format(range.from, DISPLAY_FORMAT)} - ${format(
                  range.to,
                  DISPLAY_FORMAT
                )}`
              : format(range.from, DISPLAY_FORMAT)
            : t("create.selectDate")}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="z-50 w-auto p-3 bg-white dark:bg-black shadow-lg rounded-md">
        <Calendar
          mode="range"
          selected={range}
          onSelect={handleSelect}
          numberOfMonths={2}
          fromYear={1900}
          toYear={2100}
          captionLayout="dropdown"
        />
      </PopoverContent>
    </Popover>
  );
}
