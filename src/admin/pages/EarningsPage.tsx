import React from 'react';
import { Wallet, ArrowUpRight, ArrowDownRight, DollarSign, TrendingUp } from 'lucide-react';
import AdminTable from '../components/AdminTable';

const EarningsPage: React.FC = () => {
  const transactions = [
    { id: 'TXN-1001', date: '2026-04-25', restaurant: 'Burger King', amount: 450.00, commission: 45.00, status: 'Settled' },
    { id: 'TXN-1002', date: '2026-04-25', restaurant: 'Sushi Zen', amount: 820.50, commission: 82.05, status: 'Pending' },
    { id: 'TXN-1003', date: '2026-04-24', restaurant: 'Pasta House', amount: 310.20, commission: 31.02, status: 'Settled' },
  ];

  const columns = [
    { header: 'Transaction ID', accessor: 'id' },
    { header: 'Date', accessor: 'date' },
    { header: 'Restaurant', accessor: 'restaurant' },
    { header: 'Total Amount', accessor: (item: any) => `$${item.amount.toFixed(2)}` },
    { header: 'Commission (10%)', accessor: (item: any) => `$${item.commission.toFixed(2)}` },
    { 
      header: 'Status', 
      accessor: (item: any) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${item.status === 'Settled' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
          {item.status}
        </span>
      )
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Earnings & Settlements</h1>
        <p className="text-sm text-gray-500">Track platform revenue and payouts to restaurant partners.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Wallet size={20} /></div>
            <span className="flex items-center text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">
              <ArrowUpRight size={12} /> 12.5%
            </span>
          </div>
          <p className="text-xs font-medium text-gray-500 mb-1">Total Platform Commission</p>
          <h3 className="text-2xl font-bold text-gray-900">$24,560.00</h3>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><DollarSign size={20} /></div>
            <span className="flex items-center text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">
              <ArrowUpRight size={12} /> 8.2%
            </span>
          </div>
          <p className="text-xs font-medium text-gray-500 mb-1">Net Revenue (After Payouts)</p>
          <h3 className="text-2xl font-bold text-gray-900">$18,240.50</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><TrendingUp size={20} /></div>
            <span className="flex items-center text-[10px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
              <ArrowDownRight size={12} /> 2.4%
            </span>
          </div>
          <p className="text-xs font-medium text-gray-500 mb-1">Average Order Value</p>
          <h3 className="text-2xl font-bold text-gray-900">$32.50</h3>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="font-bold text-gray-900 mb-6">Recent Settlements</h3>
        <AdminTable columns={columns} data={transactions} />
      </div>
    </div>
  );
};

export default EarningsPage;
