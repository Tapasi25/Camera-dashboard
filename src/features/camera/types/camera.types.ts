// features/camera/types/camera.types.ts

export type TripStatus = "running" | "stopped";
export type SidebarFilter = "all" | "running" | "stopped";

export interface MapPoint {
  lat: number;
  lng: number;
  status: TripStatus;
  timestamp: string;   // ISO string
  speed: number;       // km/h
  address?: string;
  isGps?: boolean; 
}

export interface TripImage {
  id: string;
  url: string;
  thumbnail: string;
  timestamp: string;   // ISO string
  displayTime: string; // "07:27 PM"
  displayDate: string; // "Oct 12, 2025"
  type: "live" | "ai";
  aiLabel?: string;    // e.g. "Unauthorized stop"
  lat: number;
  lng: number;
}

export interface Trip {
  id: string;
  name: string;           // "Trip 3"
  status: TripStatus;
  device: { qr: string; imei: string };
  imei?: string;          // kept for backwards compat
  startTime: string;      // "Oct 12, 07:27 am"
  endTime: string;        // "Oct 13, 12:29 pm"
  date: string;           // "2025-10-12" (for filtering)
  displayDate: string;    // "Oct 12, 2025"
  tripNo: number;
  route: MapPoint[];
  images: TripImage[];
  totalImages: number;
  liveImages: number;
  aiImages: number;
}

export interface Vehicle {
  id: string;             // "MP18H5322"
  label: string;          // "3 Trips · 1 device per Trip"
  trips: Trip[];
}

export interface RouteData {
  id: string;
  title: string;
  from: string;
  to: string;
  borderColor: "red" | "blue";
  stats: {
    running: number;
    stopped: number;
    theftAlert: number;
    tripsToday: number;
  };
  vehicles: Vehicle[];
}

export interface MapFilters {
  running: boolean;
  stopped: boolean;
  gpsLogs: boolean;
  satellite: boolean;
}
