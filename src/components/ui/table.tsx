import * as React from "react";

import { cn } from "../../lib/utils";

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto md:overflow-x-visible"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-sm min-w-full", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "[&_tr]:border-b-0 sticky top-0 z-10",
        "bg-gradient-to-b from-white to-gray-50/50",
        className,
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn(
        "[&_tr:last-child]:border-0",
        "[&_tr:nth-child(even)]:bg-gray-50/30",
        "divide-y divide-gray-100",
        className,
      )}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-muted/50 border-t font-medium [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "group border-b border-gray-100 transition-all duration-300 ease-out",
        "hover:bg-gradient-to-l hover:from-success-50/80 hover:via-white hover:to-white",
        "hover:shadow-[0_2px_12px_-3px_rgba(16,185,129,0.15)]",
        "hover:border-success-200/60 hover:scale-[1.002]",
        "data-[state=selected]:bg-success-50 data-[state=selected]:border-success-300",
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-14 px-4 text-right align-middle font-semibold whitespace-nowrap",
        "text-gray-600 text-sm tracking-wide",
        "bg-gradient-to-b from-gray-50/80 to-gray-100/50",
        "border-b-2 border-gray-200/80",
        "first:rounded-tr-xl last:rounded-tl-xl",
        "[&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-4 align-middle whitespace-nowrap",
        "text-gray-700 text-sm",
        "transition-colors duration-200",
        "group-hover:text-gray-900",
        "[&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-muted-foreground mt-4 text-sm", className)}
      {...props}
    />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};
