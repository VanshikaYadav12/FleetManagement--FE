import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';



export default function ClientLayout() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-65 min-w-0">
        <Header />
        <main className="flex-1 p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
