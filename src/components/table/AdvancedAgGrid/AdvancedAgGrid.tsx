import { useRef, useState, useMemo, useCallback } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  AllCommunityModule,
  ModuleRegistry,
  themeQuartz,
  type ColDef,
  type GridReadyEvent,
  type PaginationChangedEvent,
  type SelectionChangedEvent,
  type ColumnVisibleEvent,
  type ICellRendererParams,
  type ValueGetterParams,
  type ValueFormatterParams,
  type GetRowIdParams,
} from "ag-grid-community";
import * as XLSX from "xlsx";

import { Card, CardContent } from "@/components/ui/card";
import { useDebounce } from "@/hooks/useDebounce";
import { useLocalStorage } from "@/hooks/useLocalStorage";

import type {
  FleetRecord,
  PaginationInfo,
  ColumnVisibility,
  ColumnToggleItem,
  AdvancedAgGridProps,
} from "./types";
import { Toolbar } from "./components/Toolbar";
import { Pagination } from "./components/Pagination";
import { EmptyState } from "./components/EmptyState";

import "./styles/advanced-ag-grid.css";

// Register once – safe to call multiple times; AG Grid deduplicates.
ModuleRegistry.registerModules([AllCommunityModule]);

/** Quartz theme locked to light mode; custom overrides are in advanced-ag-grid.css. */
const myTheme = themeQuartz.withParams({ browserColorScheme: "light" });

// ─── Status badge cell renderer ───────────────────────────────────────────────

const STATUS_CLASSES: Record<FleetRecord["status"], string> = {
  completed:    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  "in-progress":"bg-blue-100  text-blue-800  dark:bg-blue-900/30  dark:text-blue-300",
  scheduled:   "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  cancelled:   "bg-red-100   text-red-800   dark:bg-red-900/30   dark:text-red-300",
};

function StatusCell({ value }: ICellRendererParams<FleetRecord, FleetRecord["status"]>) {
  if (!value) return null;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_CLASSES[value] ?? "bg-gray-100 text-gray-800"}`}
    >
      {value.replace("-", " ")}
    </span>
  );
}

// ─── Column definitions ───────────────────────────────────────────────────────

function buildColumnDefs(): ColDef<FleetRecord>[] {
  return [
    {
      colId: "vehicleId",
      field: "vehicleId",
      headerName: "Vehicle ID",
      pinned: "left",
      minWidth: 140,
      width: 140,
      /** Drag handle lives on the first column */
      rowDrag: true,
      /** Checkbox selection */
      checkboxSelection: true,
      headerCheckboxSelection: true,
      lockPinned: true,
      filter: "agTextColumnFilter",
    },
    {
      colId: "vehicle",
      headerName: "Vehicle",
      minWidth: 170,
      /** Combine make + model as a computed value */
      valueGetter: (p: ValueGetterParams<FleetRecord>) =>
        p.data ? `${p.data.make} ${p.data.model}` : "",
      filter: "agTextColumnFilter",
    },
    {
      colId: "year",
      field: "year",
      headerName: "Year",
      minWidth: 90,
      width: 90,
      filter: "agNumberColumnFilter",
    },
    {
      colId: "driverName",
      field: "driverName",
      headerName: "Driver",
      minWidth: 160,
      editable: true,
      filter: "agTextColumnFilter",
      /** Visual hint that a cell is editable */
      cellStyle: { cursor: "text" },
    },
    {
      colId: "serviceType",
      field: "serviceType",
      headerName: "Service Type",
      minWidth: 170,
      filter: "agTextColumnFilter",
    },
    {
      colId: "status",
      field: "status",
      headerName: "Status",
      minWidth: 140,
      filter: "agTextColumnFilter",
      cellRenderer: StatusCell,
    },
    {
      colId: "serviceCost",
      field: "serviceCost",
      headerName: "Cost",
      minWidth: 110,
      editable: true,
      filter: "agNumberColumnFilter",
      cellStyle: { cursor: "text" },
      valueFormatter: (p: ValueFormatterParams<FleetRecord, number>) =>
        p.value != null ? `$${p.value.toLocaleString()}` : "",
    },
    {
      colId: "serviceDate",
      field: "serviceDate",
      headerName: "Service Date",
      minWidth: 150,
      filter: "agDateColumnFilter",
      filterParams: {
        /** AG Grid date filter requires a comparator since cells store strings */
        comparator: (filterDate: Date, cellValue: string) => {
          if (!cellValue) return -1;
          const d = new Date(cellValue);
          if (d < filterDate) return -1;
          if (d > filterDate) return 1;
          return 0;
        },
      },
    },
    {
      colId: "nextServiceDate",
      field: "nextServiceDate",
      headerName: "Next Service",
      minWidth: 150,
      filter: "agDateColumnFilter",
      filterParams: {
        comparator: (filterDate: Date, cellValue: string) => {
          if (!cellValue) return -1;
          const d = new Date(cellValue);
          if (d < filterDate) return -1;
          if (d > filterDate) return 1;
          return 0;
        },
      },
    },
    {
      colId: "mileage",
      field: "mileage",
      headerName: "Mileage",
      minWidth: 120,
      filter: "agNumberColumnFilter",
      valueFormatter: (p: ValueFormatterParams<FleetRecord, number>) =>
        p.value != null ? p.value.toLocaleString() : "",
    },
    {
      colId: "location",
      field: "location",
      headerName: "Location",
      minWidth: 140,
      editable: true,
      filter: "agTextColumnFilter",
      cellStyle: { cursor: "text" },
    },
  ];
}

// ─── Columns that appear in the toolbar toggle panel ─────────────────────────
// (exclude the pinned vehicleId column so users can't accidentally hide it)
const TOGGLE_COLUMN_IDS = [
  "vehicle", "year", "driverName", "serviceType", "status",
  "serviceCost", "serviceDate", "nextServiceDate", "mileage", "location",
];

// ─── Main component ───────────────────────────────────────────────────────────

export function AdvancedAgGrid({
  rowData = [],
  loading = false,
  error = null,
  tableId = "default",
  height = 600,
}: AdvancedAgGridProps) {
  const gridRef = useRef<AgGridReact<FleetRecord>>(null);

  // ── Global search (debounced to avoid AG Grid filter on every keystroke) ──
  const [quickFilter, setQuickFilter] = useState("");
  const debouncedFilter = useDebounce(quickFilter, 300);

  // ── Pagination state – driven entirely by AG Grid events ──────────────────
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    pageSize: 10,
    totalRows: 0,
    totalPages: 0,
  });

  // ── Selected row count ────────────────────────────────────────────────────
  const [selectedCount, setSelectedCount] = useState(0);

  // ── Column visibility – persisted across page refreshes ──────────────────
  const [columnVisibility, setColumnVisibility] =
    useLocalStorage<ColumnVisibility>(`ag-grid-${tableId}-col-visibility`, {});

  // ─── Column definitions (stable reference) ────────────────────────────────
  const columnDefs = useMemo<ColDef<FleetRecord>[]>(() => buildColumnDefs(), []);

  /**
   * Default column settings applied to every column unless explicitly
   * overridden in its own ColDef.
   */
  const defaultColDef = useMemo<ColDef<FleetRecord>>(
    () => ({
      sortable: true,
      resizable: true,
      filter: true,
      /** Per-column filter input strip shown below headers */
      floatingFilter: true,
      minWidth: 100,
      flex: 1,
    }),
    []
  );

  // ─── Grid ready ────────────────────────────────────────────────────────────
  const onGridReady = useCallback(
    (event: GridReadyEvent<FleetRecord>) => {
      const { api } = event;

      // Restore persisted column visibility
      const entries = Object.entries(columnVisibility);
      if (entries.length > 0) {
        entries.forEach(([colId, visible]) => {
          api.setColumnsVisible([colId], visible);
        });
      }

      // Seed pagination state from grid
      setPagination({
        currentPage: api.paginationGetCurrentPage() + 1,
        pageSize:    api.paginationGetPageSize(),
        totalRows:   api.paginationGetRowCount(),
        totalPages:  api.paginationGetTotalPages(),
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [] // run once; columnVisibility at mount time is enough
  );

  // ─── Pagination events ─────────────────────────────────────────────────────
  const onPaginationChanged = useCallback(
    (event: PaginationChangedEvent<FleetRecord>) => {
      const { api } = event;
      setPagination({
        currentPage: api.paginationGetCurrentPage() + 1,
        pageSize:    api.paginationGetPageSize(),
        totalRows:   api.paginationGetRowCount(),
        totalPages:  api.paginationGetTotalPages(),
      });
    },
    []
  );

  // ─── Row selection events ──────────────────────────────────────────────────
  const onSelectionChanged = useCallback(
    (event: SelectionChangedEvent<FleetRecord>) => {
      setSelectedCount(event.api.getSelectedRows().length);
    },
    []
  );

  // ─── Column visibility events – persist to localStorage ───────────────────
  const onColumnVisible = useCallback(
    (event: ColumnVisibleEvent<FleetRecord>) => {
      if (!event.column) return;
      const colId = event.column.getColId();
      setColumnVisibility((prev) => ({
        ...prev,
        [colId]: event.visible ?? true,
      }));
    },
    [setColumnVisibility]
  );

  // ─── Navigation helpers ────────────────────────────────────────────────────
  const handlePageChange = useCallback((page: number) => {
    // AG Grid pagination is 0-indexed internally
    gridRef.current?.api.paginationGoToPage(page - 1);
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    // AG Grid v35 uses updateGridOptions to change pagination page size at runtime
    gridRef.current?.api.updateGridOptions({ paginationPageSize: size });
  }, []);

  // ─── Column toggle ─────────────────────────────────────────────────────────
  const handleToggleColumn = useCallback((colId: string, visible: boolean) => {
    gridRef.current?.api.setColumnsVisible([colId], visible);
    // onColumnVisible will persist the change
  }, []);

  // ─── Toolbar column list ───────────────────────────────────────────────────
  /** Maps internal column defs to the lightweight ColumnToggleItem shape. */
  const toggleColumns = useMemo<ColumnToggleItem[]>(() => {
    return columnDefs
      .filter((cd) => TOGGLE_COLUMN_IDS.includes(cd.colId ?? ""))
      .map((cd) => ({
        colId:      cd.colId ?? cd.field ?? "",
        headerName: cd.headerName ?? cd.field ?? "",
        // default to visible unless localStorage says otherwise
        visible:    columnVisibility[cd.colId ?? ""] !== false,
      }));
  }, [columnDefs, columnVisibility]);

  // ─── Export ────────────────────────────────────────────────────────────────
  const handleExportCsv = useCallback(() => {
    gridRef.current?.api.exportDataAsCsv({
      fileName: `fleet-records-${new Date().toISOString().split("T")[0]}.csv`,
    });
  }, []);

  const handleExportExcel = useCallback(() => {
    const api = gridRef.current?.api;
    if (!api) return;

    // Collect only the rows that are currently visible after filter/sort
    const rows: Record<string, unknown>[] = [];
    api.forEachNodeAfterFilterAndSort((node) => {
      if (node.data) rows.push(node.data as unknown as Record<string, unknown>);
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Fleet Records");
    XLSX.writeFile(wb, `fleet-records-${new Date().toISOString().split("T")[0]}.xlsx`);
  }, []);

  // ─── Derived flags ─────────────────────────────────────────────────────────
  const showEmptyState =
    !loading && !error && rowData.length === 0;

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Toolbar: search, column toggle, export */}
      <Toolbar
        quickFilter={quickFilter}
        onQuickFilterChange={setQuickFilter}
        onExportCsv={handleExportCsv}
        onExportExcel={handleExportExcel}
        columns={toggleColumns}
        onToggleColumn={handleToggleColumn}
        selectedCount={selectedCount}
        totalCount={rowData.length}
      />

      {/* Error banner */}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Grid */}
      <Card className="shadow-sm border-gray-100 rounded-xl overflow-hidden w-full dark:border-gray-800">
        <CardContent className="p-0">
          {showEmptyState ? (
            <EmptyState />
          ) : (
            <div
              className="advanced-ag-grid"
              style={{ height, width: "100%" }}
            >
              <AgGridReact<FleetRecord>
                ref={gridRef}
                theme={myTheme}
                /* ── Data ── */
                rowData={loading ? [] : rowData}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                getRowId={(p: GetRowIdParams<FleetRecord>) => p.data.id}

                /* ── Layout / virtual scrolling ── */
                domLayout="normal"          /* fixed height = virtual scrolling */
                animateRows={true}

                /* ── Pagination (custom panel below) ── */
                pagination={true}
                suppressPaginationPanel={true}
                paginationPageSize={10}
                paginationPageSizeSelector={false}
                onPaginationChanged={onPaginationChanged}

                /* ── Row selection (multi, checkbox only) ── */
                rowSelection="multiple"
                suppressRowClickSelection={true}
                onSelectionChanged={onSelectionChanged}

                /* ── Row drag & drop ── */
                rowDragManaged={true}

                /* ── Column behaviour ── */
                suppressMovableColumns={false}  /* allow drag-reorder */
                onColumnVisible={onColumnVisible}

                /* ── Global quick filter (debounced) ── */
                quickFilterText={debouncedFilter}

                /* ── Loading overlay ── */
                loading={loading}

                /* ── Events ── */
                onGridReady={onGridReady}

                /* ── Misc ── */
                suppressCellFocus={false}
                overlayNoRowsTemplate="<span style='color:#9ca3af;font-size:13px'>No rows match your current filters.</span>"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination controls */}
      <Pagination
        currentPage={pagination.currentPage}
        pageSize={pagination.pageSize}
        totalRows={pagination.totalRows}
        totalPages={pagination.totalPages}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />
    </div>
  );
}
