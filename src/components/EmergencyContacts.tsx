import React from 'react';
import { Phone, MessageSquare, User } from 'lucide-react';
import { EmergencyContact } from '../types';
import { motion } from 'motion/react';

interface EmergencyContactsProps {
  contacts: EmergencyContact[];
  onCall: (contact: EmergencyContact) => void;
  onSMS: (contact: EmergencyContact) => void;
}

export const EmergencyContacts: React.FC<EmergencyContactsProps> = ({ contacts, onCall, onSMS }) => {
  if (contacts.length === 0) return null;

  return (
    <div className="space-y-4">
      <h2 className="px-2 text-sm font-bold text-slate-500 uppercase tracking-widest">Emergency Contacts</h2>
      <div className="grid grid-cols-1 gap-4">
        {contacts.map((contact, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-brand-card rounded-2xl border border-white/5 p-4 flex items-center justify-between shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white">{contact.name}</p>
                <p className="text-xs text-slate-500">{contact.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onCall(contact)}
                className="p-3 bg-cyan-600/10 text-cyan-400 rounded-xl hover:bg-cyan-600/20 transition-colors"
                title="Call"
              >
                <Phone className="w-5 h-5" />
              </button>
              <button
                onClick={() => onSMS(contact)}
                className="p-3 bg-brand-bg text-slate-400 rounded-xl hover:text-cyan-400 transition-colors"
                title="SMS"
              >
                <MessageSquare className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
