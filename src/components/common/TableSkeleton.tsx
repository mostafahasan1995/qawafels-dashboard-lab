import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Skeleton } from "../ui/skeleton";

export default function TableSkeleton({
  cols,
  rows = 6,
  includeActionsColumn = true,
}: {
  cols: string[];
  rows?: number;
  includeActionsColumn?: boolean;
}) {
  return (
    <div className="space-y-4 mt-8 rounded-lg bg-white/50 shadow-md overflow-hidden px-2 pb-6 dark:bg-gray-900  dark:text-white">
      <Table className="w-full text-lg">
        <TableHeader className="bg-transparent">
          <TableRow>
            {cols.map((item) => (
              <TableHead
                className="px-6  text-base font-semibold text-muted-foreground  rtl:text-right"
                key={item}
              >
                {item}
              </TableHead>
            ))}
            {includeActionsColumn ? (
              <TableHead className="px-6 text-base font-semibold text-muted-foreground" />
            ) : null}
          </TableRow>
        </TableHeader>
        <TableBody className="bg-transparent transition-colors h-14 shadow-2xl">
          {Array.from({ length: rows }).map((_, rIdx) => (
            <TableRow key={rIdx} className="h-12">
              {cols.map((_, cIdx) => (
                <TableCell key={cIdx} className="px-6 text-sm">
                  <div className="flex items-center justify-center">
                    <Skeleton
                      className={
                        cIdx % 3 === 0
                          ? "h-4 w-full max-w-44"
                          : cIdx % 3 === 1
                            ? "h-4 w-full max-w-32"
                            : "h-4 w-full max-w-24"
                      }
                    />
                  </div>
                </TableCell>
              ))}
              {includeActionsColumn ? (
                <TableCell className="px-6 text-sm">
                  <div className="flex items-center justify-center gap-2">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                  </div>
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
