import * as React from "react";
import { format, parse, isValid } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { useTranslation } from "react-i18next";

const DISPLAY_FORMAT = "yyyy-MM-dd";

export function DatePicker({
  value: valueProp,
  onChange,
  dates = "all",
  className,
}: {
  value?: string | null;
  onChange?: React.Dispatch<React.SetStateAction<string | undefined>>;
  dates?: "before" | "after" | "all";
  className?: string;
}) {
  // Parse only if value is valid
  const initialDate = React.useMemo(() => {
    const parsedDate =
      valueProp && typeof valueProp === "string"
        ? parse(valueProp, DISPLAY_FORMAT, new Date())
        : undefined;

    return parsedDate && isValid(parsedDate) ? parsedDate : undefined;
  }, [valueProp]);

  const [date, setDate] = React.useState<Date | undefined>(initialDate);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setDate(initialDate);
  }, [initialDate]);

  const handleSelect = (d: Date | undefined) => {
    if (!d || !isValid(d)) {
      setDate(undefined);
      onChange?.(undefined);
      setOpen(false);
      return;
    }

    setDate(d);
    onChange?.(format(d, DISPLAY_FORMAT));
    setOpen(false);
  };
  const { t } = useTranslation();
  const today = React.useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "w-[250px] justify-start text-left font-medium",
            !date && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="h-4 w-4 mr-2" />
          {date ? format(date, DISPLAY_FORMAT) : t("create.selectDate")}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="z-99999999 w-[300px] p-3 bg-white dark:bg-black shadow-lg rounded-md">
        <Calendar
          mode="single"
          selected={date}
          onSelect={handleSelect}
          disabled={(d) => {
            if (dates === "before") {
              return d > today;
            }

            if (dates === "after") {
              return d < today;
            }

            return false;
          }}
          fromYear={1900}
          toYear={2100}
          captionLayout="dropdown"
        />
      </PopoverContent>
    </Popover>
  );
}
