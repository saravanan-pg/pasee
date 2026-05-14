import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopNavbar from '../components/TopNavbar';
import { useHotel } from '../context/HotelContext';
import { X, AlertTriangle, XCircle, CheckCircle, Info } from 'lucide-react';

export default function DashboardLayout() {
  const { notifications = [], dismissNotification } = useHotel();
  const unreadNotifications = notifications.filter((n) => !n.read);

  return (
    <>
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <div className="ml-[250px] transition-all duration-300 relative">
        <TopNavbar />

        <main className="p-6">
          <Outlet />
        </main>

        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
          {unreadNotifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-start gap-3 p-4 rounded-xl shadow-2xl border w-80 ${
                n.type === 'warning'
                  ? 'border-amber-300 bg-amber-50'
                  : n.type === 'error'
                  ? 'border-red-300 bg-red-50'
                  : n.type === 'success'
                  ? 'border-emerald-300 bg-emerald-50'
                  : 'border-blue-300 bg-blue-50'
              }`}
            >
              <div className="mt-0.5">
                {n.type === 'warning' ? (
                  <AlertTriangle size={20} className="text-amber-600" />
                ) : n.type === 'error' ? (
                  <XCircle size={20} className="text-red-600" />
                ) : n.type === 'success' ? (
                  <CheckCircle size={20} className="text-emerald-600" />
                ) : (
                  <Info size={20} className="text-blue-600" />
                )}
              </div>

              <div className="flex-1">
                <h4
                  className={`text-sm font-black ${
                    n.type === 'warning'
                      ? 'text-amber-900'
                      : n.type === 'error'
                      ? 'text-red-900'
                      : n.type === 'success'
                      ? 'text-emerald-900'
                      : 'text-blue-900'
                  }`}
                >
                  {n.title}
                </h4>

                <p
                  className={`text-xs mt-1 font-medium ${
                    n.type === 'warning'
                      ? 'text-amber-800/80'
                      : n.type === 'error'
                      ? 'text-red-800/80'
                      : n.type === 'success'
                      ? 'text-emerald-800/80'
                      : 'text-blue-800/80'
                  }`}
                >
                  {n.message}
                </p>
              </div>

              <button
                onClick={() => dismissNotification(n.id)}
                className={`transition-colors ${
                  n.type === 'warning'
                    ? 'text-amber-400 hover:text-amber-600'
                    : n.type === 'error'
                    ? 'text-red-400 hover:text-red-600'
                    : n.type === 'success'
                    ? 'text-emerald-400 hover:text-emerald-600'
                    : 'text-blue-400 hover:text-blue-600'
                }`}
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
    </>
  );
}
