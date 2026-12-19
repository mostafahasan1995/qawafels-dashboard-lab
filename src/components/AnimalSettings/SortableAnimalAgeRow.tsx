import type { ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

export function SortableAnimalAgeRow({
  id,
  disabled,
  children,
}: {
  id: string;
  disabled?: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: !!disabled });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.88 : 1,
    zIndex: isDragging ? 2 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-stretch gap-2 touch-manipulation",
        isDragging && "shadow-md rounded-xl",
      )}
    >
      <button
        type="button"
        disabled={disabled}
        className={cn(
          "flex shrink-0 items-center justify-center self-center rounded-lg",
          "border border-gray-200 bg-white px-2 py-3 text-gray-600 shadow-sm",
          disabled
            ? "cursor-not-allowed opacity-50"
            : "cursor-grab active:cursor-grabbing hover:bg-gray-50",
        )}
        aria-label={t("banners.reorder.dragHandle")}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-5" />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
