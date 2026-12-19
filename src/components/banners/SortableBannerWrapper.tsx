import type { ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

export function SortableBannerWrapper({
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
      className={cn("relative touch-manipulation", isDragging && "shadow-lg")}
    >
      {!disabled && (
        <button
          type="button"
          className={cn(
            "absolute top-2 z-10 flex size-9 items-center justify-center rounded-lg",
            "border border-gray-200 bg-white/90 text-gray-600 shadow-sm",
            "cursor-grab active:cursor-grabbing hover:bg-white",
            "start-2",
          )}
          aria-label={t("banners.reorder.dragHandle")}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-5" />
        </button>
      )}
      <div className={cn(!disabled && "ps-10")}>{children}</div>
    </div>
  );
}
