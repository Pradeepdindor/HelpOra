import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Phone, Plus, Trash2, ShieldAlert, Mail, ArrowRight, Loader2, AlertTriangle } from 'lucide-react';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { UserProfile, EmergencyContact, EmergencyType } from '../types';
import { STORAGE_KEYS } from '../constants';

interface AuthProps {
  onAuthComplete: (profile: UserProfile) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthComplete }) => {
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [contacts, setContacts] = useState<EmergencyContact[]>([{ name: '', phone: '' }]);
  const [defaultType, setDefaultType] = useState<EmergencyType>('Police');
  const [error, setError] = useState<string | null>(null);

  const addContact = () => {
    if (contacts.length < 3) {
      setContacts([...contacts, { name: '', phone: '' }]);
    }
  };

  const removeContact = (index: number) => {
    setContacts(contacts.filter((_, i) => i !== index));
  };

  const updateContact = (index: number, field: keyof EmergencyContact, value: string) => {
    const newContacts = [...contacts];
    newContacts[index][field] = value;
    setContacts(newContacts);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (!name || !email || !phone) {
        throw new Error("Please fill in all required fields");
      }
      if (contacts.filter(c => c.name && c.phone).length < 1) {
        throw new Error("Please add at least one emergency contact");
      }

      const uid = crypto.randomUUID();

      const profile: UserProfile = {
        uid,
        name,
        phone,
        email,
        emergencyContacts: contacts.filter(c => c.name && c.phone),
        defaultEmergencyType: defaultType,
        isEmailVerified: true, // Auto-verified for simulation
        isPhoneVerified: true  // Auto-verified for simulation
      };

      // Save to Firestore for tracking SOS events
      await setDoc(doc(db, 'users', uid), profile);
      
      // Save locally
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
      onAuthComplete(profile);
    } catch (err: any) {
      console.error('Registration Error:', err);
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-brand-card border border-white/10 rounded-[32px] p-8 shadow-2xl space-y-8 overflow-y-auto max-h-[90vh] scrollbar-hide"
      >
        <div className="text-center space-y-2">
          <div className="inline-flex p-4 bg-red-600 rounded-2xl text-white shadow-lg shadow-red-500/20 mb-2">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white">HelpOra</h1>
          <p className="text-slate-400">Create your local profile to stay safe</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-6">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3"
              >
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-200">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                required
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 outline-none transition-all placeholder:text-slate-600"
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 outline-none transition-all placeholder:text-slate-600"
              />
            </div>

            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                required
                type="tel"
                placeholder="Mobile Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 outline-none transition-all placeholder:text-slate-600"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400">SOS Preference</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Police', 'Medical', 'Fire'] as EmergencyType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDefaultType(type)}
                    className={`py-2 rounded-lg text-sm font-medium transition-all ${
                      defaultType === type
                        ? 'bg-red-600 text-white shadow-lg shadow-red-500/20'
                        : 'bg-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-300">Emergency Contacts</h2>
                {contacts.length < 3 && (
                  <button
                    type="button"
                    onClick={addContact}
                    className="text-cyan-400 text-sm font-medium flex items-center gap-1 hover:text-cyan-300 transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                )}
              </div>

              {contacts.map((contact, index) => (
                <div key={index} className="p-4 bg-white/5 border border-white/5 rounded-xl space-y-3 relative">
                  {contacts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeContact(index)}
                      className="absolute top-2 right-2 text-slate-600 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <input
                    required
                    type="text"
                    placeholder="Contact Name"
                    value={contact.name}
                    onChange={(e) => updateContact(index, 'name', e.target.value)}
                    className="w-full px-3 py-2 bg-brand-bg border border-white/10 rounded-lg text-white outline-none focus:ring-2 focus:ring-cyan-500 placeholder:text-slate-600"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Contact Phone"
                    value={contact.phone}
                    onChange={(e) => updateContact(index, 'phone', e.target.value)}
                    className="w-full px-3 py-2 bg-brand-bg border border-white/10 rounded-lg text-white outline-none focus:ring-2 focus:ring-cyan-500 placeholder:text-slate-600"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-cyan-600 text-white font-bold rounded-2xl shadow-xl shadow-cyan-500/20 hover:bg-cyan-700 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Sign Up & Continue
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};
