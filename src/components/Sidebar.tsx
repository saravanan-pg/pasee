import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  UtensilsCrossed,
  Package,
  Warehouse,
  Users,
  UserCog,
  Settings,
  ChevronLeft,
  ChevronRight,
  LucideIcon,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type NavItem = {
  path: string;
  label: string;
  icon: LucideIcon;
  roles?: string[]; // Optional roles that can see this item
};

const navItems: NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'Administrator', 'Manager'] },
  { path: '/dining', label: 'Dining', icon: UtensilsCrossed, roles: ['super_admin', 'Administrator', 'Manager', 'Server'] },
  { path: '/items', label: 'Items', icon: Package, roles: ['super_admin', 'Administrator', 'Manager'] },
  { path: '/inventory', label: 'Item Management', icon: Warehouse, roles: ['super_admin', 'Administrator', 'Manager'] },
  { path: '/customers', label: 'Customers', icon: Users, roles: ['super_admin', 'Administrator', 'Manager', 'Server'] },
  { path: '/employees', label: 'Employees', icon: UserCog, roles: ['super_admin', 'Administrator'] },
  { path: '/sales', label: 'Sales', icon: TrendingUp, roles: ['super_admin', 'Administrator', 'Manager'] },
  { path: '/settings', label: 'Settings', icon: Settings, roles: ['super_admin', 'Administrator'] },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const { user } = useAuth();
  const location = useLocation();

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-sidebar text-white z-40 flex flex-col transition-all duration-300 shadow-sidebar ${
        collapsed ? 'w-[72px]' : 'w-[250px]'
      }`}
    >
      {/* Logo */}
      <div
        className={`flex items-center h-16 border-b border-white/10 ${
          collapsed ? 'justify-center px-2' : 'px-4'
        }`}
      >
        {collapsed ? (
          <img
            src="/logo-white.svg"
            alt="Pasee"
            className="w-10 h-10 object-contain"
          />
        ) : (
          <img
            src="/logo-white.svg"
            alt="Pasee"
            className="h-10 w-auto object-contain animate-fade-in"
          />
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems
          .filter(item => !item.roles || (user?.role && item.roles.includes(user.role)))
          .map((item: NavItem) => {
          const isActive =
            location.pathname === item.path ||
            (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`${isActive ? 'sidebar-link-active' : 'sidebar-link'} ${
                collapsed ? 'justify-center px-0' : ''
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={20} className="flex-shrink-0" />
              {!collapsed && <span className="animate-fade-in">{item.label}</span>}
            </NavLink>
          );
        })}


      </nav>

      {/* Collapse button */}
      <div className="px-3 py-3 border-t border-white/10">
        <button
          onClick={() => setCollapsed((prev: boolean) => !prev)}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-sidebar-hover transition-all text-sm"
        >
          {collapsed ? (
            <ChevronRight size={18} />
          ) : (
            <>
              <ChevronLeft size={18} />
              <span className="animate-fade-in">Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

export function useSidebarWidth(): number {
  return 250;
}
