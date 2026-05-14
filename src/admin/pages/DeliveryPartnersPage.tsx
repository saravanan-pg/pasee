import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, Bike, Phone, Mail, Star, Clock } from 'lucide-react';
import AdminTable from '../components/AdminTable';
import MapPlaceholder from '../components/MapPlaceholder';
import { getRiders } from '../data/mockData';

const DeliveryPartnersPage: React.FC = () => {
  const [riders] = useState(getRiders());
  const navigate = useNavigate();

  const columns = [
    {
      header: 'Rider',
      accessor: (item: any) => (
        <div className="flex items-center gap-3">
          <img src={item.photo} alt={item.name} className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
          <div>
            <p className="font-bold text-gray-900">{item.name}</p>
            <p className="text-[10px] text-gray-400 font-medium">{item.id}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (item: any) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${item.status === 'Online' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
          {item.status}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: () => (
        <div className="flex items-center gap-2">
          <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600"><Clock size={16} /></button>
          <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-red-600"><Plus size={16} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Delivery Partners</h1>
        <button 
          onClick={() => navigate('/rider-onboarding')}
          className="flex items-center gap-2 px-5 py-2.5 bg-brand-green text-white rounded-xl text-sm font-bold shadow-lg"
        >
          <Plus size={20} />
          Add Rider
        </button>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <AdminTable columns={columns} data={riders} />
        </div>
        <MapPlaceholder title="Live Rider Locations" markers={riders.map((r: any) => ({ id: r.id, name: r.name, status: r.status, lat: 10 + Math.random() * 80, lng: 10 + Math.random() * 80 }))} height="h-[600px]" />
      </div>
    </div>
  );
};

export default DeliveryPartnersPage;
