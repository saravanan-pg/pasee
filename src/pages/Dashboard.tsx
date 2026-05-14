import { useHotel } from '../context/HotelContext';
import { formatCurrency } from '../utils/currencyUtils';
import {
  IndianRupee, ShoppingCart, Users, UtensilsCrossed, AlertTriangle,
  TrendingUp, Clock, CreditCard, Package, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, subDays } from 'date-fns';

export default function Dashboard() {
  const { orders, items, tables, customers, employees, bookings, settings } = useHotel();

  const completedOrders = orders.filter(o => o.status === 'completed');
  const totalSales = completedOrders.reduce((s, o) => s + o.total, 0);
  const todayOrders = completedOrders.filter(o => {
    const d = new Date(o.createdAt);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  });
  const todaySales = todayOrders.reduce((s, o) => s + o.total, 0);
  const availableTables = tables.filter(t => t.status === 'available').length;
  const trackedItems = items.filter(i => i.inventoryEnabled);
  const lowStockItems = trackedItems.filter(i => i.liveInventory <= i.minStock && i.liveInventory > 0);
  const outOfStockItems = trackedItems.filter(i => i.liveInventory === 0);

  // Top selling items
  const itemSales: Record<string, { name: string; qty: number; revenue: number }> = {};
  completedOrders.forEach(o => {
    o.items.forEach(oi => {
      if (!itemSales[oi.itemId]) itemSales[oi.itemId] = { name: oi.itemName, qty: 0, revenue: 0 };
      itemSales[oi.itemId].qty += oi.quantity;
      itemSales[oi.itemId].revenue += oi.total;
    });
  });
  const topItems = Object.values(itemSales).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  // Chart data - last 7 days
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayOrders = completedOrders.filter(o => new Date(o.createdAt).toDateString() === date.toDateString());
    return {
      date: format(date, 'EEE'),
      sales: Math.round(dayOrders.reduce((s, o) => s + o.total, 0) * 100) / 100,
      orders: dayOrders.length,
    };
  });

  // Employee role count
  const roleCounts = employees.reduce((acc, e) => {
    if (e.status === 'active') acc[e.role] = (acc[e.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Recent bookings
  const recentBookings = [...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  // Recent payments
  const recentPayments = completedOrders.slice(0, 5);

  const statCards = [
    { label: 'Total Sales', value: formatCurrency(totalSales, settings.currency), icon: IndianRupee, color: 'bg-emerald-500', lightColor: 'bg-emerald-50', textColor: 'text-emerald-600', change: '+12.5%', up: true },
    { label: 'Total Orders', value: completedOrders.length.toString(), icon: ShoppingCart, color: 'bg-blue-500', lightColor: 'bg-blue-50', textColor: 'text-blue-600', change: '+8.2%', up: true },
    { label: 'Available Tables', value: `${availableTables}/${tables.length}`, icon: UtensilsCrossed, color: 'bg-violet-500', lightColor: 'bg-violet-50', textColor: 'text-violet-600', change: '', up: true },
    { label: 'Customers', value: customers.length.toString(), icon: Users, color: 'bg-amber-500', lightColor: 'bg-amber-50', textColor: 'text-amber-600', change: '+3.1%', up: true },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="text-sm text-gray-500">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, i) => (
          <div key={card.label} className={`stat-card animate-slide-up stagger-${i + 1}`} style={{ animationFillMode: 'both' }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                {card.change && (
                  <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${card.up ? 'text-emerald-600' : 'text-red-600'}`}>
                    {card.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {card.change} vs last week
                  </div>
                )}
              </div>
              <div className={`${card.lightColor} p-3 rounded-xl`}>
                <card.icon size={22} className={card.textColor} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Low Stock Alert */}
      {(lowStockItems.length > 0 || outOfStockItems.length > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 animate-slide-up">
          <AlertTriangle size={20} className="text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-amber-800">Stock Alert</h3>
            <p className="text-sm text-amber-700 mt-0.5">
              {lowStockItems.length > 0 && `${lowStockItems.length} item(s) running low on stock. `}
              {outOfStockItems.length > 0 && `${outOfStockItems.length} item(s) out of stock.`}
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              {[...lowStockItems, ...outOfStockItems].slice(0, 5).map(item => (
                <span key={item.id} className={`badge ${item.liveInventory === 0 ? 'badge-danger' : 'badge-warning'}`}>
                  {item.image} {item.name} ({item.liveInventory} left)
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Sales Trend */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title flex items-center gap-2">
              <TrendingUp size={18} className="text-primary-600" />
              Sales Trend (7 Days)
            </h3>
            <span className="text-sm text-gray-500">Today: {formatCurrency(todaySales, settings.currency)}</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} tickFormatter={v => `${settings.currency}${v}`} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                  formatter={(value: any) => [formatCurrency(Number(value), settings.currency), 'Sales']}
                />
                <Area type="monotone" dataKey="sales" stroke="#0d9488" strokeWidth={2.5} fill="url(#salesGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title flex items-center gap-2">
              <ShoppingCart size={18} className="text-blue-600" />
              Orders (7 Days)
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                />
                <Bar dataKey="orders" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Top-Selling Items */}
        <div className="card">
          <h3 className="section-title mb-4">🔥 Top-Selling Items</h3>
          <div className="space-y-3">
            {topItems.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-amber-100 text-amber-700' :
                      i === 1 ? 'bg-gray-100 text-gray-600' :
                        i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-500'
                    }`}>
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.qty} sold</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-900">{formatCurrency(item.revenue, settings.currency)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Employee Roles + Recent Bookings */}
        <div className="space-y-5">
          {/* Roles */}
          <div className="card">
            <h3 className="section-title mb-3">👥 Employee Roles</h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(roleCounts).map(([role, count]) => (
                <div key={role} className="bg-gray-50 rounded-lg px-3 py-2.5 text-center">
                  <p className="text-lg font-bold text-gray-900">{count}</p>
                  <p className="text-xs text-gray-500">{role}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Bookings */}
          <div className="card">
            <h3 className="section-title mb-3 flex items-center gap-2">
              <Clock size={16} className="text-violet-600" />
              Recent Bookings
            </h3>
            <div className="space-y-2.5">
              {recentBookings.map(b => (
                <div key={b.id} className="flex items-center justify-between py-1.5">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{b.customerName}</p>
                    <p className="text-xs text-gray-500">{b.date} at {b.time} · {b.partySize} guests</p>
                  </div>
                  <span className={`badge ${b.status === 'confirmed' ? 'badge-success' :
                      b.status === 'pending' ? 'badge-warning' :
                        b.status === 'cancelled' ? 'badge-danger' : 'badge-info'
                    }`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Payments + Inventory */}
        <div className="space-y-5">
          {/* Recent Payments */}
          <div className="card">
            <h3 className="section-title mb-3 flex items-center gap-2">
              <CreditCard size={16} className="text-emerald-600" />
              Recent Payments
            </h3>
            <div className="space-y-2.5">
              {recentPayments.map(o => (
                <div key={o.id} className="flex items-center justify-between py-1.5">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{o.customerName}</p>
                    <p className="text-xs text-gray-500">{o.paymentMethod} · #{o.id.slice(-4)}</p>
                  </div>
                  <span className="text-sm font-semibold text-emerald-600">{formatCurrency(o.total, settings.currency)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Inventory Summary */}
          <div className="card">
            <h3 className="section-title mb-3 flex items-center gap-2">
              <Package size={16} className="text-blue-600" />
              Inventory Summary
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Tracked Items</span>
                <span className="text-sm font-semibold text-gray-900">{trackedItems.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">In Stock</span>
                <span className="badge badge-success">{trackedItems.filter(i => i.liveInventory > i.minStock).length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Low Stock</span>
                <span className="badge badge-warning">{lowStockItems.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Out of Stock</span>
                <span className="badge badge-danger">{outOfStockItems.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
