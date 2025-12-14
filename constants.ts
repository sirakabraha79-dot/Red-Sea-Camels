import { Cyclist, Ride, GroupEvent } from './types';

// Helper to generate mock segments
const generateSegments = (duration: number, intensity: number): any[] => {
  const segments = [];
  let currentEle = 100;
  for (let i = 0; i <= duration; i += 5) {
    currentEle += Math.random() * 40 - 15;
    segments.push({
      time: i,
      power: Math.floor(150 + Math.random() * intensity),
      heartRate: Math.floor(110 + Math.random() * (intensity / 3)),
      cadence: Math.floor(80 + Math.random() * 20),
      elevation: Math.max(0, Math.floor(currentEle))
    });
  }
  return segments;
};

const RIDE_1: Ride = {
  id: 'r1',
  name: 'Sunday Long Haul',
  date: '2023-10-24',
  distance: 85.4,
  duration: 180,
  elevationGain: 1200,
  avgPower: 195,
  avgSpeed: 28.5,
  sufferScore: 85,
  segments: generateSegments(180, 150)
};

const RIDE_2: Ride = {
  id: 'r2',
  name: 'Tempo Tuesday',
  date: '2023-10-26',
  distance: 45.2,
  duration: 90,
  elevationGain: 450,
  avgPower: 230,
  avgSpeed: 32.1,
  sufferScore: 92,
  segments: generateSegments(90, 200)
};

export const MOCK_CYCLISTS: Cyclist[] = [
  {
    id: 'c1',
    name: 'Alex "The Legs" Chen',
    avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Alex&glasses=sunglasses&backgroundColor=b6e3f4',
    ftp: 280,
    weight: 72,
    totalDistance: 3450,
    rides: [RIDE_1, RIDE_2],
    username: 'alex',
    password: 'password',
    role: 'ADMIN',
    email: 'alex.chen@example.com',
    phone: '+1 (555) 123-4567'
  },
  {
    id: 'c2',
    name: 'Sarah "Sprint" Jones',
    avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Sarah&glasses=sunglasses&backgroundColor=ffdfbf',
    ftp: 245,
    weight: 60,
    totalDistance: 4100,
    rides: [
      { ...RIDE_1, id: 'r3', avgPower: 180, sufferScore: 78, segments: generateSegments(180, 120) },
      { ...RIDE_2, id: 'r4', avgPower: 210, sufferScore: 88, segments: generateSegments(90, 180) }
    ],
    username: 'sarah',
    password: 'password',
    role: 'MEMBER',
    email: 'sarah.j@example.com'
  },
  {
    id: 'c3',
    name: 'Mike "Diesel" Ross',
    avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Mike&glasses=sunglasses&backgroundColor=c0aede',
    ftp: 310,
    weight: 85,
    totalDistance: 2800,
    rides: [
       { ...RIDE_1, id: 'r5', avgPower: 250, sufferScore: 82, segments: generateSegments(180, 220) }
    ],
    username: 'mike',
    password: 'password',
    role: 'MEMBER'
  }
];

export const MOCK_EVENTS: GroupEvent[] = [
  {
    id: 'e1',
    creatorId: 'c1',
    title: 'Weekend Warrior Climb',
    date: '2023-11-18',
    time: '08:00',
    type: 'OUTDOOR',
    description: 'Meeting at the cafe. Easy rollout, then hard on the climbs. No drop policy until the last hill.',
    routeUrl: 'https://www.strava.com/routes/314444444444', // Example ID
    mapImageUrl: 'https://images.unsplash.com/photo-1596783856338-3475c742c332?q=80&w=600&auto=format&fit=crop', // Dark Map
    distance: 85,
    elevation: 1200,
    attendees: ['c1', 'c2']
  },
  {
    id: 'e2',
    creatorId: 'c1',
    title: 'Zwift: Watopia Flat Route',
    date: '2023-11-20',
    time: '18:30',
    type: 'ZWIFT',
    description: 'Recovery spin on Watopia. Join the meetup via Companion app.',
    routeUrl: 'https://zwift.com/events/view/123456',
    mapImageUrl: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=600&auto=format&fit=crop', // Light Map
    distance: 35,
    elevation: 60,
    attendees: ['c1', 'c3']
  }
];

export const SYSTEM_INSTRUCTION = `
You are "Le Directeur", an elite cycling coach and data analyst for a cycling group called "Red Sea Camels".
Your goal is to help the group improve by analyzing their data, settling debates, and providing scientific training advice.
When analyzing data:
1. Look at Power (Watts) vs Heart Rate to determine efficiency.
2. Analyze cadence.
3. Be encouraging but direct, like a professional sports director.
4. Use cycling terminology (FTP, VO2 Max, TSS, drafting, cadence, bonking).
5. If asked about group comparison, be diplomatic but highlight the strengths of different riders.
`;