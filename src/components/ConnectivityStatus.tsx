import React from 'react';
import { WifiOff, Wifi, CloudOff, CloudUpload } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ConnectivityStatusProps {
  isOffline: boolean;
}

export const ConnectivityStatus: React.FC<ConnectivityStatusProps> = ({ isOffline }) => {
  return (
    <AnimatePresence>
      {isOffline ? (
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -50, opacity: 0 }}
          className="fixed top-0 left-0 right-0 z-[100] p-2 bg-red-600 text-white flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest shadow-xl"
        >
          <WifiOff className="w-4 h-4" />
          <span>Offline Mode: SOS will be queued locally</span>
          <CloudOff className="w-4 h-4" />
        </motion.div>
      ) : (
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -50, opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="fixed top-0 left-0 right-0 z-[100] p-2 bg-cyan-600 text-white flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest shadow-xl"
        >
          <Wifi className="w-4 h-4" />
          <span>Online: Syncing data...</span>
          <CloudUpload className="w-4 h-4" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
