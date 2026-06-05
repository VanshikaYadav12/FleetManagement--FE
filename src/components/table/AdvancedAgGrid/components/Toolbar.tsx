import { useRef } from "react";
import {
  Search,
  X,
  Download,
  Columns3,
  FileText,
  FileSpreadsheet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ColumnToggleItem } from "../types";

interface ToolbarProps {
  quickFilter: string;
  onQuickFilterChange: (value: string) => void;
  onExportCsv: () => void;
  onExportExcel: () => void;
  columns: ColumnToggleItem[];
  onToggleColumn: (colId: string, visible: boolean) => void;
  selectedCount: number;
  totalCount: number;
}

export function Toolbar({
  quickFilter,
  onQuickFilterChange,
  onExportCsv,
  onExportExcel,
  columns,
  onToggleColumn,
  selectedCount,
  totalCount,
}: ToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* ── Left: global search + selection badge ── */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          <Input
            ref={inputRef}
            placeholder="Search all columns…"
            value={quickFilter}
            onChange={(e) => onQuickFilterChange(e.target.value)}
            className="pl-9 pr-8 h-9 w-64 text-sm"
          />
          {quickFilter && (
            <button
              onClick={() => {
                onQuickFilterChange("");
                inputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {selectedCount > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#4f00ff]/10 text-[#4f00ff] text-xs font-semibold px-2.5 py-1">
            {selectedCount} / {totalCount} selected
          </span>
        )}
      </div>

      {/* ── Right: column toggle + export ── */}
      <div className="flex items-center gap-2">
        {/* Column visibility toggle */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-9 gap-1.5 text-sm">
              <Columns3 className="h-4 w-4" />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Toggle Columns
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {columns.map((col) => (
              <DropdownMenuCheckboxItem
                key={col.colId}
                checked={col.visible}
                onCheckedChange={(checked) => onToggleColumn(col.colId, checked)}
                className="text-sm capitalize"
              >
                {col.headerName}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Export */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-9 gap-1.5 text-sm">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={onExportCsv}
              className="gap-2 text-sm cursor-pointer"
            >
              <FileText className="h-4 w-4 text-gray-500" />
              Export as CSV
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onExportExcel}
              className="gap-2 text-sm cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4 text-green-600" />
              Export as Excel
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
