import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface DataTableProps<Tdata, Tvalue> {
  data: Tdata[];
  className?: string;
  columns: ColumnDef<Tdata, Tvalue>[];
  headerClassName?: string;
  isLoading?: boolean;
}

export default function DataTable<Tdata, Tvalue>({
  data,
  columns,
  className,
  headerClassName,
  isLoading = false,
}: DataTableProps<Tdata, Tvalue>) {
  const { t } = useTranslation();

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const rows = table.getRowModel().rows;
  const leafColumns = table.getAllLeafColumns();

  /* ---------- build transposed mobile data ---------- */
  const transposed = leafColumns.map((column) => {
    const header =
      typeof column.columnDef.header === "function"
        ? column.id
        : column.columnDef.header;

    const values = rows.map((row) => {
      const cell = row.getVisibleCells().find((c) => c.column.id === column.id);
      if (!cell) return null;
      return flexRender(cell.column.columnDef.cell, cell.getContext());
    });

    return { header, values };
  });

  /* ---------- skeleton loader ---------- */
  const renderSkeleton = () => (
    <motion.div
      initial={{ opacity: 0.5, scale: 0.95 }}
      animate={{
        opacity: [0.5, 0.7, 0.5],
        backgroundPosition: ["-200% 0", "200% 0"],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        repeatType: "loop",
        ease: "linear",
      }}
      className="h-6 sm:min-w-full min-w-30 rounded-lg bg-linear-to-r from-gray-100 via-gray-200 to-gray-100 bg-size-[200%_100%]"
    />
  );

  /* ---------- motion variants for row animation ---------- */
  const rowVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.05, duration: 0.3 },
    }),
  };

  return (
    <div
      className={cn(
        "relative rounded-2xl",
        "bg-white border border-gray-200/60 ",
        "shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08)]",
        className,
      )}
    >
      {/* ================= Desktop ================= */}
      <div
        className={cn(
          "hidden sm:block",
          "relative",
          "scroll-auto overflow-x-auto",
        )}
      >
        <Table className="w-max min-w-full overflow-hidden">
          <TableHeader>
            {table.getHeaderGroups().map((headergroup) => (
              <TableRow key={headergroup.id}>
                {headergroup.headers.map((header) => (
                  <TableHead key={header.id} className={headerClassName}>
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, rowIdx) => (
                <TableRow key={rowIdx}>
                  {leafColumns.map((_, colIdx) => (
                    <TableCell key={colIdx}>{renderSkeleton()}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length ? (
              rows.map((row, index) => (
                <motion.tr
                  key={row.id}
                  custom={index}
                  initial="hidden"
                  animate="visible"
                  variants={rowVariants}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </motion.tr>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-32 text-center"
                >
                  {t("actions.noData")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ================= Mobile (transposed) ================= */}
      <div className="sm:hidden overflow-x-auto">
        <Table className="w-full">
          <TableBody>
            {isLoading ? (
              leafColumns.map((column, i) => (
                <TableRow key={i}>
                  <TableCell className="font-semibold whitespace-nowrap border-x border-gray-200">
                    {column.columnDef.header as string}
                  </TableCell>

                  {Array.from({ length: 3 }).map((_, idx) => (
                    <TableCell
                      key={idx}
                      className="whitespace-nowrap border-x border-gray-200"
                    >
                      {renderSkeleton()}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : transposed.length ? (
              transposed.map((row, i) => (
                <motion.tr
                  key={i}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  variants={rowVariants}
                >
                  <TableCell className="font-semibold whitespace-nowrap border-x border-gray-200">
                    {row.header as any}
                  </TableCell>

                  {row.values.map((value, idx) => (
                    <TableCell
                      key={idx}
                      className="whitespace-nowrap border-x border-gray-200"
                    >
                      {value}
                    </TableCell>
                  ))}
                </motion.tr>
              ))
            ) : (
              <TableRow>
                <TableCell className="h-32 text-center">
                  {t("actions.noData")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
