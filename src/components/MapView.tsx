import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Navigation, ShieldAlert, Hospital, Flame } from 'lucide-react';
import { Location, EmergencyType } from '../types';
import { MOCK_EMERGENCY_SERVICES } from '../constants';

interface MapViewProps {
  userLocation: Location | null;
  emergencyType: EmergencyType;
  isSOSActive: boolean;
  victimLocation?: Location;
  victimName?: string;
}

export const MapView: React.FC<MapViewProps> = ({ 
  userLocation, 
  emergencyType, 
  isSOSActive,
  victimLocation,
  victimName
}) => {
  // Simple simulated map using a grid and markers
  return (
    <div className="relative w-full h-64 bg-brand-bg rounded-3xl overflow-hidden border border-white/10 shadow-inner">
      {/* Simulated Grid */}
      <div className="absolute inset-0 grid grid-cols-12 grid-rows-12 opacity-10">
        {Array.from({ length: 144 }).map((_, i) => (
          <div key={i} className="border-[0.5px] border-slate-700" />
        ))}
      </div>

      {/* Simulated Roads */}
      <div className="absolute top-1/2 left-0 w-full h-4 bg-slate-800/50 -translate-y-1/2" />
      <div className="absolute top-0 left-1/2 w-4 h-full bg-slate-800/50 -translate-x-1/2" />

      {/* Emergency Service Markers */}
      {MOCK_EMERGENCY_SERVICES.map((service, index) => (
        <motion.div
          key={service.id}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: index * 0.1 }}
          className="absolute flex flex-col items-center gap-1"
          style={{
            top: `${20 + index * 20}%`,
            left: `${15 + index * 25}%`
          }}
        >
          <div className={`p-2 rounded-full shadow-lg ${
            service.type === 'Police' ? 'bg-red-500' : 
            service.type === 'Medical' ? 'bg-cyan-500' : 'bg-orange-500'
          } text-white`}>
            {service.type === 'Police' && <ShieldAlert className="w-4 h-4" />}
            {service.type === 'Medical' && <Hospital className="w-4 h-4" />}
            {service.type === 'Fire' && <Flame className="w-4 h-4" />}
          </div>
          <span className="text-[10px] font-bold text-slate-400 bg-brand-card/80 px-1 rounded border border-white/5">{service.name}</span>
        </motion.div>
      ))}

      {/* Victim Marker (Rescuer View) */}
      {victimLocation && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute top-1/3 left-2/3 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 z-20"
        >
          <div className="relative">
            <motion.div
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 bg-red-500 rounded-full"
            />
            <div className="relative p-3 bg-red-600 rounded-full shadow-2xl text-white border-4 border-brand-bg">
              <ShieldAlert className="w-6 h-6" />
            </div>
          </div>
          <span className="text-xs font-bold text-white bg-red-600 px-2 py-0.5 rounded-full shadow-sm border border-white/10 whitespace-nowrap">
            {victimName || 'Victim'}
          </span>
        </motion.div>
      )}

      {/* User Marker */}
      {userLocation && (
        <motion.div
          animate={isSOSActive ? {
            scale: [1, 1.2, 1],
            opacity: [1, 0.8, 1]
          } : {}}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 z-10"
        >
          <div className={`p-3 rounded-full shadow-2xl ${isSOSActive ? 'bg-red-600 animate-pulse' : 'bg-cyan-500'} text-white border-4 border-brand-bg`}>
            <Navigation className="w-6 h-6 rotate-45" />
          </div>
          <span className="text-xs font-bold text-white bg-brand-card px-2 py-0.5 rounded-full shadow-sm border border-white/10">You</span>
        </motion.div>
      )}

      {/* Nearby Users Simulation (only if SOS active) */}
      {isSOSActive && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute top-1/4 left-1/3 p-2 bg-cyan-500 rounded-full text-white shadow-lg"
          >
            <MapPin className="w-4 h-4" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute bottom-1/4 right-1/4 p-2 bg-cyan-500 rounded-full text-white shadow-lg"
          >
            <MapPin className="w-4 h-4" />
          </motion.div>
        </>
      )}

      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <button className="p-2 bg-brand-card rounded-full shadow-lg text-slate-400 hover:text-cyan-400 transition-colors border border-white/10">
          <Navigation className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
