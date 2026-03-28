import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, Users, UserPlus, CheckCircle2, X, Loader2 } from 'lucide-react';
import { EmergencyType } from '../types';
import { cn } from '../lib/utils';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  emergencyType: EmergencyType;
  channels: {
    call: boolean;
    nearbyUsers: boolean;
    contacts: boolean;
  };
}

export const SOSModal: React.FC<SOSModalProps> = ({ isOpen, onClose, emergencyType, channels }) => {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setProgress(0);
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => setStep(1), 500);
            return 100;
          }
          return prev + 2;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const getEmergencyNumber = (type: EmergencyType) => {
    switch (type) {
      case 'Police': return '100';
      case 'Medical': return '108';
      case 'Fire': return '101';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="p-8 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-gray-900">
              {step === 0 ? "SOS Triggered" : "Help is on the way!"}
            </h2>
            <p className="text-gray-500">
              {step === 0 
                ? `Initiating ${emergencyType} emergency protocols...` 
                : "All selected channels have been notified."}
            </p>
          </div>

          <div className="space-y-4">
            {channels.call && (
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 text-red-600 rounded-xl">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Emergency Call</p>
                    <p className="text-xs text-gray-500">Calling {getEmergencyNumber(emergencyType)}</p>
                  </div>
                </div>
                {progress < 40 ? <Loader2 className="w-5 h-5 animate-spin text-gray-400" /> : <CheckCircle2 className="w-5 h-5 text-green-500" />}
              </div>
            )}

            {channels.nearbyUsers && (
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Nearby Users</p>
                    <p className="text-xs text-gray-500">Alerting all people within 5km</p>
                  </div>
                </div>
                {progress < 70 ? <Loader2 className="w-5 h-5 animate-spin text-gray-400" /> : <CheckCircle2 className="w-5 h-5 text-green-500" />}
              </div>
            )}

            {channels.contacts && (
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Emergency Contacts</p>
                    <p className="text-xs text-gray-500">Sending SMS with location</p>
                  </div>
                </div>
                {progress < 100 ? <Loader2 className="w-5 h-5 animate-spin text-gray-400" /> : <CheckCircle2 className="w-5 h-5 text-green-500" />}
              </div>
            )}
          </div>

          {step === 0 && (
            <div className="space-y-2">
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-red-600"
                />
              </div>
              <p className="text-center text-xs font-bold text-red-600 uppercase tracking-widest">
                {progress}% Complete
              </p>
            </div>
          )}

          {step === 1 && (
            <motion.button
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              onClick={onClose}
              className="w-full py-4 bg-green-600 text-white font-bold rounded-2xl shadow-xl shadow-green-100 hover:bg-green-700 transition-all"
            >
              I'm Safe Now
            </motion.button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
