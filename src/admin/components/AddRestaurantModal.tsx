import React, { useState } from 'react';
import { X, Upload, MapPin, Clock, Shield, CreditCard, Truck, Landmark, Save } from 'lucide-react';

interface AddRestaurantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
}

const AddRestaurantModal: React.FC<AddRestaurantModalProps> = ({ isOpen, onClose, onSave }) => {
  const [activeTab, setActiveTab] = useState('basic');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    ownerName: '',
    email: '',
    password: '',
    phone: '',
    altPhone: '',
    type: 'Veg',
    address: '',
    area: '',
    district: '',
    state: '',
    pincode: '',
    lat: '',
    lng: '',
    openTime: '09:00',
    closeTime: '22:00',
    weeklyOff: 'None',
    avgPrepTime: '20',
    plan: 'Basic',
    status: 'Active',
    gstNumber: '',
    fssaiLicense: '',
    panNumber: '',
    commission: '10',
    deliveryRadius: '5',
    minOrder: '10',
    deliveryCharge: '2.5',
    estDeliveryTime: '45'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'cover') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        if (type === 'logo') {
          setLogoPreview(result);
          setFormData(prev => ({ ...prev, logo: result }));
        } else {
          setCoverPreview(result);
          setFormData(prev => ({ ...prev, cover: result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  const tabs = [
    { id: 'basic', name: 'Basic', icon: Shield },
    { id: 'location', name: 'Location', icon: MapPin },
    { id: 'timing', name: 'Timing', icon: Clock },
    { id: 'access', name: 'POS Access', icon: Shield },
    { id: 'billing', name: 'Tax & Billing', icon: CreditCard },
    { id: 'delivery', name: 'Delivery', icon: Truck },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-sidebar/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border border-white/20">
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Add New Restaurant</h2>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">Onboard a new partner to the platform</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-400">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-48 bg-gray-50/50 border-r border-gray-100 p-4 space-y-1 overflow-y-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all
                  ${activeTab === tab.id 
                    ? 'bg-brand-yellow text-sidebar shadow-md' 
                    : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'}`}
              >
                <tab.icon size={18} />
                {tab.name}
              </button>
            ))}
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto p-8">
            <div className="max-w-3xl mx-auto space-y-8">
              
              {/* Basic Details */}
              {activeTab === 'basic' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Restaurant Name</label>
                      <input name="name" value={formData.name} onChange={handleInputChange} type="text" placeholder="e.g. Burger King" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Owner Name</label>
                      <input name="ownerName" value={formData.ownerName} onChange={handleInputChange} type="text" placeholder="e.g. John Doe" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Email Address</label>
                      <input name="email" value={formData.email} onChange={handleInputChange} type="email" placeholder="owner@example.com" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Login Password</label>
                      <input name="password" value={formData.password} onChange={handleInputChange} type="password" placeholder="••••••••" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Phone Number</label>
                      <input name="phone" value={formData.phone} onChange={handleInputChange} type="tel" placeholder="+1 234 567 890" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Alt Phone Number</label>
                      <input name="altPhone" value={formData.altPhone} onChange={handleInputChange} type="tel" placeholder="+1 234 567 891" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Restaurant Type</label>
                    <select name="type" value={formData.type} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all">
                      <option>Veg</option>
                      <option>Non-Veg</option>
                      <option>Both</option>
                      <option>Café</option>
                      <option>Bakery</option>
                      <option>Fast Food</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Restaurant Logo</label>
                      <label className="border-2 border-dashed border-gray-200 rounded-3xl p-4 flex flex-col items-center justify-center gap-2 hover:border-brand-yellow hover:bg-brand-yellow/5 transition-all cursor-pointer overflow-hidden relative group min-h-[120px]">
                        {logoPreview ? (
                          <>
                            <img src={logoPreview} alt="Logo Preview" className="absolute inset-0 w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Upload size={20} className="text-white" />
                            </div>
                          </>
                        ) : (
                          <>
                            <Upload size={20} className="text-gray-400" />
                            <span className="text-[10px] font-bold text-gray-400 uppercase">Upload Logo</span>
                          </>
                        )}
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'logo')} />
                      </label>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Cover Image</label>
                      <label className="border-2 border-dashed border-gray-200 rounded-3xl p-4 flex flex-col items-center justify-center gap-2 hover:border-brand-yellow hover:bg-brand-yellow/5 transition-all cursor-pointer overflow-hidden relative group min-h-[120px]">
                        {coverPreview ? (
                          <>
                            <img src={coverPreview} alt="Cover Preview" className="absolute inset-0 w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Upload size={20} className="text-white" />
                            </div>
                          </>
                        ) : (
                          <>
                            <Upload size={20} className="text-gray-400" />
                            <span className="text-[10px] font-bold text-gray-400 uppercase">Upload Cover</span>
                          </>
                        )}
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'cover')} />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Location Details */}
              {activeTab === 'location' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Full Address</label>
                    <textarea name="address" value={formData.address} onChange={handleInputChange} placeholder="Street address, building..." className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all h-24" />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Area</label>
                      <input name="area" value={formData.area} onChange={handleInputChange} type="text" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">District</label>
                      <input name="district" value={formData.district} onChange={handleInputChange} type="text" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">State</label>
                      <input name="state" value={formData.state} onChange={handleInputChange} type="text" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Pincode</label>
                      <input name="pincode" value={formData.pincode} onChange={handleInputChange} type="text" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Map Coordinates (Lat, Lng)</label>
                    <div className="flex gap-2">
                      <input type="text" placeholder="Latitude" className="flex-1 px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                      <input type="text" placeholder="Longitude" className="flex-1 px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                </div>
              )}

              {/* Business Timing */}
              {activeTab === 'timing' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Opening Time</label>
                      <input name="openTime" value={formData.openTime} onChange={handleInputChange} type="time" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Closing Time</label>
                      <input name="closeTime" value={formData.closeTime} onChange={handleInputChange} type="time" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Weekly Off Day</label>
                      <select name="weeklyOff" value={formData.weeklyOff} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all">
                        <option>None</option>
                        <option>Monday</option>
                        <option>Tuesday</option>
                        <option>Wednesday</option>
                        <option>Thursday</option>
                        <option>Friday</option>
                        <option>Saturday</option>
                        <option>Sunday</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Avg Preparation Time (Min)</label>
                      <input name="avgPrepTime" value={formData.avgPrepTime} onChange={handleInputChange} type="number" placeholder="20" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                </div>
              )}

              {/* POS Access */}
              {activeTab === 'access' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Subscription Plan</label>
                      <select name="plan" value={formData.plan} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all">
                        <option>Basic</option>
                        <option>Pro</option>
                        <option>Enterprise</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Account Status</label>
                      <select name="status" value={formData.status} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all">
                        <option>Active</option>
                        <option>Inactive</option>
                        <option>Suspended</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Modules Enabled</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {['Sales', 'Dining', 'Items', 'Inventory', 'Customers', 'Employees', 'Reports'].map(module => (
                        <label key={module} className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl border border-transparent hover:border-brand-yellow cursor-pointer transition-all">
                          <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-brand-yellow focus:ring-brand-yellow" />
                          <span className="text-xs font-bold text-gray-700">{module}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Billing Details */}
              {activeTab === 'billing' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">GST Number</label>
                      <input name="gstNumber" value={formData.gstNumber} onChange={handleInputChange} type="text" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">FSSAI License</label>
                      <input name="fssaiLicense" value={formData.fssaiLicense} onChange={handleInputChange} type="text" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">PAN Number</label>
                      <input name="panNumber" value={formData.panNumber} onChange={handleInputChange} type="text" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Commission (%)</label>
                      <input name="commission" value={formData.commission} onChange={handleInputChange} type="number" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Accepted Payment Modes</label>
                    <div className="flex gap-4">
                      {['Cash', 'UPI', 'Card', 'Online'].map(mode => (
                        <label key={mode} className="flex items-center gap-2">
                          <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-brand-yellow focus:ring-brand-yellow" />
                          <span className="text-xs font-bold text-gray-700">{mode}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Delivery Details */}
              {activeTab === 'delivery' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Delivery Radius (KM)</label>
                      <input name="deliveryRadius" value={formData.deliveryRadius} onChange={handleInputChange} type="number" placeholder="5" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Min Order Amount ($)</label>
                      <input name="minOrder" value={formData.minOrder} onChange={handleInputChange} type="number" placeholder="10" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Delivery Charge ($)</label>
                      <input name="deliveryCharge" value={formData.deliveryCharge} onChange={handleInputChange} type="number" placeholder="2.5" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-500 uppercase tracking-widest">Est. Delivery Time (Min)</label>
                      <input name="estDeliveryTime" value={formData.estDeliveryTime} onChange={handleInputChange} type="number" placeholder="45" className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-brand-yellow/10 outline-none transition-all" />
                    </div>
                  </div>
                </div>
              )}


            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-gray-100 flex items-center justify-end gap-4 bg-gray-50/50">
          <button onClick={onClose} className="px-6 py-3 bg-white border border-gray-200 text-gray-600 rounded-2xl text-sm font-bold hover:bg-gray-50 transition-all">
            Cancel
          </button>
          <button onClick={() => onSave(formData)} className="flex items-center gap-2 px-8 py-3 bg-sidebar text-white rounded-2xl text-sm font-bold shadow-xl shadow-sidebar/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
            <Save size={18} />
            Save Restaurant
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddRestaurantModal;
