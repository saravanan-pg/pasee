import React from 'react';
import { MapPin } from 'lucide-react';

interface Marker {
  id: string;
  lat: number;
  lng: number;
  name: string;
  status: string;
}

interface MapPlaceholderProps {
  title: string;
  markers: Marker[];
  height?: string;
}

const MapPlaceholder: React.FC<MapPlaceholderProps> = ({ title, markers, height = "h-[400px]" }) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
      case 'online':
        return 'text-emerald-500';
      case 'busy':
      case 'on delivery':
        return 'text-amber-500';
      case 'closed':
      case 'offline':
        return 'text-red-500';
      case 'suspended':
        return 'text-gray-400';
      default:
        return 'text-blue-500';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
      <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
        <h3 className="font-bold text-gray-900">{title}</h3>
        <div className="flex gap-4 text-[10px] font-bold uppercase tracking-wider">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <span>Active</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
            <span>Busy</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <span>Inactive</span>
          </div>
        </div>
      </div>
      
      <div className={`${height} bg-slate-100 relative overflow-hidden group`}>
        {/* Simple grid pattern to look like a map */}
        <div className="absolute inset-0" style={{ 
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', 
          backgroundSize: '40px 40px' 
        }}></div>
        
        {/* Mock Map Markers */}
        {markers.map((marker) => (
          <div 
            key={marker.id}
            className="absolute transition-all duration-300 hover:scale-110 cursor-pointer group/marker"
            style={{ left: `${marker.lng}%`, top: `${marker.lat}%` }}
          >
            <MapPin className={getStatusColor(marker.status)} size={24} fill="currentColor" fillOpacity={0.2} />
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-sidebar text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover/marker:opacity-100 whitespace-nowrap transition-opacity pointer-events-none z-10 font-medium">
              {marker.name}
            </div>
          </div>
        ))}

        {/* Map Controls Mock */}
        <div className="absolute right-4 bottom-4 flex flex-col gap-2">
          <button className="w-8 h-8 bg-white rounded-lg shadow-sm flex items-center justify-center font-bold text-gray-600 hover:bg-gray-50">+</button>
          <button className="w-8 h-8 bg-white rounded-lg shadow-sm flex items-center justify-center font-bold text-gray-600 hover:bg-gray-50">-</button>
        </div>

        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center justify-center">
          <p className="text-sidebar font-bold text-sm bg-white/90 px-4 py-2 rounded-full shadow-lg">Live Map View (Static Simulation)</p>
        </div>
      </div>
    </div>
  );
};

export default MapPlaceholder;
