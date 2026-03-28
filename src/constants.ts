import { EmergencyService } from './types';

export const MOCK_EMERGENCY_SERVICES: EmergencyService[] = [
  {
    id: 'p1',
    name: 'Central Police Station',
    type: 'Police',
    distance: '1.2 km',
    address: '123 Main St, Downtown',
    location: { latitude: 37.7749, longitude: -122.4194, timestamp: Date.now() }
  },
  {
    id: 'h1',
    name: 'City General Hospital',
    type: 'Medical',
    distance: '2.5 km',
    address: '456 Health Ave, Northside',
    location: { latitude: 37.7849, longitude: -122.4094, timestamp: Date.now() }
  },
  {
    id: 'f1',
    name: 'Fire Station No. 5',
    type: 'Fire',
    distance: '3.1 km',
    address: '789 Safety Rd, Westside',
    location: { latitude: 37.7649, longitude: -122.4294, timestamp: Date.now() }
  },
  {
    id: 'p2',
    name: 'District Police Post',
    type: 'Police',
    distance: '4.8 km',
    address: '321 Law Enforce Blvd',
    location: { latitude: 37.7549, longitude: -122.4394, timestamp: Date.now() }
  }
];

export const STORAGE_KEYS = {
  USER_PROFILE: 'helpora_user_profile',
  SOS_EVENTS: 'helpora_sos_events',
  PENDING_SOS: 'helpora_pending_sos'
};
