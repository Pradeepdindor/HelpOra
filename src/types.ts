export type EmergencyType = 'Police' | 'Medical' | 'Fire';

export interface EmergencyContact {
  name: string;
  phone: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  phone: string;
  email: string;
  emergencyContacts: EmergencyContact[];
  defaultEmergencyType: EmergencyType;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  pendingEmail?: string;
  pendingPhone?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface SOSEvent {
  id: string;
  userId: string;
  emergencyType: EmergencyType;
  timestamp: number;
  location: Location;
  channelsUsed: {
    call: boolean;
    nearbyUsers: boolean;
    contacts: boolean;
  };
  audioUrl?: string;
  status: 'active' | 'resolved';
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  type: 'emergency' | 'info';
  emergencyType?: EmergencyType;
  victimLocation?: Location;
  victimName?: string;
  isRead: boolean;
}

export interface EmergencyService {
  id: string;
  name: string;
  type: EmergencyType;
  distance: string;
  address: string;
  location: Location;
}
