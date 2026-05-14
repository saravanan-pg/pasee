import React, { useState } from 'react';
import { Plus, Search, Filter, Star, CheckCircle2, AlertCircle, XCircle, Edit, Trash2, Eye } from 'lucide-react';
import AdminTable from '../components/AdminTable';
import MapPlaceholder from '../components/MapPlaceholder';
import AddRestaurantModal from '../components/AddRestaurantModal';
import { restaurants as initialRestaurants } from '../data/mockData';

const RestaurantsPage: React.FC = () => {
  const [restaurants, setRestaurants] = useState(initialRestaurants);
  const [showAddModal, setShowAddModal] = useState(false);

  const handleSaveRestaurant = (data: any) => {
    const newRestaurant = {
      ...data,
      id: `rest_${Date.now()}`,
      status: 'Open',
      rating: 0,
      pendingOrders: 0,
      avgPrepTime: '0 min',
      logo: data.logo || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=100&h=100&fit=crop', // fallback logo
    };
    
    setRestaurants([newRestaurant, ...restaurants]);
    setShowAddModal(false);
    alert('Restaurant onboarded successfully!');
  };

  const columns = [
    {
      header: 'Restaurant',
      accessor: (item: any) => (
        <div className="flex items-center gap-3">
          <img src={item.logo} alt={item.name} className="w-10 h-10 rounded-xl object-cover" />
          <div>
            <p className="font-bold text-gray-900">{item.name}</p>
            <p className="text-[10px] text-gray-400 font-medium">{item.id}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Owner',
      accessor: (item: any) => (
        <div>
          <p className="font-medium text-gray-800">{item.ownerName}</p>
          <p className="text-[10px] text-gray-400">{item.phone}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (item: any) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${item.status === 'Open' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
          {item.status}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: () => (
        <div className="flex items-center gap-2">
          <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600"><Eye size={16} /></button>
          <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600"><Edit size={16} /></button>
          <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-red-600"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Restaurants</h1>
        <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-5 py-2.5 bg-brand-yellow text-sidebar rounded-xl text-sm font-bold shadow-lg">
          <Plus size={20} />
          Add Restaurant
        </button>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <AdminTable columns={columns} data={restaurants} />
        </div>
        <MapPlaceholder title="Restaurant Locations" markers={restaurants.map(r => ({ id: r.id, name: r.name, status: r.status, lat: 20 + Math.random() * 60, lng: 20 + Math.random() * 60 }))} height="h-[600px]" />
      </div>

      <AddRestaurantModal 
        isOpen={showAddModal} 
        onClose={() => setShowAddModal(false)} 
        onSave={handleSaveRestaurant} 
      />
    </div>
  );
};

export default RestaurantsPage;
