import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import { toast } from 'react-hot-toast';
import { Loader2, Car, ArrowLeft, ClipboardList } from 'lucide-react';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

// ─── Types ─────────────────────────────────────────────────────────────────────

type BookingStatus = 'pending' | 'on_hold' | 'completed' | 'waiting_for_approval';

interface ServiceItem {
    id: string;
    service_name: string;
    status: string;
}

interface JobCard {
    id: string;
    status: string;
    assigned_to: string | null;
    services: ServiceItem[];
}

interface VehicleBooking {
    id: string;
    booking_date: string;
    booking_time?: string;
    booking_status: BookingStatus;
    admin_confirmed: boolean;
    created_at?: string;
    job_card: JobCard | null;
}

interface VehicleInfo {
    id: string;
    brand: string;
    model: string;
    registration_number: string;
    vehicle_type?: string;
    fuel_type?: string;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const TIMELINE_STEPS = [
    { key: 'request_submitted',   label: 'Request Submitted' },
    { key: 'vehicles_dropped',    label: 'Vehicles Dropped' },
    { key: 'diagnosis_complete',  label: 'Diagnosis Complete' },
    { key: 'service_in_progress', label: 'Service In Progress' },
    { key: 'quality_check',       label: 'Quality Check' },
    { key: 'ready_for_pickup',    label: 'Ready for Pickup' },
] as const;

const STATUS_STEP: Record<string, number> = {
    pending: 1,
    on_hold: 2,
    waiting_for_approval: 4,
    completed: 6,
};

const STATUS_BADGE: Record<string, string> = {
    pending:              'bg-yellow-100 text-yellow-700',
    on_hold:              'bg-orange-100 text-orange-700',
    completed:            'bg-green-100 text-green-700',
    waiting_for_approval: 'bg-blue-100 text-blue-700',
    in_progress:          'bg-blue-100 text-blue-700',
    cancelled:            'bg-red-100 text-red-600',
};

// ─── Helpers ────────────────────────────────────────────────────────────────────

function badgeClass(s?: string) {
    if (!s) return 'bg-gray-100 text-gray-600';
    return STATUS_BADGE[s.toLowerCase()] ?? 'bg-gray-100 text-gray-600';
}

function labelOf(s?: string) {
    if (!s) return '—';
    return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function fmtDate(d?: string) {
    if (!d) return '—';
    const dt = new Date(d);
    return isNaN(dt.getTime()) ? '—' : dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ─── Main Page ──────────────────────────────────────────────────────────────────

export default function VehicleServiceHistoryPage() {
    const { vehicleId } = useParams<{ vehicleId: string }>();
    const navigate = useNavigate();

    const [bookings, setBookings]   = useState<VehicleBooking[]>([]);
    const [vehicle, setVehicle]     = useState<VehicleInfo | null>(null);
    const [loading, setLoading]     = useState(true);

    useEffect(() => {
        if (!vehicleId) return;
        let cancelled = false;

        async function load() {
            setLoading(true);
            try {
                const res = await apiClient.get(`/bookings/vehicles/${vehicleId}/bookings`);
                if (!cancelled) {
                    const data = res.data?.data ?? {};
                    setBookings(data.bookings ?? []);
                    // vehicle info may come with bookings or separately
                    if (data.vehicle) setVehicle(data.vehicle as VehicleInfo);
                }
            } catch (err) {
                if (!cancelled) {
                    const e = err as { response?: { data?: { message?: string } } };
                    toast.error(e.response?.data?.message ?? 'Failed to load service history');
                    setBookings([]);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        void load();
        return () => { cancelled = true; };
    }, [vehicleId]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/client/dashboard" className="text-gray-500 font-medium hover:text-gray-900 transition-colors">
                                Home
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/client/vehicles" className="text-gray-500 font-medium hover:text-gray-900 transition-colors">
                                Vehicle Management
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage className="font-semibold text-gray-900">Service History</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/client/vehicles')}
                        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-700"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-[32px]! font-bold text-gray-900! opacity-100 z-20 relative">Service History</h1>
                        {vehicle && (
                            <p className="text-sm text-gray-500">
                                {vehicle.brand} {vehicle.model} &bull; <span className="font-mono font-semibold">{vehicle.registration_number}</span>
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center py-24">
                    <Loader2 className="h-7 w-7 animate-spin text-[#4f00ff]" />
                </div>
            ) : bookings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-gray-100">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                        <Car className="h-8 w-8 text-gray-300" />
                    </div>
                    <p className="text-base font-semibold text-gray-700">No service history found</p>
                    <p className="text-sm text-gray-400 mt-1">This vehicle has no service bookings yet.</p>
                </div>
            ) : (
                <div className="space-y-5">
                    <p className="text-sm text-gray-500">
                        {bookings.length} service {bookings.length === 1 ? 'record' : 'records'} found
                    </p>

                    {bookings.map((booking, idx) => {
                        const completedCount = STATUS_STEP[booking.booking_status] ?? 1;
                        const services = booking.job_card?.services ?? [];

                        return (
                            <div key={booking.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                {/* Card header */}
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-[#f0ebff] flex items-center justify-center shrink-0">
                                            <ClipboardList className="h-4 w-4 text-[#4f00ff]" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-800">Service #{idx + 1}</p>
                                            <p className="text-xs text-gray-400 font-mono">{booking.id.slice(0, 8)}…</p>
                                        </div>
                                    </div>
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${badgeClass(booking.booking_status)}`}>
                                        {labelOf(booking.booking_status)}
                                    </span>
                                </div>

                                <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Left: info + services */}
                                    <div className="space-y-5">
                                        {/* Info grid */}
                                        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                                            <div>
                                                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Booking Date</p>
                                                <p className="text-sm text-gray-800 font-medium">{fmtDate(booking.booking_date)}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Admin Confirmed</p>
                                                <p className="text-sm text-gray-800 font-medium">{booking.admin_confirmed ? 'Yes' : 'No'}</p>
                                            </div>
                                            {booking.job_card && (
                                                <div>
                                                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Job Card Status</p>
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${badgeClass(booking.job_card.status)}`}>
                                                        {labelOf(booking.job_card.status)}
                                                    </span>
                                                </div>
                                            )}
                                            {booking.created_at && (
                                                <div>
                                                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Created At</p>
                                                    <p className="text-sm text-gray-800">{fmtDate(booking.created_at)}</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Services */}
                                        <div>
                                            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Services</p>
                                            {services.length === 0 ? (
                                                <p className="text-xs text-gray-400 italic">No services recorded</p>
                                            ) : (
                                                <div className="space-y-2">
                                                    {services.map((svc) => (
                                                        <div key={svc.id} className="flex items-center justify-between px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl">
                                                            <p className="text-sm text-gray-800 capitalize font-medium">{svc.service_name}</p>
                                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${badgeClass(svc.status)}`}>
                                                                {labelOf(svc.status)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right: timeline */}
                                    <div>
                                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Service Timeline</p>
                                        <div className="space-y-0">
                                            {TIMELINE_STEPS.map((step, i) => {
                                                const isDone = i < completedCount;
                                                const isLast = i === TIMELINE_STEPS.length - 1;
                                                const lineActive = isDone && i + 1 < completedCount;
                                                return (
                                                    <div key={step.key} className="flex gap-3">
                                                        <div className="flex flex-col items-center">
                                                            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                                                                isDone
                                                                    ? 'bg-emerald-500 border-emerald-500'
                                                                    : 'bg-white border-gray-200'
                                                            }`}>
                                                                {isDone && (
                                                                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                )}
                                                            </div>
                                                            {!isLast && (
                                                                <div className={`w-0.5 h-8 ${lineActive ? 'bg-emerald-400' : 'bg-gray-200'}`} />
                                                            )}
                                                        </div>
                                                        <div className="pt-1 pb-1">
                                                            <p className={`text-sm font-medium ${isDone ? 'text-gray-900' : 'text-gray-400'}`}>
                                                                {step.label}
                                                            </p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
