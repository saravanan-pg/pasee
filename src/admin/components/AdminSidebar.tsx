import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  Bike,
  Users,
  BarChart3,
  Wallet,
  Settings,
  LifeBuoy,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

const AdminSidebar: React.FC = () => {
  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { name: 'Orders', icon: ShoppingBag, path: '/admin/orders' },
    { name: 'Restaurants', icon: UtensilsCrossed, path: '/admin/restaurants' },
    { name: 'Delivery Partners', icon: Bike, path: '/admin/riders' },
    { name: 'Customers', icon: Users, path: '/admin/customers' },
    { name: 'Reports', icon: BarChart3, path: '/admin/reports' },
    { name: 'Earnings', icon: Wallet, path: '/admin/earnings' },
    { name: 'Settings', icon: Settings, path: '/admin/settings' },
    { name: 'Support', icon: LifeBuoy, path: '/admin/support' },
  ];

  return (
    <div className="w-64 h-screen bg-sidebar text-white fixed left-0 top-0 overflow-y-auto flex flex-col z-50">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-brand-yellow rounded-xl flex items-center justify-center">
          <span className="text-sidebar font-bold text-xl">P</span>
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Pasee Admin</h1>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Super Admin Panel</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex items-center justify-between px-3 py-3 rounded-xl transition-all duration-200 group
              ${isActive
                ? 'bg-brand-yellow text-sidebar shadow-lg'
                : 'text-gray-400 hover:bg-sidebar-hover hover:text-white'}
            `}
          >
            <div className="flex items-center gap-3">
              <item.icon size={20} />
              <span className="font-medium text-sm">{item.name}</span>
            </div>
            <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      <div className="p-4 space-y-3">
        <Link
          to="/dashboard"
          className="flex items-center justify-center gap-2 w-full py-3 bg-brand-green text-white rounded-xl text-xs font-bold shadow-lg shadow-brand-green/20 hover:scale-[1.02] transition-all active:scale-[0.98]"
        >
          <ExternalLink size={14} />
          Switch to POS
        </Link>

        <div className="bg-sidebar-hover/50 rounded-2xl p-4 border border-white/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-brand-green flex items-center justify-center text-xs font-bold text-white">
              JD
            </div>
            <div>
              <p className="text-xs font-bold truncate">John Doe</p>
              <p className="text-[10px] text-gray-400">Super Admin</p>
            </div>
          </div>
          <button className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;
