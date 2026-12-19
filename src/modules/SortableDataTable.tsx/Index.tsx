import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import React from "react";
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import { ChevronsUpDown } from "lucide-react";
import { t } from "i18next";
import { cn } from "@/lib/utils";
interface DataTableProps<Tdata, Tvalue> {
  data: Tdata[];
  columns: ColumnDef<Tdata, Tvalue>[];
  setData: React.Dispatch<React.SetStateAction<Tdata[]>>;
  className?: string;
  disabled?: boolean;
  /**
   * When set, only these rows are shown but drag-and-drop reorders within the full `data` array
   * using global indices (start + localIndex). Use for client-side pagination while keeping sort save correct.
   */
  visibleRange?: { start: number; end: number };
}
interface SortableRowProps {
  id: string;
  children: React.ReactNode;
  handle?: React.ReactNode;
  disabled?: boolean;
}

export function SortableRow({
  id,
  children,
  handle,
  disabled,
}: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    height: 10,
  };

  return (
    <TableRow ref={setNodeRef} style={style} className="bg-transparent ">
      {handle && !disabled
        ? React.cloneElement(handle as React.ReactElement, {
            ...attributes,
            ...listeners,
          })
        : null}
      {children}
    </TableRow>
  );
}

export default function SortableDataTable<Tdata, Tvalue>({
  data,
  columns,
  setData,
  className,
  disabled,
  visibleRange,
}: DataTableProps<Tdata, Tvalue>) {
  const tableData = React.useMemo(() => {
    if (!visibleRange) return data;
    const { start, end } = visibleRange;
    if (start >= data.length) return [];
    return data.slice(start, Math.min(end, data.length));
  }, [data, visibleRange]);

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const oldIndex = tableData.findIndex(
      (item: any) => String(item.id) === active.id,
    );
    const overIndex = tableData.findIndex(
      (item: any) => String(item.id) === over?.id,
    );
    if (active.id !== over.id && oldIndex !== -1 && overIndex !== -1) {
      const base = visibleRange?.start ?? 0;
      const globalOld = base + oldIndex;
      const globalOver = base + overIndex;
      setData((items) => {
        return arrayMove(items, globalOld, globalOver);
      });
    }
  };
  return (
    <div
      className={cn(
        "relative rounded-2xl overflow-x-auto ",
        "bg-white border border-gray-200/60",
        "shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08)]",
        "backdrop-blur-sm",
        className,
      )}
    >
      <Table className="w-full text-l overflow-hidden">
        <TableHeader className="bg-transparent">
          {table.getHeaderGroups().map((headergroup) => (
            <TableRow key={headergroup.id}>
              {!disabled && (
                <TableHead className="px-6 text-base font-semibold text-muted-foreground text-center"></TableHead>
              )}

              {headergroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="px-6 text-base font-semibold text-muted-foreground text-center"
                >
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody className="bg-transparent transition-colors h-14 text-center">
          <DndContext
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            onDragEnd={handleDragEnd}
          >
            {table.getRowModel().rows?.length ? (
              <SortableContext
                items={tableData.map((row: any) => String(row.id))}
                strategy={verticalListSortingStrategy}
              >
                {table.getRowModel().rows.map((row: any) => (
                  <SortableRow
                    id={String(row.original.id)}
                    key={row.original.id}
                    handle={
                      <div className="flex items-center justify-center">
                        <ChevronsUpDown className="cursor-grab mt-9 text-gray-500" />
                      </div>
                    }
                    disabled={disabled}
                  >
                    {row.getVisibleCells().map((cell: any) => (
                      <TableCell key={cell.id} className="px-6 py-4 text-sm ">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </SortableRow>
                ))}
              </SortableContext>
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-lg px-6 bg-transparent"
                >
                  {t("actions.noData")}
                </TableCell>
              </TableRow>
            )}
          </DndContext>
        </TableBody>
      </Table>
    </div>
  );
}
