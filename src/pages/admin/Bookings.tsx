import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function AdminBookings() {
  return (
    <DashboardLayout>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
        <p className="text-sm text-slate-600">Manage and review fleet bookings from this view.</p>
      </div>
    </DashboardLayout>
  );
}
