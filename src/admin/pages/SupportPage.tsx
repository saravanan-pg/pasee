import React from 'react';
import { LifeBuoy, MessageSquare, AlertTriangle, CheckCircle2, Search, Filter } from 'lucide-react';
import AdminTable from '../components/AdminTable';

const SupportPage: React.FC = () => {
  const tickets = [
    { id: 'TKT-5001', date: '2026-04-25', user: 'Sushi Zen', type: 'Payout Issue', priority: 'High', status: 'Open' },
    { id: 'TKT-5002', date: '2026-04-25', user: 'Mike Wheeler', type: 'App Crash', priority: 'Medium', status: 'In Progress' },
    { id: 'TKT-5003', date: '2026-04-24', user: 'Burger King', type: 'Menu Sync', priority: 'Low', status: 'Resolved' },
  ];

  const columns = [
    { header: 'Ticket ID', accessor: 'id' },
    { header: 'Date', accessor: 'date' },
    { header: 'From', accessor: 'user' },
    { header: 'Issue Type', accessor: 'type' },
    { 
      header: 'Priority', 
      accessor: (item: any) => (
        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
          item.priority === 'High' ? 'bg-red-100 text-red-600' : 
          item.priority === 'Medium' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
        }`}>
          {item.priority}
        </span>
      )
    },
    { 
      header: 'Status', 
      accessor: (item: any) => (
        <span className={`flex items-center gap-1 font-bold text-xs ${
          item.status === 'Open' ? 'text-blue-500' : 
          item.status === 'Resolved' ? 'text-emerald-500' : 'text-amber-500'
        }`}>
          <div className={`w-1.5 h-1.5 rounded-full ${
            item.status === 'Open' ? 'bg-blue-500' : 
            item.status === 'Resolved' ? 'bg-emerald-500' : 'bg-amber-500'
          }`}></div>
          {item.status}
        </span>
      )
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Support Hub</h1>
          <p className="text-sm text-gray-500">Manage support tickets from restaurants and riders.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm flex items-center gap-2">
            <MessageSquare size={18} className="text-blue-500" />
            <span className="text-sm font-bold">12 Active Tickets</span>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" />
            <span className="text-sm font-bold">3 High Priority</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Search tickets..." className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-xl text-sm outline-none" />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-600 border border-gray-100 rounded-xl hover:bg-gray-50">
            <Filter size={18} /> Filter
          </button>
        </div>
        
        <AdminTable columns={columns} data={tickets} />
      </div>
    </div>
  );
};

export default SupportPage;
