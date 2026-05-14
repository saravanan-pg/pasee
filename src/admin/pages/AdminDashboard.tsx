import React from 'react';
import { 
  Utensils, 
  Bike, 
  ShoppingBag, 
  DollarSign, 
  Star,
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import StatsCard from '../components/StatsCard';
import { platformStats, ordersTrend, restaurantPerformance } from '../data/mockData';

const AdminDashboard: React.FC = () => {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-sm text-gray-500">Welcome back, Super Admin. Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-3">
          <select className="px-4 py-2 bg-white border border-gray-100 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-yellow/20 outline-none">
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
            <option>Last Year</option>
          </select>
          <button className="px-4 py-2 bg-sidebar text-white rounded-xl text-sm font-bold hover:bg-sidebar-hover transition-colors">
            Download Report
          </button>
        </div>
      </div>

      {/* Primary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Total Restaurants" 
          value={platformStats.totalRestaurants} 
          icon={Utensils} 
          color="blue"
          trend={{ value: '12%', isUp: true }}
        />
        <StatsCard 
          title="Total Riders" 
          value={platformStats.totalRiders} 
          icon={Bike} 
          color="green"
          trend={{ value: '8%', isUp: true }}
        />
        <StatsCard 
          title="Total Orders" 
          value={platformStats.totalOrders.toLocaleString()} 
          icon={ShoppingBag} 
          color="yellow"
          trend={{ value: '15%', isUp: true }}
        />
        <StatsCard 
          title="Total Earnings" 
          value={`$${platformStats.totalEarnings.toLocaleString()}`} 
          icon={DollarSign} 
          color="orange"
          trend={{ value: '24%', isUp: true }}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-50 shadow-sm flex flex-col items-center justify-center text-center">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Active Rest.</p>
          <p className="text-xl font-bold text-emerald-500">{platformStats.activeRestaurants}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-50 shadow-sm flex flex-col items-center justify-center text-center">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Busy Rest.</p>
          <p className="text-xl font-bold text-amber-500">{platformStats.busyRestaurants}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-50 shadow-sm flex flex-col items-center justify-center text-center">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Online Riders</p>
          <p className="text-xl font-bold text-emerald-500">{platformStats.onlineRiders}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-50 shadow-sm flex flex-col items-center justify-center text-center">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">On Delivery</p>
          <p className="text-xl font-bold text-amber-500">{platformStats.onDeliveryRiders}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-50 shadow-sm flex flex-col items-center justify-center text-center">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Avg Rating</p>
          <div className="flex items-center gap-1">
            <p className="text-xl font-bold text-gray-900">{platformStats.avgRating}</p>
            <Star size={14} className="fill-amber-400 text-amber-400 mb-1" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ordersTrend}>
                <defs>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="orders" stroke="#fbbf24" strokeWidth={3} fillOpacity={1} fill="url(#colorOrders)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={restaurantPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }} width={100} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="orders" radius={[0, 4, 4, 0]} barSize={24}>
                  {restaurantPerformance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#10b981' : '#fbbf24'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
