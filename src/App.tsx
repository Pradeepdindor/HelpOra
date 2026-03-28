/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, MapPin, Settings, History, Info, ChevronDown, Bell, LogOut, X, AlertTriangle, Phone } from 'lucide-react';
import { Auth } from './components/Auth';
import { Settings as SettingsScreen } from './components/Settings';
import { SOSButton } from './components/SOSButton';
import { EmergencyToggles } from './components/EmergencyToggles';
import { NearbyServices } from './components/NearbyServices';
import { EmergencyContacts } from './components/EmergencyContacts';
import { SOSModal } from './components/SOSModal';
import { MapView } from './components/MapView';
import { VoiceRecorder } from './components/VoiceRecorder';
import { ConnectivityStatus } from './components/ConnectivityStatus';
import { NotificationCenter } from './components/NotificationCenter';
import { useLocation } from './hooks/useLocation';
import { useOffline } from './hooks/useOffline';
import { UserProfile, EmergencyType, SOSEvent, Location, Notification } from './types';
import { STORAGE_KEYS } from './constants';
import { cn } from './lib/utils';
import { db } from './firebase';
import { doc, getDoc, setDoc, collection, addDoc } from 'firebase/firestore';

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [emergencyType, setEmergencyType] = useState<EmergencyType>('Police');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [channels, setChannels] = useState({
    call: true,
    nearbyUsers: true,
    contacts: true
  });
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [sosEvents, setSosEvents] = useState<SOSEvent[]>([]);
  const [activeTab, setActiveTab] = useState<'home' | 'map' | 'history' | 'settings'>('home');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [activeEmergencyNotification, setActiveEmergencyNotification] = useState<Notification | null>(null);
  const [isSimulatingCall, setIsSimulatingCall] = useState(false);
  const [simulatedCallTarget, setSimulatedCallTarget] = useState<string | null>(null);
  const [simulatedSmsMessage, setSimulatedSmsMessage] = useState<string | null>(null);

  const { location, error: locationError } = useLocation();
  const isOffline = useOffline();

  useEffect(() => {
    const checkProfile = async () => {
      const savedProfile = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      if (savedProfile) {
        const data = JSON.parse(savedProfile) as UserProfile;
        setProfile(data);
        setEmergencyType(data.defaultEmergencyType);
        
        // Optionally sync with Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', data.uid));
          if (userDoc.exists()) {
            const firestoreData = userDoc.data() as UserProfile;
            setProfile(firestoreData);
            localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(firestoreData));
          }
        } catch (err) {
          console.error('Error syncing profile:', err);
        }
      }
      setIsLoaded(true);
    };

    checkProfile();

    const savedEvents = localStorage.getItem(STORAGE_KEYS.SOS_EVENTS);
    if (savedEvents) {
      setSosEvents(JSON.parse(savedEvents));
    }
    const savedNotifications = localStorage.getItem('help_ora_notifications');
    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    }

    return () => {};
  }, []);

  useEffect(() => {
    localStorage.setItem('help_ora_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const isProfileComplete = (p: UserProfile | null) => {
    return !!(p && p.name && p.phone && p.emergencyContacts && p.emergencyContacts.length > 0);
  };

  const handleSOS = () => {
    if (!location) {
      alert("Location access is required for SOS.");
      return;
    }
    
    setIsSOSActive(true);
    setShowSOSModal(true);

    const newEvent: SOSEvent = {
      id: Date.now().toString(),
      userId: profile?.uid || 'anonymous',
      emergencyType,
      timestamp: Date.now(),
      location,
      channelsUsed: channels,
      status: 'active'
    };

    const updatedEvents = [newEvent, ...sosEvents];
    setSosEvents(updatedEvents);
    localStorage.setItem(STORAGE_KEYS.SOS_EVENTS, JSON.stringify(updatedEvents));

    // Save to Firestore
    if (profile?.uid) {
      try {
        addDoc(collection(db, 'sos_events'), newEvent);
      } catch (err) {
        console.error('Error saving SOS event to Firestore:', err);
      }
    }

    if (isOffline) {
      const pending = JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_SOS) || '[]');
      localStorage.setItem(STORAGE_KEYS.PENDING_SOS, JSON.stringify([...pending, newEvent]));
    }
  };

  const simulateNearbySOS = () => {
    if (!location) return;
    
    const victimLocation = {
      latitude: location.latitude + 0.005,
      longitude: location.longitude + 0.005,
      timestamp: Date.now()
    };

    const newNotification: Notification = {
      id: Date.now().toString(),
      title: "Help Needed Nearby",
      message: `A person near you needs ${emergencyType} help. Tap to view location.`,
      timestamp: Date.now(),
      type: 'emergency',
      emergencyType: emergencyType,
      victimLocation,
      victimName: "Sarah Miller",
      isRead: false
    };

    setNotifications([newNotification, ...notifications]);
    setShowNotificationCenter(true);
  };

  const handleNotificationClick = (notification: Notification) => {
    setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, isRead: true } : n));
    if (notification.type === 'emergency' && notification.victimLocation) {
      setActiveEmergencyNotification(notification);
      setActiveTab('map');
      setShowNotificationCenter(false);
    }
  };

  const handleDismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.USER_PROFILE);
    setProfile(null);
    setActiveTab('home');
  };

  const handleContactCall = (contact: { name: string, phone: string }) => {
    setSimulatedCallTarget(contact.name);
    setIsSimulatingCall(true);
    setTimeout(() => {
      setIsSimulatingCall(false);
      setSimulatedCallTarget(null);
    }, 4000);
  };

  const handleContactSms = (contact: { name: string, phone: string }) => {
    setSimulatedSmsMessage(`Simulating SMS to ${contact.name} with live location link: https://helpora.app/live/${profile?.uid}`);
    setTimeout(() => setSimulatedSmsMessage(null), 4000);
  };

  const handleServiceCall = (service: any) => {
    setSimulatedCallTarget(service.name);
    setIsSimulatingCall(true);
    setTimeout(() => {
      setIsSimulatingCall(false);
      setSimulatedCallTarget(null);
    }, 4000);
  };

  const handleServiceSend = (service: any) => {
    setSimulatedSmsMessage(`Simulating location sent to ${service.name}`);
    setTimeout(() => setSimulatedSmsMessage(null), 4000);
  };

  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(updatedProfile));
  };

  if (!isLoaded) return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!profile) {
    return <Auth onAuthComplete={setProfile} />;
  }

  if (!isProfileComplete(profile)) {
    return (
      <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center p-6 space-y-6">
        <div className="p-6 bg-red-600 rounded-3xl text-white shadow-2xl shadow-red-500/20">
          <ShieldAlert className="w-16 h-16" />
        </div>
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-white">Profile Incomplete</h1>
          <p className="text-slate-400">Please contact support or try registering again.</p>
        </div>
        <button 
          onClick={handleLogout}
          className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-white font-bold hover:bg-white/10 transition-all"
        >
          Sign Out
        </button>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-brand-bg text-slate-100 font-sans pb-24">
      <ConnectivityStatus isOffline={isOffline} />
      
      {/* Header */}
      <header className="bg-brand-card/80 backdrop-blur-xl px-6 pt-12 pb-6 flex items-center justify-between shadow-lg sticky top-0 z-40 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-600 rounded-xl text-white shadow-lg shadow-red-500/20">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">HelpOra</h1>
            <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-bold uppercase tracking-widest">
              <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
              Live Protection
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setActiveTab('settings')}
            className={cn(
              "p-2 transition-colors",
              activeTab === 'settings' ? "text-cyan-400" : "text-slate-400 hover:text-cyan-400"
            )}
          >
            <Settings className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setShowNotificationCenter(true)}
            className="p-2 text-slate-400 hover:text-cyan-400 transition-colors relative"
          >
            <Bell className="w-6 h-6" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-brand-card">
                {unreadCount}
              </span>
            )}
          </button>
          <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </header>

      <main className="px-6 py-8 space-y-10 max-w-md mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-10"
            >
              {/* Emergency Type Selector */}
              <div className="relative">
                <button
                  onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                  className="w-full flex items-center justify-between p-4 bg-brand-card rounded-2xl border border-white/5 shadow-xl hover:bg-brand-card/80 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "p-2 rounded-xl",
                      emergencyType === 'Police' ? "bg-red-500/20 text-red-500" :
                      emergencyType === 'Medical' ? "bg-cyan-500/20 text-cyan-400" : "bg-orange-500/20 text-orange-400"
                    )}>
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Emergency Type</p>
                      <p className="font-bold text-white">{emergencyType}</p>
                    </div>
                  </div>
                  <ChevronDown className={cn("w-5 h-5 text-slate-500 transition-transform", showTypeDropdown && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {showTypeDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full left-0 right-0 mt-2 bg-brand-card rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-50 backdrop-blur-2xl"
                    >
                      {(['Police', 'Medical', 'Fire'] as EmergencyType[]).map((type) => (
                        <button
                          key={type}
                          onClick={() => {
                            setEmergencyType(type);
                            setShowTypeDropdown(false);
                          }}
                          className="w-full p-4 text-left hover:bg-white/5 font-bold text-slate-300 transition-colors border-b border-white/5 last:border-none"
                        >
                          {type}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* SOS Button Section */}
              <div className="flex flex-col items-center space-y-8 py-4">
                <SOSButton
                  emergencyType={emergencyType}
                  onSOS={handleSOS}
                  onLongPressStart={() => setIsRecording(true)}
                  onLongPressEnd={() => setIsRecording(false)}
                  isRecording={isRecording}
                />
                
                <div className="text-center space-y-1">
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Current Status</p>
                  <div className="flex items-center gap-2 text-cyan-400 font-bold">
                    <MapPin className="w-4 h-4" />
                    <span>{location ? "Location Active" : "Searching Location..."}</span>
                  </div>
                </div>

                {/* Demo Button */}
                <button
                  onClick={simulateNearbySOS}
                  className="px-6 py-3 bg-brand-card border border-white/10 rounded-xl text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-cyan-400 hover:border-cyan-400/50 transition-all flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4" />
                  Simulate Nearby SOS
                </button>
              </div>

              {/* Channel Toggles */}
              <div className="space-y-4">
                <h2 className="px-2 text-sm font-bold text-slate-500 uppercase tracking-widest">Emergency Channels</h2>
                <EmergencyToggles channels={channels} onChange={setChannels} />
              </div>

              {/* Emergency Contacts */}
              <EmergencyContacts 
                contacts={profile.emergencyContacts} 
                onCall={handleContactCall}
                onSMS={handleContactSms}
              />

              {/* Nearby Services */}
              <NearbyServices 
                currentLocation={location} 
                onCall={handleServiceCall}
                onSend={handleServiceSend}
              />
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <SettingsScreen 
                profile={profile} 
                onUpdate={handleUpdateProfile} 
                onLogout={handleLogout}
              />
            </motion.div>
          )}

          {activeTab === 'map' && (
            <motion.div
              key="map"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  {activeEmergencyNotification && (
                    <button 
                      onClick={() => setActiveEmergencyNotification(null)}
                      className="p-2 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                  <h2 className="text-2xl font-bold text-white">
                    {activeEmergencyNotification ? "Rescuer View" : "Live Map"}
                  </h2>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-cyan-400 bg-cyan-400/10 px-3 py-1 rounded-full">
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
                  Real-time
                </div>
              </div>

              {activeEmergencyNotification ? (
                <div className="space-y-6">
                  <div className="p-4 bg-red-600/10 border border-red-500/20 rounded-2xl flex items-center gap-4">
                    <div className="p-3 bg-red-600 rounded-xl text-white">
                      <ShieldAlert className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-red-400 uppercase tracking-widest">Emergency Alert</p>
                      <p className="text-sm font-bold text-white">Helping {activeEmergencyNotification.victimName}</p>
                    </div>
                  </div>

                  <MapView 
                    userLocation={location} 
                    emergencyType={activeEmergencyNotification.emergencyType || 'Medical'} 
                    isSOSActive={true}
                    victimLocation={activeEmergencyNotification.victimLocation}
                    victimName={activeEmergencyNotification.victimName}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => {
                        setIsSimulatingCall(true);
                        setTimeout(() => setIsSimulatingCall(false), 3000);
                      }}
                      className="py-4 bg-cyan-600 text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-cyan-700 transition-all shadow-lg shadow-cyan-500/20"
                    >
                      <Phone className="w-5 h-5" />
                      Call Service
                    </button>
                    <button
                      onClick={() => setActiveEmergencyNotification(null)}
                      className="py-4 bg-white/5 text-slate-300 font-bold rounded-2xl hover:bg-white/10 transition-all"
                    >
                      Exit View
                    </button>
                  </div>

                  <NearbyServices 
                    currentLocation={activeEmergencyNotification.victimLocation || location} 
                    onCall={handleServiceCall}
                    onSend={handleServiceSend}
                  />
                </div>
              ) : (
                <>
                  <MapView userLocation={location} emergencyType={emergencyType} isSOSActive={isSOSActive} />
                  <NearbyServices 
                    currentLocation={location} 
                    onCall={handleServiceCall}
                    onSend={handleServiceSend}
                  />
                </>
              )}
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-white px-2">Emergency History</h2>
              <div className="space-y-4">
                {sosEvents.length === 0 ? (
                  <div className="p-12 text-center space-y-4 bg-brand-card rounded-3xl border border-dashed border-white/10">
                    <History className="w-12 h-12 text-slate-700 mx-auto" />
                    <p className="text-slate-500 font-medium">No emergency events recorded yet.</p>
                  </div>
                ) : (
                  sosEvents.map((event) => (
                    <div key={event.id} className="p-4 bg-brand-card rounded-2xl border border-white/5 shadow-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                            event.emergencyType === 'Police' ? "bg-red-500/20 text-red-500" :
                            event.emergencyType === 'Medical' ? "bg-cyan-400/20 text-cyan-400" : "bg-orange-400/20 text-orange-400"
                          )}>
                            {event.emergencyType}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">
                            {new Date(event.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Resolved</span>
                      </div>
                      <p className="text-sm text-slate-300 font-medium">
                        SOS triggered at {event.location.latitude.toFixed(4)}, {event.location.longitude.toFixed(4)}
                      </p>
                      <div className="flex gap-2">
                        {event.channelsUsed.call && <div className="p-1.5 bg-white/5 rounded-lg text-slate-500"><ShieldAlert className="w-4 h-4" /></div>}
                        {event.channelsUsed.nearbyUsers && <div className="p-1.5 bg-white/5 rounded-lg text-slate-500"><History className="w-4 h-4" /></div>}
                        {event.channelsUsed.contacts && <div className="p-1.5 bg-white/5 rounded-lg text-slate-500"><Settings className="w-4 h-4" /></div>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-brand-card/80 backdrop-blur-2xl border-t border-white/5 px-8 py-4 flex items-center justify-between z-40">
        <button
          onClick={() => setActiveTab('home')}
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            activeTab === 'home' ? "text-cyan-400 scale-110" : "text-slate-500"
          )}
        >
          <ShieldAlert className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">SOS</span>
        </button>
        <button
          onClick={() => setActiveTab('map')}
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            activeTab === 'map' ? "text-cyan-400 scale-110" : "text-slate-500"
          )}
        >
          <MapPin className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Map</span>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            activeTab === 'history' ? "text-cyan-400 scale-110" : "text-slate-500"
          )}
        >
          <History className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">History</span>
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            activeTab === 'settings' ? "text-cyan-400 scale-110" : "text-slate-500"
          )}
        >
          <Settings className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Settings</span>
        </button>
      </nav>

      {/* Modals & Overlays */}
      <NotificationCenter
        isOpen={showNotificationCenter}
        onClose={() => setShowNotificationCenter(false)}
        notifications={notifications}
        onNotificationClick={handleNotificationClick}
        onDismiss={handleDismissNotification}
        onClearAll={handleClearAllNotifications}
      />

      <SOSModal
        isOpen={showSOSModal}
        onClose={() => {
          setShowSOSModal(false);
          setIsSOSActive(false);
        }}
        emergencyType={emergencyType}
        channels={channels}
      />

      <VoiceRecorder
        isRecording={isRecording}
        onStop={() => setIsRecording(false)}
        onCancel={() => setIsRecording(false)}
      />

      {/* Simulated SMS Toast */}
      <AnimatePresence>
        {simulatedSmsMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-28 left-6 right-6 p-4 bg-cyan-600 text-white rounded-2xl shadow-2xl flex items-center gap-3 z-50"
          >
            <div className="p-2 bg-white/20 rounded-lg">
              <Phone className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold">{simulatedSmsMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Simulated Call Modal for Rescuer */}
      <AnimatePresence>
        {isSimulatingCall && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-xs bg-brand-card rounded-[40px] p-8 text-center space-y-8 border border-white/10"
            >
              <div className="relative mx-auto w-24 h-24">
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute inset-0 bg-cyan-500 rounded-full"
                />
                <div className="relative w-full h-full bg-cyan-600 rounded-full flex items-center justify-center text-white shadow-2xl">
                  <Phone className="w-10 h-10 animate-bounce" />
                </div>
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-white">
                  {simulatedCallTarget ? `Calling ${simulatedCallTarget}` : "Calling Services"}
                </h2>
                <p className="text-slate-400">Sharing victim's location...</p>
              </div>

              <div className="flex items-center justify-center gap-2 text-cyan-400 font-mono text-sm">
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
                00:02
              </div>

              <button
                onClick={() => setIsSimulatingCall(false)}
                className="w-full py-4 bg-red-600 text-white font-bold rounded-2xl hover:bg-red-700 transition-all"
              >
                End Call
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Instructions for first-time users (Toast-like) */}
      {!sosEvents.length && profile && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-28 left-6 right-6 p-4 bg-brand-card border border-white/10 text-white rounded-2xl shadow-2xl flex items-start gap-3 z-30"
        >
          <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-bold">Quick Tip</p>
            <p className="text-xs text-slate-400">Tap the SOS button for instant help, or long-press to record a voice note for emergency services.</p>
          </div>
          <button onClick={() => setSosEvents([{ id: 'tip', userId: 'tip', emergencyType: 'Police', timestamp: Date.now(), location: { latitude: 0, longitude: 0, timestamp: 0 }, channelsUsed: { call: true, nearbyUsers: true, contacts: true }, status: 'resolved' }])}>
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </div>
  );
}

