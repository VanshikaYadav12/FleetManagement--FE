import { useState, useEffect, Fragment } from 'react';
import { apiClient } from '@/api/apiClient';
import { Input } from '@/components/ui/input';
import { toast } from 'react-hot-toast';
import { Loader2, Search, ClipboardList, ChevronDown, Wrench } from 'lucide-react';
import { FormModal } from '@/components/common/FormModal';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

// ─── Types ────────────────────────────────────────────────────────────────────

type BookingStatus = 'pending' | 'on_hold' | 'completed' | 'waiting_for_approval';

interface VehicleItem {
    id: string;
    vehicle_type: string;
    brand: string;
    model: string;
    fuel_type: string;
    registration_number: string;
}

interface ServiceItem {
    id: string;
    service_type_id: string;
    service_name: string;
    status: string;
    // convenience alias used elsewhere
    name?: string;
}

interface JobCardData {
    id: string;
    booking_id: string;
    status: string;
    assigned_to: string | null;
    created_at?: string;
    updated_at?: string;
    services: ServiceItem[];
}

interface IndividualBooking {
    id: string;
    vehicle: VehicleItem | null;
    booking_date: string;
    booking_time: string;
    booking_status: BookingStatus;
    admin_confirmed: boolean;
    created_at?: string;
    updated_at?: string;
    job_cards: JobCardData[];
}

interface BookingClientData {
    id: string;
    name: string;
    contact_number?: string;
    email?: string;
    owner_name?: string;
}

interface BookingWorkshopData {
    id: string;
    name: string;
    contact_number?: string;
    email?: string;
    owner_name?: string;
}

/** Each item in the `booking_groups` array returned by /bookings/my-booking-groups */
interface BookingRecord {
    id: string;
    client: BookingClientData | null;
    workshop: BookingWorkshopData | null;
    created_at?: string;
    updated_at?: string;
    bookings: IndividualBooking[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TABS: { label: string; value: BookingStatus }[] = [
    { label: 'Pending',              value: 'pending' },
    { label: 'On Hold',              value: 'on_hold' },
    { label: 'Completed',            value: 'completed' },
    { label: 'Waiting for Approval', value: 'waiting_for_approval' },
];

const STATUS_LABEL: Record<BookingStatus, string> = {
    pending:              'Pending',
    on_hold:              'On Hold',
    completed:            'Completed',
    waiting_for_approval: 'Waiting for Approval',
};

const STATUS_BADGE: Record<string, string> = {
    pending:              'bg-yellow-100 text-yellow-700',
    on_hold:              'bg-orange-100 text-orange-700',
    completed:            'bg-green-100 text-green-700',
    waiting_for_approval: 'bg-blue-100 text-blue-700',
    in_progress:          'bg-blue-100 text-blue-700',
    ongoing:              'bg-blue-100 text-blue-700',
    cancelled:            'bg-red-100 text-red-600',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function formatDateTime(dateStr?: string, timeStr?: string): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '—';
    const datePart = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const src = timeStr ?? (dateStr.includes('T') || dateStr.includes(' ') ? dateStr : undefined);
    const timePart = src
        ? new Date(src.includes('T') || src.includes(' ') ? src : `${dateStr}T${src}`)
              .toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
        : null;
    return timePart && timePart !== 'Invalid Date' ? `${datePart}, ${timePart}` : datePart;
}

export function formatDateOnly(dateStr?: string): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function getBadgeClass(status?: unknown): string {
    if (!status) return STATUS_BADGE['pending'];
    const key = String(status).toLowerCase().replace(/\s+/g, '_');
    return STATUS_BADGE[key] ?? 'bg-gray-100 text-gray-600';
}

export function normaliseStatus(status?: unknown): string {
    if (!status && status !== 0) return 'Pending';
    return String(status).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}


export function parseRecords(raw: unknown): BookingRecord[] {
    if (Array.isArray(raw)) return raw as BookingRecord[];
    if (!raw || typeof raw !== 'object') return [];
    const obj = raw as Record<string, unknown>;

    // ── Direct path: { data: { booking_groups|bookings|... : [...] } } ──────
    const inner = obj['data'];
    if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
        const d = inner as Record<string, unknown>;
        for (const key of ['booking_groups', 'bookings', 'groups', 'results', 'items', 'records', 'list']) {
            if (Array.isArray(d[key]) && (d[key] as unknown[]).length >= 0) return d[key] as BookingRecord[];
        }
        // data itself may be a flat object of the single record
    }
    // data is directly the array
    if (Array.isArray(inner)) return inner as BookingRecord[];

    // ── Deep-search fallback for any other nesting ────────────────────────
    const SEARCH_KEYS = ['booking_groups', 'bookings', 'groups', 'results', 'items', 'records', 'list', 'data'];
    function deepFind(o: Record<string, unknown>, depth = 0): BookingRecord[] | null {
        if (depth > 4) return null;
        for (const key of SEARCH_KEYS) {
            if (Array.isArray(o[key])) return o[key] as BookingRecord[];
        }
        for (const val of Object.values(o)) {
            if (val && typeof val === 'object' && !Array.isArray(val)) {
                const found = deepFind(val as Record<string, unknown>, depth + 1);
                if (found !== null) return found;
            }
        }
        for (const val of Object.values(o)) {
            if (Array.isArray(val)) return val as BookingRecord[];
        }
        return null;
    }
    return deepFind(obj) ?? [];
}

// ─── Service Modal ────────────────────────────────────────────────────────────

interface ServiceModalState {
    record: BookingRecord;
    bookingId: string;
    vehicle: VehicleItem | null;
}

interface JobCardService {
    id: string;
    service_type_id: string;
    service_name: string;
    status: string;
}

function ServiceModal({ state, onClose }: { state: ServiceModalState | null; onClose: () => void }) {
    if (!state) return null;
    const { record, bookingId, vehicle } = state;
    const clientName    = record.client?.name ?? '—';

    // Extract services from the specific booking's job cards (data already loaded)
    const booking  = record.bookings?.find((b) => b.id === bookingId);
    const services: JobCardService[] = (booking?.job_cards ?? []).flatMap((jc) =>
        (jc.services ?? []).map((svc) => ({
            id:              svc.id,
            service_type_id: svc.service_type_id,
            service_name:    svc.service_name,
            status:          svc.status,
        }))
    );

    return (
        <FormModal
            isOpen={!!state}
            onClose={onClose}
            title="Services"
            viewOnly
        >
            <div className="flex flex-row gap-8 bg-gray-50 rounded-lg px-4 py-3 -mt-2">
                <div>
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Client</p>
                    <p className="text-xs font-medium text-gray-700">{clientName}</p>
                </div>
                {vehicle && (
                  <>
                    <div>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Brand</p>
                        <p className="text-xs font-medium text-gray-700">{vehicle.brand}</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Model</p>
                        <p className="text-xs font-medium text-gray-700">{vehicle.model}</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Registration No</p>
                        <p className="text-xs font-medium text-gray-700">{vehicle.registration_number}</p>
                    </div>
                    
                  </>
                )}
            </div>
            {services.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                    <Wrench className="h-8 w-8 text-gray-200 mb-2" />
                    <p className="text-sm text-gray-400">No service details available</p>
                </div>
            ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {services.map((svc, idx) => {
                        const name = svc.service_name ?? `Service ${idx + 1}`;
                        const rawStatus = svc.status;
                        return (
                            <div key={svc.id ?? idx} className="flex items-center justify-between gap-3 px-4 py-3 bg-white border border-gray-100 rounded-lg hover:border-[#ebe8ff] transition-colors">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-6 h-6 bg-[#f0ebff] rounded flex items-center justify-center shrink-0">
                                        <Wrench className="h-3 w-3 text-[#4f00ff]" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-800 truncate capitalize">{name}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getBadgeClass(rawStatus)}`}>
                                        {normaliseStatus(rawStatus)}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </FormModal>
    );
}

// ─── Service Timeline ────────────────────────────────────────────────────────

const TIMELINE_STEPS = [
    { key: 'request_submitted', label: 'Request Submitted' },
    { key: 'vehicles_dropped',  label: 'Vehicles Dropped' },
    { key: 'diagnosis_complete', label: 'Diagnosis Complete' },
    { key: 'service_in_progress', label: 'Service In Progress' },
    { key: 'quality_check',     label: 'Quality Check' },
    { key: 'ready_for_pickup',  label: 'Ready for Pickup' },
] as const;

/** How many timeline steps are "done" for each booking status */
const STATUS_STEP_COUNT: Record<string, number> = {
    pending:              1, // Request Submitted
    on_hold:              2, // + Vehicles Dropped
    waiting_for_approval: 4, // + Diagnosis Complete + Service In Progress
    completed:            6, // All done
};

function ServiceTimeline({ status, createdAt }: { status: string; createdAt?: string }) {
    const completedCount = STATUS_STEP_COUNT[status] ?? 1;

    return (
        <div className="mt-5">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-4">Service Timeline</p>
            <div className="bg-white border border-gray-100 rounded-xl px-5 py-4">
                <div className="relative">
                    {TIMELINE_STEPS.map((step, idx) => {
                        const isDone    = idx < completedCount;
                        const isLast    = idx === TIMELINE_STEPS.length - 1;
                        return (
                            <div key={step.key} className="flex gap-4">
                                {/* ── Dot + line ── */}
                                <div className="flex flex-col items-center">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                        isDone ? 'bg-emerald-500' : 'bg-gray-200'
                                    }`}>
                                        {isDone && (
                                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </div>
                                    {!isLast && (
                                        <div className={`w-0.5 h-8 my-0.5 ${
                                            isDone && idx + 1 < completedCount ? 'bg-emerald-400' : 'bg-gray-200'
                                        }`} />
                                    )}
                                </div>
                                {/* ── Label + date ── */}
                                <div className="pb-1 pt-1">
                                    <p className={`text-sm font-medium ${
                                        isDone ? 'text-gray-900' : 'text-gray-400'
                                    }`}>{step.label}</p>
                                    {isDone && idx === 0 && createdAt && (
                                        <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(createdAt)}</p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

// ─── Detail Field ─────────────────────────────────────────────────────────────

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
            <div className="text-sm text-gray-800">{children}</div>
        </div>
    );
}

function DetailCard({ record, activeTab, onViewServices }: {
    record: BookingRecord;
    activeTab: BookingStatus;
    onViewServices: (r: BookingRecord, bookingId: string, vehicle: VehicleItem | null) => void;
}) {
    const firstBooking   = record.bookings?.[0];
    const bookingDateStr = firstBooking?.booking_date || undefined;
    const statusRaw      = firstBooking?.booking_status ?? activeTab;
    const statusLabel    = normaliseStatus(statusRaw);
    const badgeClass     = getBadgeClass(statusRaw);
    const vehicles: VehicleItem[] = (record.bookings ?? [])
        .map((b) => b.vehicle)
        .filter((v): v is VehicleItem => v !== null);

    const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicles[0]?.id ?? '');
    const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId) ?? vehicles[0] ?? null;
    // booking that corresponds to the selected vehicle
    const selectedBooking = record.bookings?.find((b) => b.vehicle?.id === selectedVehicle?.id) ?? firstBooking ?? null;

    return (
        <div className="bg-[#fafbff] border-t border-[#ebe8ff] px-6 py-5">

            {/* ── Info grid ─────────────────────────────────────────── */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4">

                <DetailField label="Booking Date">
                    {formatDateOnly(bookingDateStr)}
                </DetailField>

                

                <DetailField label="Booking Status">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeClass}`}>
                        {statusLabel}
                    </span>
                </DetailField>

              
               


                

            </div>

            {/* ── Vehicles section ──────────────────────────────────── */}
            {vehicles.length > 0 && (
                <div className="mt-5">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Vehicles</p>
                        {vehicles.length > 1 && (
                            <select
                                value={selectedVehicleId}
                                onChange={(e) => setSelectedVehicleId(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                className="text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#4f00ff] focus:border-[#4f00ff] cursor-pointer"
                            >
                                {vehicles.map((v, idx) => (
                                    <option key={v.id} value={v.id}>
                                        Vehicle {idx + 1} — {v.brand} {v.model} ({v.registration_number})
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                    {selectedVehicle && (
                        <div className="bg-white border border-gray-100 rounded-xl p-4">
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-3">
                                <div>
                                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Vehicle Type</p>
                                    <p className="text-sm text-gray-800">{selectedVehicle.vehicle_type ? selectedVehicle.vehicle_type.replace("_", " ") : '—'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Brand</p>
                                    <p className="text-sm text-gray-800">{selectedVehicle.brand ? selectedVehicle.brand.charAt(0).toUpperCase() + selectedVehicle.brand.slice(1) : '—'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Model</p>
                                    <p className="text-sm text-gray-800">{selectedVehicle.model ? selectedVehicle.model.charAt(0).toUpperCase() + selectedVehicle.model.slice(1) : '—'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Fuel Type</p>
                                    <p className="text-sm text-gray-800">{selectedVehicle.fuel_type ? selectedVehicle.fuel_type.charAt(0).toUpperCase() + selectedVehicle.fuel_type.slice(1) : '—'}</p>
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

            {/* ── View Services button ──────────────────────────────── */}
            <div className="mt-4">
                <button
                    onClick={(e) => { e.stopPropagation(); onViewServices(record, selectedBooking?.id ?? record.id, selectedVehicle); }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#4f00ff] text-white hover:bg-[#3800cc] transition-colors"
                >
                    <Wrench className="h-4 w-4" />
                    View Services
                </button>
            </div>

            {/* ── Service Timeline ──────────────────────────────────── */}
            <ServiceTimeline status={String(statusRaw)} createdAt={record.created_at} />

        </div>
    );
}

// ─── Pagination helpers ───────────────────────────────────────────────────────

const PAGE_SIZE = 10;

interface PaginationMeta {
    total: number;
    page: number;
    hasMore: boolean;
}

function parseMeta(raw: unknown, currentPage: number, count: number): PaginationMeta {
    const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const inner = (obj['data'] && typeof obj['data'] === 'object' ? obj['data'] : obj) as Record<string, unknown>;
    const total = Number(inner['total'] ?? inner['total_count'] ?? inner['count'] ?? 0);
    const hasMore = total > 0 ? currentPage * PAGE_SIZE < total : count === PAGE_SIZE;
    return { total, page: currentPage, hasMore };
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ServiceHistoryPage() {
    const [activeTab, setActiveTab]       = useState<BookingStatus>('pending');
    const [records, setRecords]           = useState<BookingRecord[]>([]);
    const [loading, setLoading]           = useState(false);
    const [loadingMore, setLoadingMore]   = useState(false);
    const [search, setSearch]             = useState('');
    const [expandedId, setExpandedId]     = useState<string | null>(null);
    const [serviceModal, setServiceModal] = useState<ServiceModalState | null>(null);
    const [meta, setMeta]                 = useState<PaginationMeta>({ total: 0, page: 1, hasMore: false });

    useEffect(() => {
        let cancelled = false;
        async function fetchBookings() {
            setLoading(true);
            try {
                const res = await apiClient.get(
                    `/bookings/my-booking-groups?page=1&page_size=${PAGE_SIZE}&booking_status=${activeTab}`
                );
                const parsed = parseRecords(res.data);
                if (!cancelled) {
                    setRecords(parsed);
                    setMeta(parseMeta(res.data, 1, parsed.length));
                }
            } catch (err) {
                if (!cancelled) {
                    const e = err as { response?: { data?: { message?: string } } };
                    toast.error(e.response?.data?.message ?? 'Failed to load service history');
                    setRecords([]);
                    setMeta({ total: 0, page: 1, hasMore: false });
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        void fetchBookings();
        return () => { cancelled = true; };
    }, [activeTab]);

    const handleTabChange = (tab: BookingStatus) => {
        setSearch('');
        setExpandedId(null);
        setActiveTab(tab);
    };

    const handleLoadMore = async () => {
        const nextPage = meta.page + 1;
        setLoadingMore(true);
        try {
            const res = await apiClient.get(
                `/bookings/my-booking-groups?page=${nextPage}&page_size=${PAGE_SIZE}&booking_status=${activeTab}`
            );
            const parsed = parseRecords(res.data);
            setRecords((prev) => [...prev, ...parsed]);
            setMeta(parseMeta(res.data, nextPage, parsed.length));
        } catch (err) {
            const e = err as { response?: { data?: { message?: string } } };
            toast.error(e.response?.data?.message ?? 'Failed to load more');
        } finally {
            setLoadingMore(false);
        }
    };

    const getWorkshop  = (r: BookingRecord) => r.workshop?.name ?? '—';
    const getCustomer  = (r: BookingRecord) => r.client?.name ?? '—';
    const getBookingId = (r: BookingRecord) => r.id;
    const getVehicle   = (r: BookingRecord) => {
        const v = r.bookings?.[0]?.vehicle;
        return v ? `${v.brand} ${v.model}` : '—';
    };
    const getRegNum    = (r: BookingRecord) => r.bookings?.[0]?.vehicle?.registration_number ?? '';

    const filtered = records.filter((r) => {
        const q = search.toLowerCase();
        return (
            getBookingId(r)?.toString().toLowerCase().includes(q) ||
            getWorkshop(r).toLowerCase().includes(q) ||
            getCustomer(r).toLowerCase().includes(q) ||
            getVehicle(r).toLowerCase().includes(q) ||
            getRegNum(r).toLowerCase().includes(q)
        );
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink className="text-gray-500 font-medium hover:text-gray-900 transition-colors">
                                Home
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage className="font-semibold text-gray-900">Service History</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
                <h1 className="text-[32px]! font-bold text-gray-900! opacity-100 relative">
                    Service History
                </h1>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-1 border-b border-gray-200">
                {TABS.map((tab) => (
                    <button
                        key={tab.value}
                        onClick={() => handleTabChange(tab.value)}
                        className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors select-none ${
                            activeTab === tab.value
                                ? 'border-b-2 border-[#4f00ff] text-[#4f00ff] bg-[#f0ebff]'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Search */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="Search by booking ID, workshop, vehicle or customer..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setExpandedId(null); }}
                        className="pl-9 h-10 border-gray-200 text-sm focus-visible:ring-[#4f00ff] w-full bg-white"
                    />
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-6 w-6 animate-spin text-[#4f00ff]" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center py-20 text-center">
                    <ClipboardList className="h-10 w-10 text-gray-300 mb-3" />
                    <p className="text-sm font-medium text-gray-600">
                        {search ? 'No records match your search' : `No ${STATUS_LABEL[activeTab].toLowerCase()} bookings found`}
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm min-w-150">
                            <thead>
                                <tr className="border-b border-gray-100 bg-[#F8F9FA]">
                                    <th className="text-left px-6 py-3.5 text-[12px] font-semibold text-gray-500 uppercase tracking-wider">Workshop Name</th>
                                    <th className="text-left px-6 py-3.5 text-[12px] font-semibold text-gray-500 uppercase tracking-wider">Client Name</th>
                                    <th className="text-left px-6 py-3.5 text-[12px] font-semibold text-gray-500 uppercase tracking-wider">Vehicles</th>
                                    <th className="text-left px-6 py-3.5 text-[12px] font-semibold text-gray-500 uppercase tracking-wider">Created At</th>
                                    <th className="w-10" />
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((record, idx) => {
                                    const rowId      = record.id || String(idx);
                                    const isExpanded = expandedId === rowId;
                                    return (
                                        <Fragment key={rowId}>
                                            <tr
                                                onClick={() => setExpandedId((prev) => (prev === rowId ? null : rowId))}
                                                className={`border-b border-gray-50 cursor-pointer transition-colors select-none ${
                                                    isExpanded ? 'bg-[#f5f3ff] border-b-0' : 'hover:bg-gray-50/60'
                                                }`}
                                            >
                                                <td className="px-6 py-4 text-sm text-gray-700">{getWorkshop(record)}</td>
                                                <td className="px-6 py-4 text-sm text-gray-700">{getCustomer(record)}</td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full bg-[#f0ebff] text-[#4f00ff] text-xs font-semibold">
                                                        {record.bookings?.filter((b) => b.vehicle !== null).length ?? 0}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                                                    {formatDateTime(record.created_at)}
                                                </td>
                                                <td className="px-3 py-4">
                                                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-[#4f00ff]' : ''}`} />
                                                </td>
                                            </tr>
                                            {isExpanded && (
                                                <tr>
                                                    <td colSpan={5} className="p-0">
                                                        <DetailCard
                                                            record={record}
                                                            activeTab={activeTab}
                                                            onViewServices={(r, bookingId, vehicle) => setServiceModal({ record: r, bookingId, vehicle })}
                                                        />
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Load More */}
            {!loading && meta.hasMore && (
                <div className="flex justify-center pt-2 pb-4">
                    <button
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium bg-white border border-gray-200 text-[#4f00ff] hover:bg-[#f0ebff] hover:border-[#ebe8ff] transition-colors disabled:opacity-60"
                    >
                        {loadingMore ? (
                            <><Loader2 className="h-4 w-4 animate-spin" /> Loading…</>
                        ) : (
                            <>Load More {meta.total > 0 && <span className="text-gray-400 font-normal">({records.length} / {meta.total})</span>}</>
                        )}
                    </button>
                </div>
            )}

            <ServiceModal state={serviceModal} onClose={() => setServiceModal(null)} />
        </div>
    );
}
