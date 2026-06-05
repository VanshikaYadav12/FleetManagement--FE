// ─── Domain model ─────────────────────────────────────────────────────────────

export interface FleetRecord {
  id: string;
  vehicleId: string;
  make: string;
  model: string;
  year: number;
  driverName: string;
  serviceType: string;
  status: "completed" | "in-progress" | "scheduled" | "cancelled";
  serviceCost: number;
  serviceDate: string;       // ISO date YYYY-MM-DD
  nextServiceDate: string;   // ISO date YYYY-MM-DD
  mileage: number;
  location: string;
}

export type ServiceStatus = FleetRecord["status"];

// ─── UI state types ───────────────────────────────────────────────────────────

/** Pagination info synced from AG Grid's pagination API (1-indexed for UI). */
export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  totalRows: number;
  totalPages: number;
}

/**
 * Maps colId → visibility boolean.
 * Persisted to localStorage so column preferences survive page refresh.
 */
export type ColumnVisibility = Record<string, boolean>;

/** Minimal column descriptor used by the Toolbar column-toggle panel. */
export interface ColumnToggleItem {
  colId: string;
  headerName: string;
  visible: boolean;
}

// ─── Component props ──────────────────────────────────────────────────────────

export interface AdvancedAgGridProps {
  /** Row data to display. Pass `[]` while loading. */
  rowData?: FleetRecord[];
  /** When true the grid shows a loading overlay. */
  loading?: boolean;
  /** When set an error banner is rendered above the grid. */
  error?: string | null;
  /**
   * Namespaces the localStorage keys so multiple grids on the same page
   * don't share state.
   */
  tableId?: string;
  /** Height of the scrollable grid body. Enables virtual scrolling. */
  height?: number | string;
}
