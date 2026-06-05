import { useRef, useState, useMemo, useCallback } from "react";
import { AgGridReact, type AgGridReactProps } from "ag-grid-react";
import {
  AllCommunityModule,
  ModuleRegistry,
  themeQuartz,
  type ColDef,
  type GridApi,
  type GridReadyEvent,
  type PaginationChangedEvent,
  type GetRowIdParams,
} from "ag-grid-community";
import {
  ChevronsLeft,
  ChevronsRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

ModuleRegistry.registerModules([AllCommunityModule]);

const tableTheme = themeQuartz.withParams({ browserColorScheme: "light" });

const PAGE_SIZES = [5, 10, 20, 50, 100] as const;

// ─── Pagination control shape ─────────────────────────────────────────────────
export interface TablePaginationProps {
  currentPage: number;
  pageSize: number;
  totalRows: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

// ─── Component props ──────────────────────────────────────────────────────────
export interface AgGridTableProps<T> {
  rowData: T[];
  columnDefs: ColDef<T>[];
  loading?: boolean;
  getRowId?: (params: GetRowIdParams<T>) => string;
  onRowClicked?: AgGridReactProps<T>["onRowClicked"];
  getRowStyle?: AgGridReactProps<T>["getRowStyle"];
  /**
   * Fixed pixel height for the grid body. When omitted the grid
   * auto-expands to fit all visible rows (good for short lists).
   */
  height?: number;
  /**
   * Provide for server-side pagination. The footer will reflect these
   * values and call the supplied callbacks on user interaction.
   * When omitted, AG Grid handles pagination client-side automatically.
   */
  serverPagination?: TablePaginationProps;
}

// ─── Pagination footer ────────────────────────────────────────────────────────
function PaginationFooter({
  currentPage,
  pageSize,
  totalRows,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const startRow = totalRows === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRow = Math.min(currentPage * pageSize, totalRows);
  const isFirst = currentPage <= 1;
  const isLast = currentPage >= safeTotalPages;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-1 py-2 text-sm">
      {/* Rows-per-page selector */}
      <div className="flex items-center gap-2 text-gray-500">
        <span className="whitespace-nowrap">Rows per page</span>
        <Select
          value={String(pageSize)}
          onValueChange={(v) => onPageSizeChange(Number(v))}
        >
          <SelectTrigger className="h-8 w-[72px] text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((s) => (
              <SelectItem key={s} value={String(s)}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Row range + page navigation */}
      <div className="flex items-center gap-4">
        <span className="whitespace-nowrap text-gray-500">
          {totalRows === 0
            ? "No results"
            : `Showing ${startRow}–${endRow} of ${totalRows.toLocaleString()}`}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onPageChange(1)}
            disabled={isFirst}
            aria-label="First page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={isFirst}
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[90px] text-center font-medium text-gray-700">
            Page {currentPage} of {safeTotalPages}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={isLast}
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onPageChange(safeTotalPages)}
            disabled={isLast}
            aria-label="Last page"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export function AgGridTable<T>({
  rowData,
  columnDefs,
  loading = false,
  getRowId,
  onRowClicked,
  getRowStyle,
  height,
  serverPagination,
}: AgGridTableProps<T>) {
  const gridRef = useRef<AgGridReact<T>>(null);
  const isServerPaginated = !!serverPagination;

  // ── Client-side pagination state (used only when serverPagination is absent) ──
  const [clientPage, setClientPage] = useState(1);
  const [clientPageSize] = useState(10);
  const [clientTotalRows, setClientTotalRows] = useState(0);
  const [clientTotalPages, setClientTotalPages] = useState(1);

  const defaultColDef = useMemo<ColDef<T>>(
    () => ({
      sortable: true,
      resizable: true,
      filter: true,
      floatingFilter: false,
      suppressHeaderMenuButton: false,
      suppressHeaderFilterButton: false,
      flex: 1,
      minWidth: 120,
      /** Center header label */
      headerClass: "ag-header-cell-center",
      /** Center cell content via both class (CSS) and style (inline override) */
      cellClass: "ag-cell-center",
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      },
    }),
    []
  );

  // ── Prepend a dedicated drag-handle column ────────────────────────────────
  const allColumnDefs = useMemo<ColDef<T>[]>(
    () => [
      {
        colId: "__drag",
        headerName: "",
        width: 44,
        maxWidth: 44,
        minWidth: 44,
        flex: 0,
        rowDrag: true,
        sortable: false,
        filter: false,
        resizable: false,
        suppressHeaderMenuButton: true,
        suppressMovable: true,
        cellClass: "",
        cellStyle: { display: "flex", alignItems: "center", justifyContent: "center", padding: 0 },
        headerClass: "",
      } as ColDef<T>,
      ...columnDefs,
    ],
    [columnDefs]
  );

  const syncClientPagination = useCallback((api: GridApi<T>) => {
    setClientPage(api.paginationGetCurrentPage() + 1);
    setClientTotalRows(api.paginationGetRowCount());
    setClientTotalPages(api.paginationGetTotalPages());
  }, []);

  const onGridReady = useCallback(
    (event: GridReadyEvent<T>) => {
      if (!isServerPaginated) {
        syncClientPagination(event.api);
      }
    },
    [isServerPaginated, syncClientPagination]
  );

  const onPaginationChanged = useCallback(
    (event: PaginationChangedEvent<T>) => {
      if (!isServerPaginated) {
        syncClientPagination(event.api);
      }
    },
    [isServerPaginated, syncClientPagination]
  );

  // ── Client-side page navigation ────────────────────────────────────────────
  const handleClientPageChange = useCallback((page: number) => {
    gridRef.current?.api.paginationGoToPage(page - 1);
  }, []);

  const handleClientPageSizeChange = useCallback((size: number) => {
    gridRef.current?.api.updateGridOptions({ paginationPageSize: size });
  }, []);

  // ── Determine which pagination props to show in the footer ─────────────────
  const paginationProps: TablePaginationProps = isServerPaginated
    ? serverPagination
    : {
        currentPage: clientPage,
        pageSize: clientPageSize,
        totalRows: clientTotalRows,
        totalPages: clientTotalPages,
        onPageChange: handleClientPageChange,
        onPageSizeChange: handleClientPageSizeChange,
      };

  return (
    <div className="flex flex-col gap-3 w-full">
      <Card className="shadow-sm border-gray-100 rounded-xl overflow-hidden w-full">
        <CardContent className="p-0">
          <div style={{ height: height ?? "auto", width: "100%" }}>
            <AgGridReact<T>
              ref={gridRef}
              theme={tableTheme}
              /* ── Data ── */
              rowData={rowData}
              columnDefs={allColumnDefs}
              defaultColDef={defaultColDef}
              getRowId={getRowId}
              onRowClicked={onRowClicked}
              getRowStyle={getRowStyle}
              /* ── Layout ── */
              domLayout={height ? "normal" : "autoHeight"}
              headerHeight={48}
              rowHeight={56}
              loading={loading}
              /* ── Client-side pagination (disabled in server-paginated mode) ── */
              pagination={!isServerPaginated}
              suppressPaginationPanel={true}
              paginationPageSize={10}
              paginationPageSizeSelector={false}
              onPaginationChanged={onPaginationChanged}
              /* ── Row drag & drop ── */
              rowDragManaged={true}
              /* ── Column behaviour ── */
              suppressMovableColumns={false}
              animateRows={true}
              /* ── Events ── */
              onGridReady={onGridReady}
              overlayNoRowsTemplate="<span style='color:#9ca3af;font-size:13px'>No results found.</span>"
            />
          </div>
        </CardContent>
      </Card>

      {/* Pagination footer */}
      <PaginationFooter {...paginationProps} />
    </div>
  );
}
