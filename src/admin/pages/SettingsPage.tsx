import React from 'react';
import { Settings, Shield, Bell, Globe, Save } from 'lucide-react';

const SettingsPage: React.FC = () => {
  return (
    <div className="max-w-4xl space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Platform Settings</h1>
        <p className="text-sm text-gray-500">Configure global parameters and security for the Pasee platform.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-brand-yellow text-sidebar rounded-xl font-bold transition-all shadow-md">
            <Settings size={20} /> General
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-100 rounded-xl font-medium transition-all">
            <Shield size={20} /> Security
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-100 rounded-xl font-medium transition-all">
            <Bell size={20} /> Notifications
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-100 rounded-xl font-medium transition-all">
            <Globe size={20} /> Region
          </button>
        </div>

        <div className="md:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
          <section className="space-y-6">
            <h3 className="text-lg font-bold text-gray-900 pb-2 border-b border-gray-100">Global Commission</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase">Default Commission (%)</label>
                <input type="number" defaultValue={10} className="w-full px-4 py-2.5 bg-gray-50 border-transparent rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-brand-yellow/20 outline-none transition-all" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase">Service Fee ($)</label>
                <input type="number" defaultValue={1.50} className="w-full px-4 py-2.5 bg-gray-50 border-transparent rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-brand-yellow/20 outline-none transition-all" />
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-lg font-bold text-gray-900 pb-2 border-b border-gray-100">Platform Limits</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                <div>
                  <p className="text-sm font-bold text-gray-900">Auto-Suspend Restaurants</p>
                  <p className="text-xs text-gray-500">Suspend if rating drops below 3.0</p>
                </div>
                <div className="w-10 h-6 bg-emerald-500 rounded-full relative p-1 cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full ml-auto"></div>
                </div>
              </div>
            </div>
          </section>

          <div className="flex justify-end pt-4">
            <button className="flex items-center gap-2 px-6 py-3 bg-sidebar text-white rounded-xl font-bold shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all">
              <Save size={20} /> Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
