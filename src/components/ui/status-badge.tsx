import { cn } from "../../lib/utils";

type StatusType =
  | "accepted"
  | "rejected"
  | "pending"
  | "sold"
  | "withdrawn"
  | "not_sold"
  | "unsold"
  | "skipped"
  | "upcoming"
  | "active"
  | "live"
  | "ended"
  | "rebid_requested";

interface StatusBadgeProps {
  status: StatusType | string;
  label: string;
  size?: "sm" | "md" | "lg";
  pulse?: boolean;
}

const statusStyles: Record<string, string> = {
  accepted:
    "bg-gradient-to-r from-brand-500 to-apache text-white shadow-brand-500/30",
  rejected:
    "bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-tia-maria/30",
  pending:
    "bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-900 shadow-amber-500/30",
  sold: "bg-gradient-to-r from-brand-500 to-apache text-white shadow-brand-500/30",
  withdrawn:
    "bg-gradient-to-r from-orange-400 to-amber-500 text-white shadow-orange-500/30",
  not_sold:
    "bg-gradient-to-r from-gray-400 to-slate-500 text-white shadow-gray-500/30",
  canceled:
    "bg-gradient-to-r from-gray-400 to-slate-500 text-white shadow-gray-500/30",
  upcoming:
    "bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-900 shadow-amber-500/30",
  active:
    "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/30",
  live: "bg-gradient-to-r from-red-600 to-tia-maria text-white shadow-tia-maria/30",
  ended:
    "bg-gradient-to-r from-gray-500 to-slate-600 text-white shadow-gray-500/30",
  completed:
    "bg-gradient-to-r from-brand-500 to-apache text-white shadow-brand-500/30",
  approved:
    "bg-gradient-to-r from-brand-500 to-apache text-white shadow-brand-500/30",
  rebid_requested:
    "bg-gradient-to-r from-azure to-azure-deep text-white shadow-azure-deep/30",
  unsold:
    "bg-gradient-to-r from-gray-400 to-slate-500 text-white shadow-gray-500/30",
  skipped:
    "bg-gradient-to-r from-apache to-camel text-white shadow-apache/30",
};

const sizeStyles = {
  sm: "px-3 py-1 text-xs",
  md: "px-4 py-1.5 text-sm",
  lg: "px-5 py-2 text-base",
};

export function StatusBadge({
  status,
  label,
  size = "md",
  pulse = false,
}: StatusBadgeProps) {
  const statusStyle = statusStyles[status] || statusStyles.pending;

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center gap-1.5",
        "font-semibold rounded-full",
        "shadow-lg transition-all duration-300",
        "hover:scale-105 hover:shadow-xl",
        "border border-white/20",
        statusStyle,
        sizeStyles[size],
      )}
    >
      {(status === "live" || status === "active" || pulse) && (
        <span className="relative flex h-2 w-2">
          <span
            className={cn(
              "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
              status === "live" ? "bg-white" : "bg-white/80",
            )}
          />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
        </span>
      )}
      {label}
    </span>
  );
}

export function AuctionStateBadge({
  state,
  label,
}: {
  state: "upcoming" | "active" | "live" | "ended" | "completed" | string;
  label: string;
}) {
  return <StatusBadge status={state} label={label} pulse={state === "live"} />;
}

export function AnimalStatusBadge({
  status,
  label,
}: {
  status:
    | "accepted"
    | "rejected"
    | "pending"
    | "sold"
    | "withdrawn"
    | "not_sold"
    | "completed"
    | string;
  label: string;
}) {
  return <StatusBadge status={status} label={label} />;
}
