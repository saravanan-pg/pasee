import React from 'react';
import AdminTable from '../components/AdminTable';
import { customers } from '../data/mockData';
import { UserPlus, Search, Mail, Phone, Calendar } from 'lucide-react';

const CustomersPage: React.FC = () => {
  const columns = [
    { 
      header: 'Customer', 
      accessor: (item: any) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
            {item.name.charAt(0)}
          </div>
          <span className="font-bold text-gray-900">{item.name}</span>
        </div>
      )
    },
    { header: 'Email', accessor: 'email' },
    { header: 'Phone', accessor: 'phone' },
    { header: 'Orders', accessor: 'totalOrders' },
    { 
      header: 'Last Order', 
      accessor: (item: any) => (
        <div className="flex items-center gap-2 text-gray-500">
          <Calendar size={14} />
          <span>{item.lastOrder}</span>
        </div>
      )
    },
    { 
      header: 'Status', 
      accessor: (item: any) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${item.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
          {item.status}
        </span>
      )
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
          <p className="text-sm text-gray-500">View and manage your platform's customer base.</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-sidebar text-white rounded-xl text-sm font-bold shadow-lg">
          <UserPlus size={20} />
          Add Customer
        </button>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, email or phone..." 
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border-transparent rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-brand-yellow/20 transition-all"
            />
          </div>
          <button className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition-colors">Filters</button>
        </div>
        
        <AdminTable columns={columns} data={customers} />
      </div>
    </div>
  );
};

export default CustomersPage;
