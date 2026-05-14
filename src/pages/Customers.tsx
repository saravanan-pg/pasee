import { useState, useMemo } from 'react';
import { useHotel } from '../context/HotelContext';
import { formatCurrency } from '../utils/currencyUtils';
import {
  Users, Search, Plus, Edit2, Trash2, X,
  FileSpreadsheet, Star, Phone, Mail, MapPin
} from 'lucide-react';

export default function Customers() {
  const { customers, orders, addCustomer, updateCustomer, deleteCustomer, settings } = useHotel();
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showDetail, setShowDetail] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' });
  const [filterRecent, setFilterRecent] = useState(false);

  // Derived: Filtered and Sorted Customers
  const filteredCustomers = useMemo(() => {
    let result = customers.filter(c =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery)
    );

    if (filterRecent) {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      result = result.filter(c => {
        try {
          const date = new Date(c.lastVisit);
          return !isNaN(date.getTime()) && date >= thirtyDaysAgo;
        } catch {
          return false;
        }
      });
    }

    return result.sort((a, b) => {
      try {
        const timeA = new Date(a.lastVisit).getTime();
        const timeB = new Date(b.lastVisit).getTime();
        return (isNaN(timeB) ? 0 : timeB) - (isNaN(timeA) ? 0 : timeA);
      } catch {
        return 0;
      }
    });
  }, [customers, searchQuery, filterRecent]);

  const handleSave = () => {
    if (editingId) {
      updateCustomer(editingId, form);
    } else {
      addCustomer({
        id: `cust-${Date.now()}`,
        ...form,
        loyaltyPoints: 0,
        totalOrders: 0,
        totalSpent: 0,
        lastVisit: new Date().toISOString(),
        joinedDate: new Date().toISOString().split('T')[0],
      });
    }
    setShowModal(false);
    setEditingId(null);
    setForm({ name: '', phone: '', email: '', address: '' });
  };

  const openEdit = (id: string) => {
    const cust = customers.find(c => c.id === id);
    if (!cust) return;
    setForm({ name: cust.name, phone: cust.phone, email: cust.email, address: cust.address });
    setEditingId(id);
    setShowModal(true);
  };

  const detailCustomer = customers.find(c => c.id === showDetail);
  const customerOrders = (showDetail && detailCustomer) 
    ? orders.filter(o => o.customerId === showDetail || (o.customerName === detailCustomer.name && detailCustomer.name !== 'Anonymous')) 
    : [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Customer Directory</h1>
          <p className="text-sm text-slate-500 mt-1">Track guest loyalty, visit frequency, and feedback</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setFilterRecent(!filterRecent)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              filterRecent 
                ? 'bg-primary-50 border-primary-200 text-primary-700 ring-2 ring-primary-500/10' 
                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
          >
            {filterRecent ? 'Showing Recent Visits' : 'Recent Visits Only'}
          </button>
          <button onClick={() => { setForm({ name: '', phone: '', email: '', address: '' }); setEditingId(null); setShowModal(true); }} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Guest
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Guests</p>
            <p className="text-2xl font-black text-slate-900">{customers.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
            <Star size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Avg. Loyalty</p>
            <p className="text-2xl font-black text-slate-900">
              {Math.round(customers.reduce((s, c) => s + c.loyaltyPoints, 0) / (customers.length || 1))}
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
            <FileSpreadsheet size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Visits</p>
            <p className="text-2xl font-black text-slate-900">{customers.reduce((s, c) => s + c.totalOrders, 0)}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
            <MapPin size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Today</p>
            <p className="text-2xl font-black text-slate-900">{customers.filter(c => new Date(c.lastVisit).toDateString() === new Date().toDateString()).length}</p>
          </div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-primary-500 transition-all text-sm font-medium shadow-sm" 
            placeholder="Search by name, phone or email..." 
            value={searchQuery} 
            onChange={e => setSearchQuery(e.target.value)} 
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Guest Info</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Contact Details</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Visits</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Loyalty Points</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Visit</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredCustomers.map(cust => (
                <tr key={cust.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer group" onClick={() => setShowDetail(cust.id)}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-sm border border-slate-200 group-hover:bg-primary-500 group-hover:text-white transition-all">
                        {cust.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{cust.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Joined {cust.joinedDate}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-slate-600">{cust.phone}</p>
                    <p className="text-xs text-slate-400">{cust.email}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200">
                      {cust.totalOrders}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex flex-col items-end">
                      <span className="inline-flex items-center gap-1.5 text-amber-600 font-black text-sm">
                        <Star size={14} fill="currentColor" />
                        {cust.loyaltyPoints}
                      </span>
                      <p className="text-[10px] text-slate-400">Total Spent: {formatCurrency(cust.totalSpent, settings.currency)}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-slate-600">
                      {(() => {
                        try {
                          return new Date(cust.lastVisit).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                        } catch (e) {
                          return 'Never';
                        }
                      })()}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono uppercase">
                      {(() => {
                        try {
                          const date = new Date(cust.lastVisit);
                          return isNaN(date.getTime()) ? '' : date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
                        } catch (e) {
                          return '';
                        }
                      })()}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-center" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => openEdit(cust.id)} className="p-2 rounded-xl border border-slate-100 hover:border-blue-200 text-slate-400 hover:text-blue-600 transition-all shadow-sm bg-white"><Edit2 size={14} /></button>
                      <button onClick={() => deleteCustomer(cust.id)} className="p-2 rounded-xl border border-slate-100 hover:border-rose-200 text-slate-400 hover:text-rose-600 transition-all shadow-sm bg-white"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredCustomers.length === 0 && (
            <div className="py-20 text-center">
              <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <Users size={32} />
              </div>
              <p className="font-bold text-slate-400">No guests found</p>
            </div>
          )}
        </div>
      </div>

      {/* Profile Detail Modal */}
      {showDetail && detailCustomer && (
        <div className="modal-overlay z-[70] p-4 flex items-center justify-center" onClick={() => setShowDetail(null)}>
          <div className="modal-content w-full max-w-2xl bg-white shadow-2xl rounded-[40px] overflow-hidden animate-in fade-in zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="p-8 bg-slate-900 text-white relative">
              <div className="absolute top-0 right-0 p-6">
                <button onClick={() => setShowDetail(null)} className="h-10 w-10 flex items-center justify-center rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all"><X size={20} /></button>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-[32px] bg-primary-500 text-white flex items-center justify-center font-black text-3xl shadow-xl shadow-primary-500/20">
                  {detailCustomer.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </div>
                <div>
                  <h3 className="text-2xl font-black">{detailCustomer.name}</h3>
                  <div className="flex items-center gap-3 mt-1 text-slate-400 text-sm">
                    <span className="bg-white/10 px-3 py-0.5 rounded-full text-xs font-bold text-white uppercase tracking-wider">Guest since {detailCustomer.joinedDate}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-amber-500"><Star size={12} fill="currentColor" /> {detailCustomer.loyaltyPoints} Points</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Visits</p>
                  <p className="text-xl font-black text-slate-900">{detailCustomer.totalOrders}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Spent</p>
                  <p className="text-xl font-black text-slate-900">{formatCurrency(detailCustomer.totalSpent, settings.currency)}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Avg. Order</p>
                  <p className="text-xl font-black text-slate-900">{detailCustomer.totalOrders > 0 ? formatCurrency(detailCustomer.totalSpent / detailCustomer.totalOrders, settings.currency) : formatCurrency(0, settings.currency)}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Points/Visit</p>
                  <p className="text-xl font-black text-slate-900">{detailCustomer.totalOrders > 0 ? (detailCustomer.loyaltyPoints / detailCustomer.totalOrders).toFixed(1) : 0}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-2">Guest Information</h4>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-slate-600">
                      <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400"><Phone size={18} /></div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Phone Number</p>
                        <p className="font-bold text-sm">{detailCustomer.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-slate-600">
                      <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400"><Mail size={18} /></div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email Address</p>
                        <p className="font-bold text-sm">{detailCustomer.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-slate-600">
                      <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400"><MapPin size={18} /></div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Address</p>
                        <p className="font-bold text-sm">{detailCustomer.address || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-2">Recent Order History</h4>
                  <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {customerOrders.length === 0 ? (
                      <p className="text-sm text-slate-400 text-center py-4 italic">No dining history yet</p>
                    ) : (
                      customerOrders.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10).map(order => (
                        <div key={order.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-all">
                          <div>
                            <p className="text-sm font-bold text-slate-800">#{order.id.slice(-4)} · {order.items.length} Items</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">{new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                          <span className="text-sm font-black text-slate-900">{formatCurrency(order.total, settings.currency)}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay z-[80] p-4 flex items-center justify-center" onClick={() => setShowModal(false)}>
          <div className="modal-content w-full max-w-md bg-white rounded-[40px] overflow-hidden shadow-2xl animate-in fade-in zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="px-8 py-6 bg-slate-900 text-white flex justify-between items-center">
              <h3 className="text-xl font-black">{editingId ? 'Edit' : 'Add New'} Guest</h3>
              <button onClick={() => setShowModal(false)} className="h-8 w-8 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all text-white"><X size={16} /></button>
            </div>
            <div className="p-8 space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <input className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-primary-500 transition-all font-medium text-sm" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value }))} placeholder="e.g. Liam Smith" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                <input className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-primary-500 transition-all font-medium text-sm" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value }))} placeholder="+1 (555) 000-0000" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <input type="email" className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-primary-500 transition-all font-medium text-sm" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value }))} placeholder="liam@example.com" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Home Address</label>
                <input className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-primary-500 transition-all font-medium text-sm" value={form.address} onChange={e => setForm(f => ({...f, address: e.target.value }))} placeholder="123 Hotel Ave, NY" />
              </div>
            </div>
            <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-6 py-2.5 rounded-2xl font-bold text-slate-500 hover:bg-white hover:text-slate-800 transition-all text-sm">Cancel</button>
              <button onClick={handleSave} className="px-8 py-2.5 rounded-2xl bg-slate-900 text-white font-black hover:bg-black transition-all shadow-lg text-sm shadow-slate-200 disabled:opacity-50" disabled={!form.name || !form.phone}>
                {editingId ? 'Save Changes' : 'Register Guest'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
}
