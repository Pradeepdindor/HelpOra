import React from 'react';
import { Phone, Users, UserPlus } from 'lucide-react';
import { cn } from '../lib/utils';

interface ToggleProps {
  label: string;
  icon: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const Toggle: React.FC<ToggleProps> = ({ label, icon, checked, onChange }) => (
  <button
    onClick={() => onChange(!checked)}
    className={cn(
      "flex items-center justify-between w-full p-4 rounded-2xl border transition-all duration-300",
      checked 
        ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 shadow-lg shadow-cyan-500/5" 
        : "bg-white/5 border-white/5 text-slate-500"
    )}
  >
    <div className="flex items-center gap-3">
      <div className={cn(
        "p-2 rounded-xl",
        checked ? "bg-cyan-500/20 text-cyan-400" : "bg-white/5 text-slate-600"
      )}>
        {icon}
      </div>
      <span className="font-medium text-sm">{label}</span>
    </div>
    <div className={cn(
      "w-12 h-6 rounded-full relative transition-colors duration-300",
      checked ? "bg-cyan-500" : "bg-slate-700"
    )}>
      <div className={cn(
        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300",
        checked ? "left-7" : "left-1"
      )} />
    </div>
  </button>
);

interface EmergencyTogglesProps {
  channels: {
    call: boolean;
    nearbyUsers: boolean;
    contacts: boolean;
  };
  onChange: (channels: {
    call: boolean;
    nearbyUsers: boolean;
    contacts: boolean;
  }) => void;
}

export const EmergencyToggles: React.FC<EmergencyTogglesProps> = ({ channels, onChange }) => {
  return (
    <div className="space-y-3 w-full max-w-sm mx-auto">
      <Toggle
        label="Call emergency number"
        icon={<Phone className="w-5 h-5" />}
        checked={channels.call}
        onChange={(checked) => onChange({ ...channels, call: checked })}
      />
      <Toggle
        label="Notify nearby HelpOra users"
        icon={<Users className="w-5 h-5" />}
        checked={channels.nearbyUsers}
        onChange={(checked) => onChange({ ...channels, nearbyUsers: checked })}
      />
      <Toggle
        label="Notify my emergency contacts"
        icon={<UserPlus className="w-5 h-5" />}
        checked={channels.contacts}
        onChange={(checked) => onChange({ ...channels, contacts: checked })}
      />
    </div>
  );
};
