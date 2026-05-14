import { useState, useMemo } from 'react';
import { useHotel } from '../context/HotelContext';
import {
  IndianRupee, ShoppingCart, Award,
  BarChart3, LineChart as LineChartIcon, AreaChart as AreaChartIcon,
  Eye, Printer, X
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { format, subDays, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { formatCurrency } from '../utils/currencyUtils';

type Period = 'daily' | 'weekly' | 'monthly';
type ChartType = 'area' | 'bar' | 'line';

export default function Sales() {
  const { orders, items, settings } = useHotel();
  const [period, setPeriod] = useState<Period>('daily');
  const [chartType, setChartType] = useState<ChartType>('area');
  const [activeTab, setActiveTab] = useState<'overview' | 'category' | 'employee' | 'orders'>('overview');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const completedOrders = useMemo(() => orders.filter(o => o.status === 'completed'), [orders]);

  // Filter by period
  const filteredOrders = useMemo(() => {
    const now = new Date();
    return completedOrders.filter(o => {
      const d = new Date(o.createdAt);
      if (period === 'daily') return d >= startOfDay(now) && d <= endOfDay(now);
      if (period === 'weekly') return d >= startOfWeek(now) && d <= endOfWeek(now);
      return d >= startOfMonth(now) && d <= endOfMonth(now);
    });
  }, [completedOrders, period]);

  const totalSales = filteredOrders.reduce((s, o) => s + o.total, 0);
  const totalOrders = filteredOrders.length;
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

  // Top selling item
  const itemSalesMap: Record<string, { name: string; qty: number; revenue: number }> = {};
  filteredOrders.forEach(o => {
    o.items.forEach(oi => {
      if (!itemSalesMap[oi.itemId]) itemSalesMap[oi.itemId] = { name: oi.itemName, qty: 0, revenue: 0 };
      itemSalesMap[oi.itemId].qty += oi.quantity;
      itemSalesMap[oi.itemId].revenue += oi.total;
    });
  });
  const topItem = Object.values(itemSalesMap).sort((a, b) => b.revenue - a.revenue)[0];

  // Chart data
  const chartData = useMemo(() => {
    const now = new Date();
    if (period === 'daily') {
      return Array.from({ length: 24 }, (_, i) => {
        const hourOrders = filteredOrders.filter(o => new Date(o.createdAt).getHours() === i);
        return { label: `${i}:00`, sales: Math.round(hourOrders.reduce((s, o) => s + o.total, 0) * 100) / 100, orders: hourOrders.length };
      });
    }
    if (period === 'weekly') {
      const days = eachDayOfInterval({ start: startOfWeek(now), end: endOfWeek(now) });
      return days.map(day => {
        const dayOrders = completedOrders.filter(o => new Date(o.createdAt).toDateString() === day.toDateString());
        return { label: format(day, 'EEE'), sales: Math.round(dayOrders.reduce((s, o) => s + o.total, 0) * 100) / 100, orders: dayOrders.length };
      });
    }
    // monthly - last 30 days
    return Array.from({ length: 30 }, (_, i) => {
      const day = subDays(now, 29 - i);
      const dayOrders = completedOrders.filter(o => new Date(o.createdAt).toDateString() === day.toDateString());
      return { label: format(day, 'MMM d'), sales: Math.round(dayOrders.reduce((s, o) => s + o.total, 0) * 100) / 100, orders: dayOrders.length };
    });
  }, [completedOrders, filteredOrders, period]);

  // Category breakdown
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredOrders.forEach(o => {
      o.items.forEach(oi => {
        const item = items.find(i => i.id === oi.itemId);
        const cat = item?.category || 'Other';
        map[cat] = (map[cat] || 0) + oi.total;
      });
    });
    return Object.entries(map).map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 })).sort((a, b) => b.value - a.value);
  }, [filteredOrders, items]);

  // Employee breakdown
  const employeeData = useMemo(() => {
    const map: Record<string, { name: string; sales: number; orders: number }> = {};
    filteredOrders.forEach(o => {
      if (!map[o.employeeId]) map[o.employeeId] = { name: o.employeeName, sales: 0, orders: 0 };
      map[o.employeeId].sales += o.total;
      map[o.employeeId].orders += 1;
    });
    return Object.values(map).sort((a, b) => b.sales - a.sales);
  }, [filteredOrders]);

  const statCards = [
    { label: 'Total Sales', value: formatCurrency(totalSales, settings.currency), icon: IndianRupee, color: 'bg-emerald-50', textColor: 'text-emerald-600' },
    { label: 'Total Orders', value: totalOrders.toString(), icon: ShoppingCart, color: 'bg-blue-50', textColor: 'text-blue-600' },
    { label: 'Avg. Order Value', value: formatCurrency(avgOrderValue, settings.currency), icon: IndianRupee, color: 'bg-violet-50', textColor: 'text-violet-600' },
    { label: 'Top Item', value: topItem?.name || 'N/A', icon: Award, color: 'bg-amber-50', textColor: 'text-amber-600', sub: topItem ? formatCurrency(topItem.revenue, settings.currency) : '' },
  ];

  const chartColors = { area: '#0d9488', bar: '#3b82f6', line: '#8b5cf6' };

  const renderChart = () => {
    const color = chartColors[chartType];
    if (chartType === 'bar') {
      return (
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} interval={period === 'monthly' ? 4 : 0} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={v => `${settings.currency}${v}`} />
          <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }} formatter={(value: any) => [formatCurrency(value, settings.currency), 'Sales']} />
          <Bar dataKey="sales" fill={color} radius={[6, 6, 0, 0]} barSize={period === 'monthly' ? 12 : 32} />
        </BarChart>
      );
    }
    if (chartType === 'line') {
      return (
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} interval={period === 'monthly' ? 4 : 0} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={v => `${settings.currency}${v}`} />
          <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }} formatter={(value: any) => [formatCurrency(value, settings.currency), 'Sales']} />
          <Line type="monotone" dataKey="sales" stroke={color} strokeWidth={2.5} dot={{ fill: color, r: 4 }} activeDot={{ r: 6 }} />
        </LineChart>
      );
    }
    return (
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.15} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} interval={period === 'monthly' ? 4 : 0} />
        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={v => `${settings.currency}${v}`} />
        <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }} formatter={(value: any) => [formatCurrency(value, settings.currency), 'Sales']} />
        <Area type="monotone" dataKey="sales" stroke={color} strokeWidth={2.5} fill="url(#salesAreaGrad)" />
      </AreaChart>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Sales Report</h1>
          <p className="text-sm text-gray-500 mt-1">Track your revenue and performance metrics</p>
        </div>
        <div className="flex items-center gap-2">
          {(['daily', 'weekly', 'monthly'] as Period[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                period === p ? 'bg-primary-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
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
                {card.sub && <p className="text-xs text-gray-500 mt-1">{card.sub}</p>}
              </div>
              <div className={`${card.color} p-3 rounded-xl`}>
                <card.icon size={22} className={card.textColor} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-gray-200 pb-0">
        {([['overview', 'Overview'], ['category', 'Category-wise'], ['employee', 'Employee-wise'], ['orders', 'Order Details']] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`pb-3 text-sm transition-all ${activeTab === key ? 'tab-active' : 'tab-inactive'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="card animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Sales Performance</h3>
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              <button onClick={() => setChartType('area')} className={`p-1.5 rounded-md transition-all ${chartType === 'area' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}><AreaChartIcon size={16} className={chartType === 'area' ? 'text-primary-600' : 'text-gray-400'} /></button>
              <button onClick={() => setChartType('bar')} className={`p-1.5 rounded-md transition-all ${chartType === 'bar' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}><BarChart3 size={16} className={chartType === 'bar' ? 'text-primary-600' : 'text-gray-400'} /></button>
              <button onClick={() => setChartType('line')} className={`p-1.5 rounded-md transition-all ${chartType === 'line' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}><LineChartIcon size={16} className={chartType === 'line' ? 'text-primary-600' : 'text-gray-400'} /></button>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Category Tab */}
      {activeTab === 'category' && (
        <div className="card animate-fade-in">
          <h3 className="section-title mb-4">Sales by Category</h3>
          {categoryData.length === 0 ? (
            <p className="text-center text-gray-400 py-12">No sales data for this period</p>
          ) : (
            <>
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData} layout="vertical">
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={v => `${settings.currency}${v}`} />
                    <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={100} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }} formatter={(value: any) => [formatCurrency(value, settings.currency), 'Revenue']} />
                    <Bar dataKey="value" fill="#0d9488" radius={[0, 6, 6, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr><th className="table-header">Category</th><th className="table-header text-right">Revenue</th><th className="table-header text-right">% of Total</th></tr></thead>
                  <tbody>
                    {categoryData.map(cat => (
                      <tr key={cat.name} className="hover:bg-gray-50 transition-colors">
                        <td className="table-cell font-medium">{cat.name}</td>
                        <td className="table-cell text-right">{formatCurrency(cat.value, settings.currency)}</td>
                        <td className="table-cell text-right">{totalSales > 0 ? ((cat.value / totalSales) * 100).toFixed(1) : 0}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Employee Tab */}
      {activeTab === 'employee' && (
        <div className="card animate-fade-in">
          <h3 className="section-title mb-4">Sales by Employee</h3>
          {employeeData.length === 0 ? (
            <p className="text-center text-gray-400 py-12">No sales data for this period</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr><th className="table-header">Employee</th><th className="table-header text-right">Orders</th><th className="table-header text-right">Total Sales</th><th className="table-header text-right">Avg. Order</th></tr></thead>
                <tbody>
                  {employeeData.map(emp => (
                    <tr key={emp.name} className="hover:bg-gray-50 transition-colors">
                      <td className="table-cell font-medium">{emp.name}</td>
                      <td className="table-cell text-right">{emp.orders}</td>
                      <td className="table-cell text-right">{formatCurrency(emp.sales, settings.currency)}</td>
                      <td className="table-cell text-right">{formatCurrency(emp.sales / emp.orders, settings.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="card animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Order Details</h3>
            <span className="text-sm text-gray-500">{filteredOrders.length} orders</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Order ID</th>
                  <th className="table-header">Customer</th>
                  <th className="table-header">Items</th>
                  <th className="table-header">Type</th>
                  <th className="table-header">Payment</th>
                  <th className="table-header text-right">Total</th>
                  <th className="table-header">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.slice(0, 20).map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-cell font-mono text-xs">#{order.id.slice(-6)}</td>
                    <td className="table-cell font-medium">{order.customerName}</td>
                    <td className="table-cell text-gray-500">{order.items.map(i => i.itemName).join(', ').substring(0, 40)}...</td>
                    <td className="table-cell"><span className={`badge ${order.type === 'dine-in' ? 'badge-info' : 'badge-warning'}`}>{order.type}</span></td>
                    <td className="table-cell">{order.paymentMethod || '—'}</td>
                    <td className="table-cell text-right font-semibold">{formatCurrency(order.total, settings.currency)}</td>
                    <td className="table-cell"><span className={`badge ${order.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'}`}>{order.paymentStatus}</span></td>
                    <td className="table-cell text-right">
                      <button onClick={() => setSelectedOrder(order)} className="p-2 hover:bg-primary-50 text-primary-600 rounded-lg transition-colors">
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-[32px] w-full max-w-2xl shadow-2xl overflow-hidden animate-slide-up print-invoice">
            <div className="p-6 bg-slate-900 text-white flex justify-between items-center no-print">
              <div>
                <h3 className="text-xl font-black">Invoice Details</h3>
                <p className="text-xs text-slate-400 font-mono mt-1">Order ID: #{selectedOrder.id.slice(-8)}</p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="h-10 w-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all"
              >
                <X size={20} />
              </button>
            </div>
            
            {/* Header for print only */}
            <div className="hidden print:block p-8 text-center border-b border-dashed border-slate-300">
              {settings.hotelLogo && (
                <div className="flex justify-center mb-4">
                  <img src={settings.hotelLogo} alt="Hotel Logo" className="h-16 w-auto object-contain" />
                </div>
              )}
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">{settings.hotelName}</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed px-12">{settings.hotelAddress}</p>
              <p className="text-xs text-slate-500 font-bold mt-0.5">Tel: {settings.hotelPhone}</p>
              <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest mt-2">GSTIN: {settings.gstNumber}</p>
              <div className="w-full border-b border-dashed border-slate-200 my-4"></div>
              <p className="text-xs text-slate-400 mt-1 whitespace-pre-line italic">{settings.receiptHeader}</p>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar print:max-h-none print:overflow-visible">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Customer</p>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center text-lg">👤</div>
                    <div>
                      <p className="font-bold text-slate-900 leading-tight">{selectedOrder.customerName}</p>
                      <p className="text-[11px] text-slate-500">Regular Customer</p>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Transaction</p>
                  <p className="font-bold text-slate-900 leading-tight">{format(new Date(selectedOrder.createdAt), 'MMM d, yyyy • h:mm a')}</p>
                  <p className="text-[11px] text-slate-500">{selectedOrder.type} • {selectedOrder.paymentMethod}</p>
                </div>
              </div>

              <div className="border border-slate-100 rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Item</th>
                      <th className="px-4 py-2.5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Qty</th>
                      <th className="px-4 py-2.5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedOrder.items.map((item: any, i: number) => (
                      <tr key={i}>
                        <td className="px-4 py-2.5 text-xs font-bold text-slate-800">{item.itemName}</td>
                        <td className="px-4 py-2.5 text-xs text-center font-medium text-slate-600">x{item.quantity}</td>
                        <td className="px-4 py-2.5 text-xs text-right font-bold text-slate-900">{formatCurrency(item.total, settings.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-2 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Subtotal</span>
                  <span className="font-bold text-slate-900">{formatCurrency(selectedOrder.subtotal, settings.currency)}</span>
                </div>
                
                {selectedOrder.itemizedTaxes ? (
                  selectedOrder.itemizedTaxes.map((tax: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium">{tax.label} ({tax.rate}%)</span>
                      <span className="font-bold text-slate-700">{formatCurrency(tax.amount, settings.currency)}</span>
                    </div>
                  ))
                ) : (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">Tax</span>
                    <span className="font-bold text-slate-700">{formatCurrency(selectedOrder.tax, settings.currency)}</span>
                  </div>
                )}

                <div className="pt-2 mt-1 border-t border-slate-200 flex justify-between items-center">
                  <span className="text-xs font-black text-slate-900 uppercase tracking-widest">Grand Total</span>
                  <span className="text-xl font-black text-emerald-600">{formatCurrency(selectedOrder.total, settings.currency)}</span>
                </div>
              </div>

              <div className="flex gap-3 no-print">
                <button 
                  onClick={() => window.print()}
                  className="w-32 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-sm rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <Printer size={16} /> Print
                </button>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white font-black text-sm rounded-xl transition-all shadow-lg shadow-primary-200"
                >
                  Close
                </button>
              </div>

              {/* Footer for print only */}
              <div className="hidden print:block text-center pt-6 border-t border-dashed border-slate-300">
                <p className="text-[10px] text-slate-500 whitespace-pre-line font-sans">{settings.receiptFooter}</p>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
