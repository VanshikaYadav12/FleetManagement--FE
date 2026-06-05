import { DashboardLayout } from "@/components/layout/DashboardLayout";

const DashboardPage = () => {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Workshop Dashboard</h1>
        <p>Welcome to the Workshop Dashboard! Here you can manage all your workshop-related activities, including AI damage scans, service management, job tracking, and more. Use the sidebar to navigate through different modules and stay on top of your workshop operations.</p>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;