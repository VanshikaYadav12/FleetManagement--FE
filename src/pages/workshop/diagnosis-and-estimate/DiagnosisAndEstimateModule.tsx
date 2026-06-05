import { useMemo, useState } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { IndianRupee, RotateCcw, Truck } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AgGridTable } from "@/components/table/AgGridTable";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type DiagnosisEstimateRow = {
  id: string;
  vehicle_number: string;
  services: string[];
  comments: string;
  estimated_cost: number;
  created_at: string;
};

const DUMMY_ROWS: DiagnosisEstimateRow[] = [
  {
    id: "dae-001",
    vehicle_number: "MH 12 AB 4821",
    services: ["Engine diagnostics", "Oil change", "Spark plug replacement", "Air filter replacement"],
    comments: "Customer reported rough idle and delayed pickup.",
    estimated_cost: 8600,
    created_at: "2026-05-02T09:15:00.000Z",
  },
  {
    id: "dae-002",
    vehicle_number: "MH 14 CD 1198",
    services: ["Brake inspection", "Pad replacement"],
    comments: "Front brake noise observed during road test.",
    estimated_cost: 12450,
    created_at: "2026-05-04T11:30:00.000Z",
  },
  {
    id: "dae-003",
    vehicle_number: "GJ 01 EF 7755",
    services: ["AC service", "Cabin filter replacement"],
    comments: "Cooling performance is weak in traffic conditions.",
    estimated_cost: 5200,
    created_at: "2026-05-07T14:45:00.000Z",
  },
  {
    id: "dae-004",
    vehicle_number: "KA 05 GH 3012",
    services: ["Battery check", "Alternator testing", "Starter motor inspection", "Fuel system cleaning"],
    comments: "Vehicle struggled to start after an overnight halt.",
    estimated_cost: 4300,
    created_at: "2026-05-10T08:20:00.000Z",
  },
  {
    id: "dae-005",
    vehicle_number: "TN 09 JK 9087",
    services: ["Wheel alignment", "Tyre rotation"],
    comments: "Steering drift noticed at highway speed.",
    estimated_cost: 6750,
    created_at: "2026-05-12T16:05:00.000Z",
  },
];

function formatDate(dateValue: string) {
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const columns: ColDef<DiagnosisEstimateRow>[] = [
  {
    field: "vehicle_number",
    headerName: "Vehicle Number",
    minWidth: 180,
    filter: "agTextColumnFilter",
    cellRenderer: (params: ICellRendererParams<DiagnosisEstimateRow>) => (
      <span className="font-medium text-gray-900">{params.data?.vehicle_number ?? ""}</span>
    ),
  },
  {
    colId: "services",
    headerName: "Services",
    minWidth: 260,
    filter: false,
  },
  {
    field: "comments",
    headerName: "Comments",
    minWidth: 280,
    filter: "agTextColumnFilter",
    cellRenderer: (params: ICellRendererParams<DiagnosisEstimateRow>) => (
      <span className="text-gray-600">{params.data?.comments ?? ""}</span>
    ),
  },
  {
    field: "estimated_cost",
    headerName: "Estimated Cost",
    minWidth: 170,
    filter: "agNumberColumnFilter",
    valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)),
    cellRenderer: (params: ICellRendererParams<DiagnosisEstimateRow>) => (
      <span className="font-semibold text-gray-900">
        {formatCurrency(params.data?.estimated_cost ?? 0)}
      </span>
    ),
  },
  {
    field: "created_at",
    headerName: "Created At",
    minWidth: 160,
    filter: "agDateColumnFilter",
    cellRenderer: (params: ICellRendererParams<DiagnosisEstimateRow>) => (
      <span className="whitespace-nowrap text-gray-600">{formatDate(params.data?.created_at ?? "")}</span>
    ),
  },
];

const createServicesCell = (handleViewServices: (row: DiagnosisEstimateRow) => void) => {
  return (row: DiagnosisEstimateRow) => {
    const displayedServices = row.services.slice(0, 2);
    const hiddenCount = Math.max(0, row.services.length - 2);
    return (
      <div className="flex flex-wrap gap-1.5 items-center">
        {displayedServices.map((service) => (
          <span
            key={service}
            className="inline-flex items-center rounded-full bg-[#f0ebff] px-2.5 py-1 text-[12px] font-medium text-[#4f00ff]"
          >
            {service}
          </span>
        ))}
        {hiddenCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="h-6 px-2 text-[12px] cursor-pointer"
            onClick={() => handleViewServices(row)}
          >
            +{hiddenCount} more
          </Button>
        )}
      </div>
    );
  };
};

const DiagnosisAndEstimateModule = () => {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [servicesModalOpen, setServicesModalOpen] = useState(false);
  const [selectedRowServices, setSelectedRowServices] = useState<string[]>([]);
  const [selectedRowVehicle, setSelectedRowVehicle] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredRows = useMemo(() => {
    return DUMMY_ROWS.filter((row) => {
      const createdTime = new Date(row.created_at).getTime();
      if (Number.isNaN(createdTime)) return false;

      if (dateRange?.from) {
        const fromTime = new Date(dateRange.from).setHours(0, 0, 0, 0);
        if (createdTime < fromTime) return false;
      }

      if (dateRange?.to) {
        const toTime = new Date(dateRange.to).setHours(23, 59, 59, 999);
        if (createdTime > toTime) return false;
      }

      if (searchQuery.trim()) {
        if (!row.vehicle_number.toLowerCase().includes(searchQuery.toLowerCase())) {
          return false;
        }
      }

      return true;
    });
  }, [dateRange, searchQuery]);

  const vehicleCount = useMemo(() => {
    return new Set(filteredRows.map((row) => row.vehicle_number)).size;
  }, [filteredRows]);

  const totalCost = useMemo(() => {
    return filteredRows.reduce((sum, row) => sum + row.estimated_cost, 0);
  }, [filteredRows]);

  const clearFilters = () => {
    setDateRange(undefined);
    setSearchQuery("");
  };

  const handleViewServices = (row: DiagnosisEstimateRow) => {
    setSelectedRowServices(row.services);
    setSelectedRowVehicle(row.vehicle_number);
    setServicesModalOpen(true);
  };

  const handleCloseServicesModal = () => {
    setServicesModalOpen(false);
    setSelectedRowServices([]);
    setSelectedRowVehicle("");
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 w-full">
        <div className="flex flex-col gap-2">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/" className="text-gray-500 font-medium hover:text-gray-900 transition-colors">
                  Home
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-semibold text-gray-900">Diagnosis and Estimate</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="!text-[22px] sm:!text-[32px] font-bold !text-gray-900 opacity-100 relative">Diagnosis and Estimate</h1>
        </div>

        <div className="flex flex-col gap-4 xl:flex-row xl:gap-6">
          <div className="flex w-fit items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0ebff] text-[#4f00ff]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Vehicle Count</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{vehicleCount}</p>
            </div>
          </div>

          <div className="flex w-fit items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <IndianRupee className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Estimated Cost</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{formatCurrency(totalCost)}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
          <Input
            placeholder="Search by vehicle number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10 flex-1"
          />
          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
            className="sm:max-w-[220px]"
          />
          <Button variant="outline" size="sm" onClick={clearFilters} className="h-10 gap-2">
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>

        <AgGridTable
          columnDefs={columns.map((col) => {
            if (col.colId === "services") {
              return {
                ...col,
                cellRenderer: (params: ICellRendererParams<DiagnosisEstimateRow>) =>
                  params.data ? createServicesCell(handleViewServices)(params.data) : null,
              };
            }
            return col;
          })}
          rowData={filteredRows}
          getRowId={(params) => params.data.id}
        />

        <Dialog open={servicesModalOpen} onOpenChange={handleCloseServicesModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Services - {selectedRowVehicle}</DialogTitle>
              <DialogDescription>
                All services for this diagnosis estimate
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2 max-h-96 overflow-y-auto py-2">
              {selectedRowServices.map((service) => (
                <div
                  key={service}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{service}</p>
                  </div>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default DiagnosisAndEstimateModule;