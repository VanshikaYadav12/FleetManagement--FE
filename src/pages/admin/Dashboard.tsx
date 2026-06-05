import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { TrendingUp, Car, TriangleAlert } from 'lucide-react';

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatsCard
            variant="hero"
            accentTop="green"
            title="Active Clients"
            value="1,284"
            icon={TrendingUp}
            iconColor="text-emerald-600"
            badge="+12%"
            badgeTone="green"
          />
          <StatsCard
            variant="hero"
            accentTop="blue"
            title="Fleet Utilization"
            value="94.2%"
            icon={Car}
            iconColor="text-sky-600"
            badge="Optimal"
            badgeTone="blue"
          />
          <StatsCard
            variant="hero"
            accentTop="red"
            title="Maintenance Alerts"
            value="24"
            icon={TriangleAlert}
            iconColor="text-red-600"
            badge="8 Urgent"
            badgeTone="red"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
