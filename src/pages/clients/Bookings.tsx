import { useState, useEffect } from 'react';
import { apiClient } from '@/api/apiClient';
import { Input } from '@/components/ui/input';
import { toast } from 'react-hot-toast';
import { Loader2, Search, CalendarClock } from 'lucide-react';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

// ─── Types ───────────────────────────────────────────────────────────────────

type BookingStatus = 'pending' | 'on_hold' | 'completed' | 'waiting_for_approval';

interface BookingGroup {
    id: string;
    booking_id?: string;
    vehicle_name?: string;
    vehicle_id?: string;
    registration_number?: string;
    customer_name?: string;
    service_type?: string | string[];
    booking_status?: string;
    scheduled_date?: string;
    created_at?: string;
    notes?: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const TABS: { label: string; value: BookingStatus }[] = [
    { label: 'Pending', value: 'pending' },
    { label: 'On Hold', value: 'on_hold' },
    { label: 'Completed', value: 'completed' },
    { label: 'Waiting for Approval', value: 'waiting_for_approval' },
];

const STATUS_BADGE: Record<BookingStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    on_hold: 'bg-orange-100 text-orange-700',
    completed: 'bg-green-100 text-green-700',
    waiting_for_approval: 'bg-blue-100 text-blue-700',
};

const STATUS_LABEL: Record<BookingStatus, string> = {
    pending: 'Pending',
    on_hold: 'On Hold',
    completed: 'Completed',
    waiting_for_approval: 'Waiting for Approval',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(dateStr?: string): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function getServiceLabel(service?: string | string[]): string {
    if (!service) return '—';
    if (Array.isArray(service)) return service.join(', ');
    return service;
}

function parseBookings(raw: unknown): BookingGroup[] {
    if (Array.isArray(raw)) return raw as BookingGroup[];
    const obj = raw as Record<string, unknown> | null | undefined;
    if (!obj) return [];
    if (Array.isArray(obj.data)) return obj.data as BookingGroup[];
    if (Array.isArray(obj.results)) return obj.results as BookingGroup[];
    if (Array.isArray(obj.bookings)) return obj.bookings as BookingGroup[];
    return [];
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function BookingsPage() {
    const [activeTab, setActiveTab] = useState<BookingStatus>('pending');
    const [bookings, setBookings] = useState<BookingGroup[]>([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');

    // Fetch whenever the active tab changes — stable dep, no infinite render
    useEffect(() => {
        let cancelled = false;

        async function fetchBookings() {
            setLoading(true);
            try {
                const response = await apiClient.get(
                    `/bookings/my-booking-groups?booking_status=${activeTab}`
                );
                if (!cancelled) {
                    setBookings(parseBookings(response.data));
                }
            } catch (err) {
                if (!cancelled) {
                    const e = err as { response?: { data?: { message?: string } } };
                    toast.error(
                        e.response?.data?.message ?? 'Failed to load bookings'
                    );
                    setBookings([]);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        void fetchBookings();
        return () => {
            cancelled = true;
        };
    }, [activeTab]);

    // Reset search when switching tabs so stale queries don't carry over
    const handleTabChange = (tab: BookingStatus) => {
        setSearch('');
        setActiveTab(tab);
    };

    const filtered = bookings.filter((b) => {
        const q = search.toLowerCase();
        return (
            (b.booking_id ?? b.id)?.toLowerCase().includes(q) ||
            b.vehicle_name?.toLowerCase().includes(q) ||
            b.registration_number?.toLowerCase().includes(q) ||
            b.customer_name?.toLowerCase().includes(q) ||
            false
        );
    });

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div className="flex flex-col gap-2">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink
                                href="/"
                                className="text-gray-500 font-medium hover:text-gray-900 transition-colors"
                            >
                                Home
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage className="font-semibold text-gray-900">
                                My Bookings
                            </BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
                <h1 className="text-[32px]! font-bold text-gray-900! opacity-100 z-50 relative">
                    My Bookings
                </h1>
            </div>

            {/* Status tabs */}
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

            {/* Search bar */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="Search by booking ID, vehicle or customer…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 h-10 border-gray-200 text-sm focus-visible:ring-[#4f00ff] w-full bg-white"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="h-6 w-6 animate-spin text-[#4f00ff]" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <CalendarClock className="h-10 w-10 text-gray-300 mb-3" />
                        <p className="text-sm font-medium text-gray-600">
                            {search
                                ? 'No bookings match your search'
                                : `No ${STATUS_LABEL[activeTab].toLowerCase()} bookings found`}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/50">
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Booking ID
                                    </th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Vehicle
                                    </th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Customer
                                    </th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Service
                                    </th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.map((booking) => (
                                    <tr
                                        key={booking.id}
                                        className="hover:bg-gray-50/60 transition-colors"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-[#4f00ff] font-semibold text-sm">
                                                #{booking.booking_id ?? booking.id}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-gray-900 text-sm">
                                                {booking.vehicle_name || '—'}
                                            </p>
                                            {booking.registration_number && (
                                                <p className="text-xs font-mono text-gray-400 mt-0.5">
                                                    {booking.registration_number}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-gray-700 text-sm">
                                            {booking.customer_name || '—'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 text-sm max-w-55">
                                            <span className="line-clamp-2">
                                                {getServiceLabel(booking.service_type)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    STATUS_BADGE[activeTab]
                                                }`}
                                            >
                                                {STATUS_LABEL[activeTab]}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 text-sm whitespace-nowrap">
                                            {formatDate(
                                                booking.scheduled_date ?? booking.created_at
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
