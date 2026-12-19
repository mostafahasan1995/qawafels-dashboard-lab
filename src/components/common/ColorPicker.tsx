"use client";

import * as React from "react";

import { HexColorPicker, HexColorInput } from "react-colorful";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";

interface ColorPickerProps {
  color: string;
  setColor: (color: string) => void;
  className?: string;
  children?: React.ReactNode;
}
export default function ColorPicker({
  color,
  setColor,
  className,
  children,
}: ColorPickerProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children ? (
          children
        ) : (
          <Button variant="outline" className="flex items-center gap-2">
            <div
              className="w-5 h-5 rounded-full border"
              style={{ backgroundColor: color }}
            />
          </Button>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        className={cn(`p-3 w-56 flex flex-col gap-3`, className)}
      >
        <HexColorPicker color={color} onChange={setColor} />{" "}
        <HexColorInput
          color={color}
          prefixed
          onChange={setColor}
          className="px-3 py-2 w-full rounded-xl bg-gray-100 dark:bg-black/30 text-gray-800 dark:text-white border border-white/20"
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
