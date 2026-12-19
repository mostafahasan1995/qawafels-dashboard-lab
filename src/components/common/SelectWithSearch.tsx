import React from "react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { ChevronDown, Loader2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import { ScrollArea } from "../ui/scroll-area";

interface SelectWithSearchProps {
  items:
    | {
        id: string | number;
        name: string;
      }[]
    | [];
  placeholder?: string;
  className?: string;
  setValue: (value: string) => void;
  value?: string;
  isLoading?: boolean;
  buttonClass?: string;
}

export default function SelectWithSearch({
  items,
  placeholder,
  setValue,
  value,
  isLoading,
  buttonClass,
}: SelectWithSearchProps) {
  const lan = localStorage.getItem("language") === "ar" ? "rtl" : "ltr";
  const { t } = useTranslation();
  const selectedItem = items.find((item) => String(item.id) === String(value));
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          className={cn(
            "flex items-center justify-between text-sm font-normal text-gray-800 hover:bg-gray-100 bg-gray-100",
            buttonClass,
          )}
        >
          {selectedItem?.name ?? placeholder ?? t("actions.select")}
          <ChevronDown
            className={cn(
              "size-4 transition-transform duration-200 ease-in-out text-gray-300",
              isOpen && "rotate-180",
            )}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn("max-w-md min-w-fit p-2 z-9999999999 overflow-y-auto")}
        dir={lan}
      >
        <Command>
          <CommandInput placeholder={t("actions.search")} />
          {isLoading ? (
            <div className="h-16 w-full flex items-center justify-center">
              <Loader2 className="size-4 animate-spin text-gray-600" />
            </div>
          ) : (
            <CommandList>
              <ScrollArea className="max-h-72 h-auto"></ScrollArea>
              <CommandEmpty>{t("actions.noData")}.</CommandEmpty>
              <CommandGroup>
                {items
                  .filter((x) => x.id)
                  .map((item) => (
                    <CommandItem
                      key={String(item.id)}
                      value={String(item.id)}
                      onSelect={() => {
                        setValue(String(item.id));
                        setIsOpen(false);
                      }}
                    >
                      {item.name}
                    </CommandItem>
                  ))}
              </CommandGroup>
            </CommandList>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );

  // return (
  //   <Select
  //     open={open}
  //     onOpenChange={(isOpen) => {
  //       setOpen(isOpen);
  //       if (!isOpen) {
  //         setSearch("");
  //       }
  //     }}
  //     onValueChange={(newValue) => {
  //       // Ensure only single value is set, not multiple concatenated values
  //       if (newValue) {
  //         // Split by common separators and take first value if multiple found
  //         const cleanValue = String(newValue).split(/[,|&]/)[0].trim();
  //         setValue(cleanValue);
  //       }
  //     }}
  //     value={value ? String(value).split(/[,|&]/)[0].trim() : value}
  //     dir={lan === "ar" ? "rtl" : "ltr"}
  //   >
  //     {trigger}

  //     <SelectContent className={cn("p-0 relative", className)} side="top">
  //       <div className="sticky top-0 z-20 bg-white p-2">
  //         <Input
  //           placeholder={placeholder ?? t("actions.search")}
  //           value={search}
  //           onChange={(e) => {
  //             e.preventDefault();
  //             setSearch(e.target.value);
  //           }}
  //           autoFocus
  //           onKeyDown={(e) => e.stopPropagation()}
  //         />
  //       </div>
  //       {isLoading ? (
  //         <div className="mt-2 max-h-60 overflow-auto flex items-center justify-center ">
  //           <Loader2 className="size-4 animate-spin m-5" />
  //         </div>
  //       ) : (
  //         <div className="mt-2 max-h-60 overflow-auto">
  //           {filtered.length > 0 ? (
  //             filtered.map((item) => (
  //               <SelectItem value={String(item.id)} key={item.id}>
  //                 {item.name}
  //               </SelectItem>
  //             ))
  //           ) : (
  //             <div className="text-sm text-muted-foreground p-2 text-center">
  //               {t("actions.noData")}
  //             </div>
  //           )}
  //         </div>
  //       )}
  //     </SelectContent>
  //   </Select>
  // );
}
