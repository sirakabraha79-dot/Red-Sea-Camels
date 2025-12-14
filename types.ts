
export interface RideSegment {
  time: number; // minutes from start
  power: number; // watts
  heartRate: number; // bpm
  cadence: number; // rpm
  elevation: number; // meters
}

export interface Ride {
  id: string;
  name: string;
  date: string;
  distance: number; // km
  duration: number; // minutes
  elevationGain: number; // meters
  avgPower: number; // watts
  avgSpeed: number; // km/h
  sufferScore: number; // Custom metric
  segments: RideSegment[];
  source?: 'STRAVA' | 'ZWIFT' | 'GARMIN' | 'MANUAL';
  externalId?: string;
}

export type UserRole = 'ADMIN' | 'MEMBER';

export interface Cyclist {
  id: string;
  name: string;
  username?: string; // For auth
  password?: string; // For auth simulation
  role: UserRole;
  avatar: string;
  ftp: number; // Functional Threshold Power
  weight: number; // kg
  totalDistance: number; // km (season)
  rides: Ride[];
  email?: string;
  phone?: string;
  connectedAccounts?: {
    strava?: boolean;
    zwift?: boolean;
    garmin?: boolean;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isLoading?: boolean;
}

export type EventType = 'OUTDOOR' | 'ZWIFT' | 'VIRTUAL';

export interface GroupEvent {
  id: string;
  creatorId: string; // ID of the cyclist who created the event
  title: string;
  date: string; // ISO Date string YYYY-MM-DD
  time: string; // HH:MM
  type: EventType;
  description: string;
  routeUrl?: string; // Strava route, Zwift link, etc.
  mapImageUrl?: string; // URL for a static image of the map
  distance?: number; // km
  elevation?: number; // meters
  attendees: string[]; // List of cyclist IDs
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  MEMBERS = 'MEMBERS',
  COACH = 'COACH',
  RIDE_DETAILS = 'RIDE_DETAILS',
  EVENTS = 'EVENTS',
  PROFILE = 'PROFILE',
  COMMUNITY = 'COMMUNITY'
}
