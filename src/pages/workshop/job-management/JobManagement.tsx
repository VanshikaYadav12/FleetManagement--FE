import { useMemo, useState } from "react";
import type { ColDef, ICellRendererParams, RowClickedEvent } from "ag-grid-community";
import { toast } from "react-hot-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DateRange } from "react-day-picker";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Search, ClipboardList, ChevronDown, Wrench } from "lucide-react";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { AgGridTable } from "@/components/table/AgGridTable";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import ServicesModal from "./ServicesModal";
import { capitalizeText } from "@/lib/utils";
import {
  fetchMyBookingGroups,
  updateJobCardServiceStatus,
  type Booking,
  type BookingGroup,
  type Service,
  type Vehicle,
} from "@/api/workshop/jobManagement";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// ─── Constants ────────────────────────────────────────────────────────────────

const TABS = [
  { label: 'Pending', value: 'pending' },
  { label: 'On Hold', value: 'on_hold' },
  { label: 'Completed', value: 'completed' },
  { label: 'Waiting for Approval', value: 'waiting_for_approval' },
] as const;

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  on_hold: 'On Hold',
  completed: 'Completed',
  waiting_for_approval: 'Waiting for Approval',
};

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  on_hold: 'bg-orange-100 text-orange-700',
  completed: 'bg-green-100 text-green-700',
  waiting_for_approval: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-600',
};

const TIMELINE_STEPS = [
  { key: 'request_submitted', label: 'Request Submitted' },
  { key: 'vehicles_dropped', label: 'Vehicles Dropped' },
  { key: 'diagnosis_complete', label: 'Diagnosis Complete' },
  { key: 'service_in_progress', label: 'Service In Progress' },
  { key: 'quality_check', label: 'Quality Check' },
  { key: 'ready_for_pickup', label: 'Ready for Pickup' },
] as const;

const STATUS_STEP_COUNT: Record<string, number> = {
  pending: 1,
  on_hold: 2,
  waiting_for_approval: 4,
  completed: 6,
};

const BOOKING_GROUPS_QUERY_KEY = "booking-groups";

type JobManagementRow = {
  id: string;
  workshopName: string;
  clientName: string;
  vehicleCount: number;
  createdAt: string;
  group: BookingGroup;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getBadgeClass(status?: string): string {
  if (!status) return STATUS_BADGE['pending'];
  const key = status.toLowerCase().replace(/\s+/g, '_');
  return STATUS_BADGE[key] ?? 'bg-gray-100 text-gray-600';
}

function normaliseStatus(status?: string): string {
  if (!status) return 'Pending';
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  const datePart = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const timePart = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${datePart}, ${timePart}`;
}

function getBookingVehicles(booking: Booking): Vehicle[] {
  if (Array.isArray(booking.vehicles) && booking.vehicles.length > 0) return booking.vehicles;
  if (booking.vehicle) return [booking.vehicle];
  return [];
}

// ─── Service Timeline ─────────────────────────────────────────────────────────

function ServiceTimeline({ status, createdAt }: { status: string; createdAt?: string }) {
  const completedCount = STATUS_STEP_COUNT[status] ?? 1;
  return (
    <div className="mt-5">
      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-4">Service Timeline</p>
      <div className="bg-white border border-gray-100 rounded-xl px-5 py-4">
        {TIMELINE_STEPS.map((step, idx) => {
          const isDone = idx < completedCount;
          const isLast = idx === TIMELINE_STEPS.length - 1;
          return (
            <div key={step.key} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${isDone ? 'bg-emerald-500' : 'bg-gray-200'}`}>
                  {isDone && (
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                {!isLast && (
                  <div className={`w-0.5 h-8 my-0.5 ${isDone && idx + 1 < completedCount ? 'bg-emerald-400' : 'bg-gray-200'}`} />
                )}
              </div>
              <div className="pb-1 pt-1">
                <p className={`text-sm font-medium ${isDone ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</p>
                {isDone && idx === 0 && createdAt && (
                  <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(createdAt)}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Job Detail Panel ─────────────────────────────────────────────────────────

interface JobDetailPanelProps {
  group: BookingGroup;
  onViewServices: (booking: Booking, clientName: string, vehicleName: string, vehicleReg: string) => void;
}

function JobDetailPanel({ group, onViewServices }: JobDetailPanelProps) {
  const allVehicles = group.bookings.flatMap(getBookingVehicles);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(allVehicles[0]?.id ?? '');
  const selectedVehicle = allVehicles.find(v => v.id === selectedVehicleId) ?? allVehicles[0] ?? null;

  const selectedBooking = (
    group.bookings.find(b => getBookingVehicles(b).some(v => v.id === selectedVehicleId))
  ) ?? group.bookings[0];

  if (!selectedBooking) return null;

  const statusRaw = selectedBooking.booking_status;
  const badgeClass = getBadgeClass(statusRaw);
  const adminConfirmedLabel =
    selectedBooking.admin_confirmed === true ? 'Yes' :
    selectedBooking.admin_confirmed === false ? 'No' : '—';

  const handleViewServicesClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vehicleName = selectedVehicle
      ? `${capitalizeText(selectedVehicle.brand)} ${capitalizeText(selectedVehicle.model)}`.trim()
      : '';
    const vehicleReg = selectedVehicle?.registration_number || '';
    const clientName = group.client?.name || group.client?.email || '';
    onViewServices(selectedBooking, clientName, vehicleName, vehicleReg);
  };

  return (
    <div className="bg-[#fafbff] border-t border-[#ebe8ff] px-4 sm:px-6 py-4 sm:py-5">
      {/* Info grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4">
        <div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Booking Date</p>
          <div className="text-sm text-gray-800">{formatDate(selectedBooking.booking_date)}</div>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Booking Time</p>
          <div className="text-sm text-gray-800">{selectedBooking.booking_time || '—'}</div>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Booking Status</p>
          <div>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeClass}`}>
              {normaliseStatus(statusRaw)}
            </span>
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Admin Confirmed</p>
          <div className="text-sm text-gray-800">{adminConfirmedLabel}</div>
        </div>
      </div>

      {/* Vehicles section */}
      {allVehicles.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider shrink-0">Vehicles</p>
            {allVehicles.length > 1 && (
              <div className="w-fit" onClick={(e) => e.stopPropagation()} role="presentation">
                <Select
                  value={selectedVehicleId}
                  onValueChange={(val) => setSelectedVehicleId(val)}
                >
                  <SelectTrigger
                    className="text-xs h-8 border-gray-200 focus:ring-[#4f00ff] focus:border-[#4f00ff] bg-white text-gray-700 w-[220px]"
                  >
                    <SelectValue placeholder="Select vehicle" />
                  </SelectTrigger>
                  <SelectContent align="end" >
                    {allVehicles.map((v, idx) => (
                      <SelectItem key={v.id} value={v.id} className="text-xs">
                        Vehicle {idx + 1} — {capitalizeText(v.brand) || 'Unknown'} {capitalizeText(v.model)} ({v.registration_number || ''})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          {selectedVehicle && (
            <div className="bg-white border border-gray-100 rounded-xl p-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-3">
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Vehicle Type</p>
                  <p className="text-sm text-gray-800">{capitalizeText(selectedVehicle.vehicle_type?.replaceAll('_', ' ')) || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Brand</p>
                  <p className="text-sm text-gray-800">{capitalizeText(selectedVehicle.brand) || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Model</p>
                  <p className="text-sm text-gray-800">{capitalizeText(selectedVehicle.model) || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Fuel Type</p>
                  <p className="text-sm text-gray-800">{capitalizeText(selectedVehicle.fuel_type) || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Registration Number</p>
                  <p className="text-sm font-mono text-gray-800">{selectedVehicle.registration_number || '—'}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* View Services button */}
      <div className="mt-4">
        <button
          onClick={handleViewServicesClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#4f00ff] text-white hover:bg-[#3800cc] transition-colors cursor-pointer"
        >
          <Wrench className="h-4 w-4" />
          View Services
        </button>
      </div>

      {/* Service Timeline */}
      <ServiceTimeline status={statusRaw} createdAt={selectedBooking.created_at} />
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

const JobManagement = () => {
  const queryClient = useQueryClient();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeTab, setActiveTab] = useState<string>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [servicesModalOpen, setServicesModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [selectedModalClientName, setSelectedModalClientName] = useState('');
  const [selectedModalVehicleName, setSelectedModalVehicleName] = useState('');
  const [selectedModalVehicleReg, setSelectedModalVehicleReg] = useState('');

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: [BOOKING_GROUPS_QUERY_KEY, currentPage, pageSize, activeTab],
    queryFn: () => fetchMyBookingGroups({
      page: currentPage,
      pageSize,
      bookingStatus: activeTab,
    }),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
  });

  const bookingGroups = data?.bookingGroups ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const selectedBooking = selectedBookingId
    ? bookingGroups
      .flatMap((group) => group.bookings)
      .find((booking) => booking.id === selectedBookingId) ?? null
    : null;

  const markServiceCompletedMutation = useMutation({
    mutationFn: (serviceId: string) => updateJobCardServiceStatus(serviceId, 'completed'),
    onSuccess: async () => {
      toast.success('Service marked as completed');
      await queryClient.invalidateQueries({ queryKey: [BOOKING_GROUPS_QUERY_KEY] });
    },
    onError: (error) => {
      console.error('Failed to update service status:', error);
      toast.error('Failed to update service status');
    },
  });

  const getAllServices = () => {
    if (!selectedBooking) return [];
    return selectedBooking.job_cards?.flatMap(card => card.services || []) || [];
  };

  const handleViewServices = (
    booking: Booking,
    clientName: string,
    vehicleName: string,
    vehicleReg: string,
  ) => {
    setSelectedBookingId(booking.id);
    setSelectedModalClientName(clientName);
    setSelectedModalVehicleName(vehicleName);
    setSelectedModalVehicleReg(vehicleReg);
    setServicesModalOpen(true);
  };

  const handleServicesModalClose = () => {
    setServicesModalOpen(false);
    setSelectedBookingId(null);
    setSelectedModalClientName('');
    setSelectedModalVehicleName('');
    setSelectedModalVehicleReg('');
  };

  const handleMarkCompleted = (service: Service) => {
    markServiceCompletedMutation.mutate(service.id);
  };

  const filteredGroups = bookingGroups.filter(g => {
    if (dateRange?.from || dateRange?.to) {
      const createdTime = g.created_at ? new Date(g.created_at).getTime() : Number.NaN;
      if (Number.isNaN(createdTime)) return false;
      
      if (dateRange.from) {
        const fromTime = new Date(dateRange.from).setHours(0, 0, 0, 0);
        if (createdTime < fromTime) return false;
      }
      
      if (dateRange.to) {
        const toTime = new Date(dateRange.to).setHours(23, 59, 59, 999);
        if (createdTime > toTime) return false;
      }
    }
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      g.id?.toLowerCase().includes(q) ||
      g.workshop?.name?.toLowerCase().includes(q) ||
      g.client?.name?.toLowerCase().includes(q) ||
      g.client?.email?.toLowerCase().includes(q)
    );
  });

  const tableRows = useMemo<JobManagementRow[]>(() => {
    return filteredGroups.map((group, idx) => ({
      id: group.id || String(idx),
      workshopName: group.workshop?.name || '—',
      clientName: group.client?.name || group.client?.email || '—',
      vehicleCount: group.bookings.reduce((acc, booking) => acc + getBookingVehicles(booking).length, 0),
      createdAt: group.created_at,
      group,
    }));
  }, [filteredGroups]);

  const expandedGroup = useMemo(() => {
    return tableRows.find((row) => row.id === expandedId)?.group ?? null;
  }, [expandedId, tableRows]);

  const jobColumns = useMemo<ColDef<JobManagementRow>[]>(() => [
    {
      field: 'workshopName',
      headerName: 'Workshop Name',
      minWidth: 220,
      filter: 'agTextColumnFilter',
      cellRenderer: (params: ICellRendererParams<JobManagementRow>) => (
        <span className="text-sm text-gray-700">{params.data?.workshopName ?? '—'}</span>
      ),
    },
    {
      field: 'clientName',
      headerName: 'Client Name',
      minWidth: 220,
      filter: 'agTextColumnFilter',
      cellRenderer: (params: ICellRendererParams<JobManagementRow>) => (
        <span className="text-sm text-gray-700">{params.data?.clientName ?? '—'}</span>
      ),
    },
    {
      field: 'vehicleCount',
      headerName: 'Vehicles',
      minWidth: 120,
      maxWidth: 140,
      filter: 'agNumberColumnFilter',
      cellRenderer: (params: ICellRendererParams<JobManagementRow>) => (
        <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full bg-[#f0ebff] text-[#4f00ff] text-xs font-semibold">
          {params.data?.vehicleCount ?? 0}
        </span>
      ),
    },
    {
      field: 'createdAt',
      headerName: 'Created At',
      minWidth: 180,
      filter: 'agDateColumnFilter',
      cellRenderer: (params: ICellRendererParams<JobManagementRow>) => (
        <span className="text-sm text-gray-500 whitespace-nowrap">
          {formatDateTime(params.data?.createdAt)}
        </span>
      ),
    },
    {
      colId: 'expand',
      headerName: '',
      minWidth: 70,
      maxWidth: 70,
      sortable: false,
      filter: false,
      floatingFilter: false,
      cellClass: '',
      cellStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
      cellRenderer: (params: ICellRendererParams<JobManagementRow>) => {
        const isExpanded = expandedId === params.data?.id;
        return (
          <ChevronDown
            className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-[#4f00ff]' : ''}`}
          />
        );
      },
    },
  ], [expandedId]);

  const handleRowClicked = (event: RowClickedEvent<JobManagementRow>) => {
    const rowId = event.data?.id;
    if (!rowId) return;
    setExpandedId((prev) => (prev === rowId ? null : rowId));
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
    setExpandedId(null);
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 w-full">
        {/* Header */}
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
                <BreadcrumbPage className="font-semibold text-gray-900">Job Management</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="!text-[22px] sm:!text-[32px] font-bold !text-gray-900 opacity-100 relative">Job Management</h1>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-gray-200">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setActiveTab(tab.value);
                setCurrentPage(1);
                setExpandedId(null);
                setSearchQuery('');
                setDateRange(undefined);
              }}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors select-none cursor-pointer ${
                activeTab === tab.value
                  ? 'border-b-2 border-[#4f00ff] text-[#4f00ff] bg-[#f0ebff]'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search + Date range filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by booking ID, workshop, vehicle or customer..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setExpandedId(null); }}
              className="pl-9 h-10 border-gray-200 text-sm focus-visible:ring-[#4f00ff] w-full bg-white"
            />
          </div>
          <DateRangePicker
            value={dateRange}
            onChange={(range) => { setDateRange(range); setExpandedId(null); }}
            className="sm:max-w-[220px]"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDateRange(undefined)}
            className="h-10 gap-2"
          >
            Clear
          </Button>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#4f00ff]" />
          </div>
        ) : isError ? (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center py-20 text-center">
            <p className="text-sm font-medium text-gray-600">Failed to load booking data</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => void refetch()}>
              Retry
            </Button>
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center py-20 text-center">
            <ClipboardList className="h-10 w-10 text-gray-300 mb-3" />
            <p className="text-sm font-medium text-gray-600">
              {searchQuery ? 'No records match your search' : `No ${STATUS_LABEL[activeTab]?.toLowerCase() ?? activeTab} bookings found`}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <AgGridTable
              columnDefs={jobColumns}
              rowData={tableRows}
              getRowId={(params) => params.data.id}
              onRowClicked={handleRowClicked}
              getRowStyle={(params) => {
                if (params.data?.id === expandedId) {
                  return { backgroundColor: '#f5f3ff' };
                }
                return undefined;
              }}
              serverPagination={{
                currentPage,
                pageSize,
                totalRows: total,
                totalPages,
                onPageChange: setCurrentPage,
                onPageSizeChange: handlePageSizeChange,
              }}
            />

            {expandedGroup ? (
              <div className="overflow-hidden rounded-xl border border-[#ebe8ff] shadow-sm">
                <JobDetailPanel group={expandedGroup} onViewServices={handleViewServices} />
              </div>
            ) : null}
          </div>
        )}

        {/* Services Modal */}
        <ServicesModal
          isOpen={servicesModalOpen}
          onClose={handleServicesModalClose}
          services={getAllServices()}
          onMarkCompleted={handleMarkCompleted}
          isUpdating={markServiceCompletedMutation.isPending}
          updatingServiceId={markServiceCompletedMutation.variables ?? null}
          clientName={selectedModalClientName}
          vehicleName={selectedModalVehicleName}
          vehicleRegistration={selectedModalVehicleReg}
        />
      </div>
    </DashboardLayout>
  );
};

export default JobManagement;
