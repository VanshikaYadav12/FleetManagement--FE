// src/routes/AppRoutes.tsx
import { Routes, Route } from 'react-router-dom';
import ReportsPage from '../pages/clients/Reports';
import ProtectedRoute from './ProtectedRoute';

import Login from '../pages/admin/Login';
import Dashboard from '../pages/admin/Dashboard';
import Clients from '../pages/admin/Clients';
import ClientLogin from '../pages/Login';
import ClientLayout from '../components/layout/ClientLayout';
import Dashboard2 from '../pages/clients/Dashboard';
import VehiclesPage from '../pages/clients/Vehicles';
import ServiceHistoryPage from '../pages/clients/ServiceHistory';
import VehicleServiceHistoryPage from '../pages/clients/VehicleServiceHistory';
import BillingsPage from '../pages/clients/Billings';
import BookingsPage from '../pages/clients/Bookings';
import NotFound from '../pages/admin/NotFound';
import WorkshopLogin from '@/pages/workshop/WorkshopLogin';
import DashboardPage from '@/pages/workshop/Dashboard';
import JobManagement from '@/pages/workshop/job-management/JobManagement';
import ServiceManagement from '@/pages/workshop/service-management/ServiceManagement';
import Workshops from '@/pages/admin/workshop/Workshop';
import Homepage from '@/pages/homepage/Homepage';
import AdminVehiclesPage from '../pages/admin/Vehicles';
import AdminBookings from '../pages/admin/Bookings';
import DiagnosisAndEstimateModule from '@/pages/workshop/diagnosis-and-estimate/DiagnosisAndEstimateModule';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Homepage />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/client/login" element={<ClientLogin />} />
      <Route path="/workshop/login" element={<WorkshopLogin />} />

      {/* Protected Admin Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/workshops" element={<Workshops />} />
        <Route path="/vehicles" element={<AdminVehiclesPage />} />
        <Route path="/bookings" element={<AdminBookings />} />
      </Route>

      {/* Protected Client Routes */}
      <Route element={<ProtectedRoute />}>
        {/* <Route path="/" element={<Dashboard />} /> */}
        <Route path="/client" element={<ClientLayout />}>
          <Route path="dashboard" element={<Dashboard2 />} />
          <Route path="vehicles" element={<VehiclesPage />} />

          <Route path="billing" element={<BillingsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="service-history" element={<ServiceHistoryPage />} />
          <Route path="service-history/:vehicleId" element={<VehicleServiceHistoryPage />} />

          <Route path="bookings" element={<BookingsPage />} />

        </Route>

        {/* workshop routes */}
        <Route element={<ProtectedRoute />}>
          {/* nested routes of workshop */}
          <Route path="/workshop/service-management" element={<ServiceManagement />} />
          <Route path="/workshop/dashboard" element={<DashboardPage />} />
          <Route path="/workshop/job-management" element={<JobManagement />} />
          <Route path="/workshop/diagnosis-and-estimate" element={<DiagnosisAndEstimateModule />} />
        </Route>

      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
