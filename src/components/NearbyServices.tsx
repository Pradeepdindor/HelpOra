import React from 'react';
import { MapPin, Phone, Navigation } from 'lucide-react';
import { MOCK_EMERGENCY_SERVICES } from '../constants';
import { EmergencyType } from '../types';
import { cn } from '../lib/utils';

interface NearbyServicesProps {
  currentLocation: { latitude: number; longitude: number } | null;
  onCall?: (service: any) => void;
  onSend?: (service: any) => void;
}

export const NearbyServices: React.FC<NearbyServicesProps> = ({ currentLocation, onCall, onSend }) => {
  const getTypeColor = (type: EmergencyType) => {
    switch (type) {
      case 'Police': return 'text-red-500 bg-red-500/20';
      case 'Medical': return 'text-cyan-400 bg-cyan-400/20';
      case 'Fire': return 'text-orange-400 bg-orange-400/20';
    }
  };

  return (
    <div className="space-y-4 w-full max-w-sm mx-auto">
      <div className="flex items-center justify-between px-2">
        <h2 className="font-bold text-white">Nearby Emergency Services</h2>
        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Within 5km</span>
      </div>

      <div className="space-y-3">
        {MOCK_EMERGENCY_SERVICES.map((service) => (
          <div
            key={service.id}
            className="p-4 bg-brand-card rounded-2xl border border-white/5 shadow-xl hover:bg-brand-card/80 transition-all group"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase", getTypeColor(service.type))}>
                    {service.type}
                  </span>
                  <span className="text-xs font-bold text-slate-600">{service.distance}</span>
                </div>
                <h3 className="font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">{service.name}</h3>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="w-3 h-3" />
                  <span>{service.address}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => onCall?.(service)}
                  className="p-2 bg-white/5 text-slate-400 rounded-xl hover:bg-red-500/20 hover:text-red-500 transition-all"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => onSend?.(service)}
                  className="p-2 bg-white/5 text-slate-400 rounded-xl hover:bg-cyan-500/20 hover:text-cyan-400 transition-all"
                >
                  <Navigation className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
