import { cn } from "@/lib/utils";

export default function Spinner({
  size = "md",
  className,
}: {
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass =
    size === "xs"
      ? "h-3 w-3 border-2"
      : size === "sm"
      ? "h-4 w-4 border-2"
      : size === "lg"
      ? "h-6 w-6 border-[3px]"
      : "h-5 w-5 border-2";

  return (
    <span
      aria-label="loading"
      role="status"
      className={cn(
        "inline-block animate-spin rounded-full border-muted border-t-brand-500",
        sizeClass,
        className
      )}
    />
  );
}
