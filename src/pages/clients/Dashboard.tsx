import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { JobStatusChart } from "@/components/dashboard/JobStatusChart";
import { JobLocationsCard } from "@/components/dashboard/JobLocationsCard";
import { RecentJobsTable } from "@/components/dashboard/RecentJobsTable";
import { 
  FileText, 
  CheckCircle2, 
  Building2, 
  Users, 
  Clock, 
  DollarSign 
} from "lucide-react";

export default function Dashboard() {
  return (
    <div className="flex flex-col gap-6">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatsCard 
            title="Active Jobs" 
            value="135" 
            icon={FileText} 
            iconBgColor="bg-indigo-50" 
            iconColor="text-[#4f00ff]" 
          />
          <StatsCard 
            title="Completed Jobs" 
            value="1,234" 
            icon={CheckCircle2} 
            iconBgColor="bg-green-50" 
            iconColor="text-green-500" 
          />
          <StatsCard 
            title="Active Workshops" 
            value="156" 
            icon={Building2} 
            iconBgColor="bg-purple-50" 
            iconColor="text-purple-500" 
          />
          <StatsCard 
            title="Total Clients" 
            value="842" 
            icon={Users} 
            iconBgColor="bg-pink-50" 
            iconColor="text-pink-500" 
          />
          <StatsCard 
            title="Pickup Pending" 
            value="25" 
            icon={Clock} 
            iconBgColor="bg-yellow-50" 
            iconColor="text-yellow-500" 
          />
          <StatsCard 
            title="Monthly Revenue" 
            value="₹71,000" 
            icon={DollarSign} 
            iconBgColor="bg-emerald-50" 
            iconColor="text-emerald-500" 
          />
        </div>

        {/* Charts Row */}
        <DashboardCharts />

        {/* Status Breakdown & Map Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <JobStatusChart />
          <JobLocationsCard />
        </div>

        {/* Recent Jobs Table */}
        <RecentJobsTable />
        
    </div>
  );
}
