import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  FileText,
  Users,
  Car,
  BarChart3,
  Bell,
  Settings,
  BookAIcon,
  LogOut,
  ChartNoAxesCombined,
  CalendarCheck,
  Wrench,
} from 'lucide-react';

const clientItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
  { name: 'Service Requests', icon: ClipboardList, path: '/admin/service-requests' },
  { name: 'Job Cards', icon: FileText, path: '/admin/job-cards' },
  { name: 'Workshops', icon: Wrench, path: '/admin/workshops' },
  { name: 'Clients', icon: Users, path: '/admin/clients' },
  { name: 'Vehicles', icon: Car, path: '/admin/vehicles' },
  { name: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
  { name: 'Notifications', icon: Bell, path: '/admin/notifications' },
  { name: 'Settings', icon: Settings, path: '/admin/settings' },
];

const aggregatorItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Client', path: '/vehicles', icon: Car },
  { name: 'Workshop', path: '/maintenance', icon: Wrench },
  { name: 'Services', path: '/issues', icon: FileText },
  { name: 'Billings', path: '/raise-service', icon: BookAIcon },
  { name: 'Notifications', path: '/bookings', icon: CalendarCheck },
  { name: 'Approval', path: '/billing', icon: ChartNoAxesCombined },
  { name: 'Invoices', path: '/reports', icon: BarChart3 },
];

export function Sidebar() {
  const location = useLocation();
  const role = localStorage.getItem('role');
  const sidebarItems = role === 'client' ? clientItems : aggregatorItems;

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('role');
  };

  const loginPath =
    role === 'admin' ? '/admin/login' : role === 'workshop' ? '/workshop/login' : '/client/login';

  const brandTitle = 'Fleet Management';

  return (
    <aside className="w-65 h-screen bg-[#eceef6] text-slate-700 flex flex-col fixed left-0 top-0 border-r border-[#d9dde8]">
      <div className="px-6 pt-7 pb-5 border-b border-[#d9dde8]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center shrink-0 shadow-sm">
            <span className="text-white font-bold text-sm tracking-tight">F</span>
          </div>
          <div className="min-w-0">
            <p className="font-bold text-emerald-900 text-base leading-tight tracking-tight truncate">
              {brandTitle}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {sidebarItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path === '/admin/dashboard' && location.pathname === '/admin');

          return (
            <Link
              key={item.name}
              to={item.path}
              className={[
                'group flex items-center gap-3 px-3 py-2.5 rounded-md text-[14px] font-medium transition-colors duration-150 border-r-[5px]',
                isActive
                  ? 'bg-[#dff5ea] text-[#14532d] border-r-[#166534] shadow-[inset_0_0_0_1px_rgba(22,101,52,0.06)]'
                  : 'text-[#4a5568] bg-transparent border-r-transparent hover:text-[#1e293b]',
              ].join(' ')}
            >
              <item.icon
                className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#166534]' : 'text-[#5c6578] group-hover:text-[#334155]'}`}
                strokeWidth={isActive ? 2.25 : 2}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-[#d9dde8] p-4">
        <Link
          to={loginPath}
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Log out
        </Link>
      </div>
    </aside>
  );
}
