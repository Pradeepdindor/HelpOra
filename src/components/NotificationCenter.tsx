import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X, MapPin, ShieldAlert, Trash2, Clock } from 'lucide-react';
import { Notification } from '../types';
import { cn } from '../lib/utils';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onNotificationClick: (notification: Notification) => void;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  isOpen,
  onClose,
  notifications,
  onNotificationClick,
  onDismiss,
  onClearAll
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-sm bg-brand-bg border-l border-white/10 z-[70] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-brand-card/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl">
                  <Bell className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-white">Notifications</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {notifications.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                  <Bell className="w-16 h-16 text-slate-600" />
                  <p className="text-slate-400 font-medium">No notifications yet</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <motion.div
                    key={notification.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={cn(
                      "group p-4 rounded-2xl border transition-all cursor-pointer relative",
                      notification.isRead 
                        ? "bg-brand-card/30 border-white/5" 
                        : "bg-brand-card border-white/10 shadow-lg"
                    )}
                    onClick={() => onNotificationClick(notification)}
                  >
                    {!notification.isRead && (
                      <div className="absolute top-4 right-4 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
                    )}
                    
                    <div className="flex gap-4">
                      <div className={cn(
                        "p-3 rounded-xl shrink-0",
                        notification.type === 'emergency' ? "bg-red-500/20 text-red-500" : "bg-cyan-500/20 text-cyan-400"
                      )}>
                        {notification.type === 'emergency' ? <ShieldAlert className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                      </div>
                      
                      <div className="space-y-1 pr-6">
                        <h3 className="font-bold text-slate-100 leading-tight">{notification.title}</h3>
                        <p className="text-sm text-slate-400 leading-relaxed">{notification.message}</p>
                        <div className="flex items-center gap-2 pt-2">
                          <Clock className="w-3 h-3 text-slate-600" />
                          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                            {new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDismiss(notification.id);
                      }}
                      className="absolute bottom-4 right-4 p-2 text-slate-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-4 border-t border-white/5 bg-brand-card/30">
                <button
                  onClick={onClearAll}
                  className="w-full py-3 text-sm font-bold text-slate-500 hover:text-red-500 transition-colors uppercase tracking-widest"
                >
                  Clear All Notifications
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
