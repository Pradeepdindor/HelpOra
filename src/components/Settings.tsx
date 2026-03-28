import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, Phone, ShieldAlert, Plus, Trash2, CheckCircle2, AlertCircle, X, Loader2, LogOut } from 'lucide-react';
import { UserProfile, EmergencyType, EmergencyContact } from '../types';
import { cn } from '../lib/utils';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { STORAGE_KEYS } from '../constants';

interface SettingsProps {
  profile: UserProfile;
  onUpdate: (profile: UserProfile) => void;
  onLogout: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ profile, onUpdate, onLogout }) => {
  const [formData, setFormData] = useState<UserProfile>({ ...profile });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleAddContact = () => {
    if (formData.emergencyContacts.length >= 3) return;
    setFormData({
      ...formData,
      emergencyContacts: [...formData.emergencyContacts, { name: '', phone: '' }]
    });
  };

  const handleRemoveContact = (index: number) => {
    const updated = formData.emergencyContacts.filter((_, i) => i !== index);
    setFormData({ ...formData, emergencyContacts: updated });
  };

  const handleContactChange = (index: number, field: keyof EmergencyContact, value: string) => {
    const updated = [...formData.emergencyContacts];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, emergencyContacts: updated });
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setError('Name cannot be empty');
      return;
    }

    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const updatedProfile: UserProfile = {
        ...formData,
        emergencyContacts: formData.emergencyContacts.filter(c => c.name && c.phone)
      };

      // Save to Firestore
      const userRef = doc(db, 'users', profile.uid);
      await setDoc(userRef, updatedProfile);
      
      // Save locally
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(updatedProfile));
      onUpdate(updatedProfile);
      setFormData(updatedProfile);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);

    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-2xl font-bold text-white">Settings</h2>
        {isSaving && <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />}
      </div>

      {success && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-3 text-green-500 text-sm">
          <CheckCircle2 className="w-5 h-5" />
          Profile updated successfully
        </div>
      )}

      {/* Profile Section */}
      <div className="space-y-4">
        <h3 className="px-2 text-xs font-bold text-slate-500 uppercase tracking-widest">Personal Information</h3>
        <div className="bg-brand-card rounded-3xl border border-white/5 p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-brand-bg border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-cyan-400/50 transition-all outline-none"
                placeholder="Your Name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Email Address</label>
            </div>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-brand-bg border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-cyan-400/50 transition-all outline-none"
                placeholder="Email"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Mobile Number</label>
            </div>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-brand-bg border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-cyan-400/50 transition-all outline-none"
                placeholder="Phone Number"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="space-y-4">
        <h3 className="px-2 text-xs font-bold text-slate-500 uppercase tracking-widest">SOS Preferences</h3>
        <div className="bg-brand-card rounded-3xl border border-white/5 p-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Default Emergency Type</label>
            <div className="relative">
              <ShieldAlert className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <select
                value={formData.defaultEmergencyType}
                onChange={(e) => setFormData({ ...formData, defaultEmergencyType: e.target.value as EmergencyType })}
                className="w-full bg-brand-bg border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-cyan-400/50 transition-all outline-none appearance-none"
              >
                <option value="Police">Police</option>
                <option value="Medical">Medical</option>
                <option value="Fire">Fire</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Contacts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Emergency Contacts</h3>
          <button
            onClick={handleAddContact}
            disabled={formData.emergencyContacts.length >= 3}
            className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
        
        <div className="space-y-4">
          {formData.emergencyContacts.map((contact, index) => (
            <div key={index} className="bg-brand-card rounded-3xl border border-white/5 p-6 space-y-4 relative group">
              <button
                onClick={() => handleRemoveContact(index)}
                className="absolute top-4 right-4 p-2 text-slate-600 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Contact Name</label>
                <input
                  type="text"
                  value={contact.name}
                  onChange={(e) => handleContactChange(index, 'name', e.target.value)}
                  className="w-full bg-brand-bg border border-white/10 rounded-2xl py-3 px-4 text-white focus:border-cyan-400/50 transition-all outline-none"
                  placeholder="Contact Name"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Phone Number</label>
                <input
                  type="tel"
                  value={contact.phone}
                  onChange={(e) => handleContactChange(index, 'phone', e.target.value)}
                  className="w-full bg-brand-bg border border-white/10 rounded-2xl py-3 px-4 text-white focus:border-cyan-400/50 transition-all outline-none"
                  placeholder="Phone Number"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <div className="space-y-4">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full py-5 bg-cyan-600 text-white font-bold rounded-3xl shadow-xl shadow-cyan-500/20 hover:bg-cyan-700 transition-all disabled:opacity-50"
        >
          Save Changes
        </button>

        <button
          onClick={onLogout}
          className="w-full py-5 bg-red-600/10 border border-red-500/20 text-red-500 font-bold rounded-3xl hover:bg-red-600/20 transition-all flex items-center justify-center gap-2"
        >
          <LogOut className="w-5 h-5" />
          Log Out
        </button>
      </div>
    </div>
  );
};
