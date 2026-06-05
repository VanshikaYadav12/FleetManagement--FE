import type { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

export interface ColumnDef<T> {
  key: string;
  header: string;
  width?: string;
  align?: "left" | "center" | "right";
  cell?: (item: T) => ReactNode;
}

interface ReusableDataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  fullWidthRow?: (item: T) => ReactNode;
}

export function ReusableDataTable<T>({ columns, data, keyExtractor, fullWidthRow }: ReusableDataTableProps<T>) {
  return (
    <Card className="shadow-sm border-gray-100 rounded-xl overflow-hidden w-full">
      <CardContent className="p-0">
        <div className="w-full overflow-x-auto">
          <Table className="w-full min-w-200">
            <TableHeader>
              <TableRow className="border-b-gray-100 bg-[#F8F9FA] hover:bg-[#F8F9FA]">
                {columns.map((col) => (
                  <TableHead
                    key={col.key}
                    className={`h-13 px-6 text-[12px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap ${col.width || ''} ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                  >
                    {col.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((item) => {
                const fullWidthContent = fullWidthRow ? fullWidthRow(item) : null;
                if (fullWidthContent) {
                  return (
                    <TableRow key={keyExtractor(item)} className="border-b-gray-50">
                      <TableCell colSpan={columns.length} className="px-6 py-4">
                        {fullWidthContent}
                      </TableCell>
                    </TableRow>
                  );
                }
                return (
                  <TableRow key={keyExtractor(item)} className="border-b-gray-50 hover:bg-gray-50/50 transition-colors">
                    {columns.map((col) => (
                      <TableCell
                        key={`${keyExtractor(item)}-${col.key}`}
                        className={`px-6 py-4 text-[13px] ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                      >
                        {col.cell ? col.cell(item) : (item as Record<string, any>)[col.key]}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
              {data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center text-gray-500">
                    No results found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}