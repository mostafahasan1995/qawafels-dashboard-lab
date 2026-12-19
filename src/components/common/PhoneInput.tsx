import { CheckIcon, ChevronsUpDown } from "lucide-react";

import * as React from "react";

import * as RPNInput from "react-phone-number-input";

import en from "react-phone-number-input/locale/en";
import ar from "react-phone-number-input/locale/ar";

import flags from "react-phone-number-input/flags";

import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { ScrollArea } from "../ui/scroll-area";
import { t } from "i18next";

type PhoneInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value"
> &
  Omit<RPNInput.Props<typeof RPNInput.default>, "onChange"> & {
    onChange?: React.Dispatch<string>;
  };

const PhoneInput: React.ForwardRefExoticComponent<PhoneInputProps> =
  React.forwardRef<React.ElementRef<typeof RPNInput.default>, PhoneInputProps>(
    ({ className, onChange, defaultCountry, ...props }, ref) => {
      const labels = localStorage.getItem("language") === "ar" ? ar : en;
      return (
        <RPNInput.default
          ref={ref}
          className={cn("flex flex-row  rtl:flex-row-reverse", className)}
          flagComponent={FlagComponent}
          countrySelectComponent={CountrySelect}
          inputComponent={InputComponent}
          defaultCountry={defaultCountry ?? "SA"}
          smartCaret={false}
          labels={labels ? labels : ar}
          onChange={(value) => onChange?.(value?.toString() || "")}
          {...props}
        />
      );
    },
  );
PhoneInput.displayName = "PhoneInput";

const InputComponent = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<"input">
>(({ className, ...props }, ref) => (
  <input
    className={cn(
      "rounded-r-lg rounded-l-none py-0.5 w-full  p-2.5 bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20 focus:border-camel focus:ring-1 focus:ring-apache/50 outline-none",
      className,
    )}
    {...props}
    ref={ref}
  />
));
InputComponent.displayName = "InputComponent";

type CountrySelectOption = { label: string; value: RPNInput.Country };

type CountrySelectProps = {
  disabled?: boolean;
  value: RPNInput.Country;
  onChange: React.Dispatch<RPNInput.Country>;
  options: CountrySelectOption[];
};

const CountrySelect = ({
  disabled,
  value,
  onChange,
  options,
}: CountrySelectProps) => {
  const handleSelect = React.useCallback(
    (country: RPNInput.Country) => {
      onChange(country);
    },
    [onChange],
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant={"outline"}
          className={cn(
            "flex rtl:flex-row-reverse gap-1 rounded-r-none rounded-l-lg px-3  h-full",
          )}
          disabled={disabled}
        >
          <FlagComponent
            country={value}
            countryName={value}
            className="bg-foreground/20 flex h-4 w-6 overflow-hidden rounded-sm "
          />
          <ChevronsUpDown
            className={cn(
              "-mr-2 h-4 w-4 opacity-50",
              disabled ? "hidden" : "opacity-100",
            )}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="max-w-md p-0 z-9999999999">
        <Command>
          <CommandInput placeholder={t("actions.search")} />
          <CommandList>
            <ScrollArea className="max-h-72 h-auto">
              <CommandEmpty>{t("actions.noData")}.</CommandEmpty>
              <CommandGroup>
                {options
                  .filter((x) => x.value)
                  .map((option) => (
                    <CommandItem
                      className="gap-2"
                      key={option.value}
                      onSelect={() => handleSelect(option.value)}
                    >
                      <FlagComponent
                        country={option.value}
                        countryName={option.label}
                        className="flex gap-1 rounded-r-none rounded-l-lg px-3  h-full"
                      />
                      <span className="flex-1 text-sm">{option.label}</span>
                      {option.value && (
                        <span className="text-foreground/50 text-sm">
                          {`+${RPNInput.getCountryCallingCode(option.value)}`}
                        </span>
                      )}
                      <CheckIcon
                        className={cn(
                          "ml-auto h-4 w-4",
                          option.value === value ? "opacity-100" : "opacity-0",
                        )}
                      />
                    </CommandItem>
                  ))}
              </CommandGroup>
            </ScrollArea>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

const FlagComponent = ({
  country,
  countryName,
  className = "",
}: RPNInput.FlagProps & { className?: string }) => {
  const Flag = flags[country];

  return (
    <span className={className}>{Flag && <Flag title={countryName} />}</span>
  );
};
FlagComponent.displayName = "FlagComponent";

export { PhoneInput };
