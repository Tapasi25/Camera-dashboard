// features/camera/data/mockCameraData.ts
import { RouteData, MapPoint, TripImage, Trip, Vehicle } from "../types/camera.types";

// ─── Real Unsplash truck/highway images ──────────────────────────────────────
const IMG_URLS = [
  "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1519003722824-194d4455a60c?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1530779253576-6cd733f4d5ec?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1488330893787-54a45dce7df8?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1545389336-cf090694435e?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?q=80&w=900&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1580273916550-e323be2ae537?q=80&w=900&auto=format&fit=crop",
];

const thumb = (url: string) => url.replace("w=900", "w=240");

// ─── Haldia → Durgapur route (West Bengal, India) ────────────────────────────
const HALDIA_DURGAPUR: Omit<MapPoint, "timestamp">[] = [
  { lat: 22.0583, lng: 88.1013, status: "stopped", speed: 0 },
  { lat: 22.1050, lng: 88.0620, status: "running", speed: 54 },
  { lat: 22.1620, lng: 88.0180, status: "running", speed: 63 },
  { lat: 22.2240, lng: 87.9700, status: "running", speed: 68 },

  { lat: 22.0583, lng: 88.1013, status: "stopped", speed: 0, isGps: true },  // 🟣
  { lat: 22.1050, lng: 88.0620, status: "running", speed: 54 },
  { lat: 22.1620, lng: 88.0180, status: "running", speed: 63, isGps: true }, // 🟣
  { lat: 22.2240, lng: 87.9700, status: "running", speed: 68 },

  { lat: 22.2900, lng: 87.9150, status: "stopped", speed: 0 },
  { lat: 22.3600, lng: 87.8600, status: "running", speed: 71 },
  { lat: 22.4350, lng: 87.8000, status: "running", speed: 66 },
  { lat: 22.5100, lng: 87.7350, status: "running", speed: 70 },
  { lat: 22.5980, lng: 87.6700, status: "running", speed: 74 },
  { lat: 22.6900, lng: 87.6150, status: "stopped", speed: 0 },
  { lat: 22.7900, lng: 87.5600, status: "running", speed: 62 },
  { lat: 22.8900, lng: 87.5100, status: "running", speed: 67 },
  { lat: 23.0000, lng: 87.4600, status: "running", speed: 72 },
  { lat: 23.1100, lng: 87.4200, status: "running", speed: 69 },
  { lat: 23.2300, lng: 87.3900, status: "stopped", speed: 0 },
  { lat: 23.3500, lng: 87.3600, status: "running", speed: 64 },
  { lat: 23.4400, lng: 87.3350, status: "running", speed: 58 },
  { lat: 23.5204, lng: 87.3119, status: "stopped", speed: 0 },
];

function withTimestamps(
  base: Omit<MapPoint, "timestamp">[],
  startISO: string,
  intervalMinutes = 30
): MapPoint[] {
  const start = new Date(startISO).getTime();
 return base.map((p, i) => ({
  ...p,
  isGps: i % 3 === 0, // 🔥 every 3rd point = GPS
  timestamp: new Date(start + i * intervalMinutes * 60_000).toISOString(),
}));
}

function buildImages(
  route: MapPoint[],
  total: number,
  aiCount: number,
  baseDate: string
): TripImage[] {
  const AI_LABELS = ["Unauthorized stop", "Speed violation", "Detour detected", "Door open alert"];
  return Array.from({ length: total }, (_, i) => {
    const rp = route[Math.min(Math.floor((i / total) * route.length), route.length - 1)];
    const ts = new Date(rp.timestamp);
    const isAi = i < aiCount;
    const url = IMG_URLS[i % IMG_URLS.length];
    return {
      id: `${baseDate}-img-${i}`,
      url,
      thumbnail: thumb(url),
      timestamp: rp.timestamp,
      displayTime: ts.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }),
      displayDate: ts.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      type: isAi ? "ai" : "live",
      aiLabel: isAi ? AI_LABELS[i % AI_LABELS.length] : undefined,
      lat: rp.lat,
      lng: rp.lng,
    } satisfies TripImage;
  });
}

// ─── Vehicle MP18H5322 ────────────────────────────────────────────────────────
const mp18h5322_trip3Route = withTimestamps(HALDIA_DURGAPUR, "2025-10-12T07:27:00");
const mp18h5322_trip2Route = withTimestamps(HALDIA_DURGAPUR, "2025-10-11T18:10:00");
const mp18h5322_trip1Route = withTimestamps(HALDIA_DURGAPUR, "2025-10-10T07:27:00");

const MP18H5322: Vehicle = {
  id: "MP18H5322",
  label: "3 Trips · 1 device per Trip",
  trips: [
    {
      id: "mp18h5322-t3",
      name: "Trip 3",
      status: "stopped",
      device: "XC200241",
      imei: "866082***8453",
      startTime: "Oct 12, 07:27 am",
      endTime: "Oct 13, 12:29 pm",
      date: "2025-10-12",
      displayDate: "Oct 12, 2025",
      tripNo: 30,
      route: mp18h5322_trip3Route,
      images: buildImages(mp18h5322_trip3Route, 362, 18, "2025-10-12"),
      totalImages: 362,
      liveImages: 311,
      aiImages: 18,
    },
    {
      id: "mp18h5322-t2",
      name: "Trip 2",
      status: "stopped",
      device: "XC200242",
      imei: "866082***9234",
      startTime: "Oct 11, 06:10 pm",
      endTime: "Oct 11, 11:29 pm",
      date: "2025-10-11",
      displayDate: "Oct 11, 2025",
      tripNo: 29,
      route: mp18h5322_trip2Route,
      images: buildImages(mp18h5322_trip2Route, 210, 8, "2025-10-11"),
      totalImages: 210,
      liveImages: 195,
      aiImages: 8,
    },
    {
      id: "mp18h5322-t1",
      name: "Trip 1",
      status: "stopped",
      device: "XC200242",
      imei: "866082***9234",
      startTime: "Oct 10, 07:27 am",
      endTime: "Oct 10, 10:29 am",
      date: "2025-10-10",
      displayDate: "Oct 10, 2025",
      tripNo: 28,
      route: mp18h5322_trip1Route,
      images: buildImages(mp18h5322_trip1Route, 145, 5, "2025-10-10"),
      totalImages: 145,
      liveImages: 135,
      aiImages: 5,
    },
  ],
};

// ─── Vehicle MP18ZD5550 ───────────────────────────────────────────────────────
const mp18zd5550_trip2Route = withTimestamps(HALDIA_DURGAPUR, "2025-10-11T18:10:00");
const mp18zd5550_trip1Route = withTimestamps(HALDIA_DURGAPUR, "2025-10-10T07:27:00");

const MP18ZD5550: Vehicle = {
  id: "MP18ZD5550",
  label: "2 Trips · 2 devices per Trip",
  trips: [
    {
      id: "mp18zd5550-t2",
      name: "Trip 2",
      status: "stopped",
      device: "XC200243",
      imei: "866083***1122",
      startTime: "Oct 11, 06:10 pm",
      endTime: "Oct 11, 11:29 pm",
      date: "2025-10-11",
      displayDate: "Oct 11, 2025",
      tripNo: 18,
      route: mp18zd5550_trip2Route,
      images: buildImages(mp18zd5550_trip2Route, 188, 7, "2025-10-11-v2"),
      totalImages: 188,
      liveImages: 174,
      aiImages: 7,
    },
    {
      id: "mp18zd5550-t1",
      name: "Trip 1",
      status: "running",
      device: "XC200244",
      imei: "866083***1133",
      startTime: "Oct 10, 07:27 am",
      endTime: "Oct 10, 10:29 am",
      date: "2025-10-10",
      displayDate: "Oct 10, 2025",
      tripNo: 17,
      route: mp18zd5550_trip1Route,
      images: buildImages(mp18zd5550_trip1Route, 120, 3, "2025-10-10-v2"),
      totalImages: 120,
      liveImages: 114,
      aiImages: 3,
    },
  ],
};

// ─── Vehicle MP18ZD5555 ───────────────────────────────────────────────────────
const mp18zd5555_trip2Route = withTimestamps(HALDIA_DURGAPUR, "2025-10-13T09:00:00");
const mp18zd5555_trip1Route = withTimestamps(HALDIA_DURGAPUR, "2025-10-10T07:27:00");

const MP18ZD5555: Vehicle = {
  id: "MP18ZD5555",
  label: "2 Trips · 2 devices per Trip",
  trips: [
    {
      id: "mp18zd5555-t2",
      name: "Trip 2",
      status: "running",
      device: "XC200243",
      imei: "866083***2244",
      startTime: "Oct 13, 09:00 am",
      endTime: "–",
      date: "2025-10-13",
      displayDate: "Oct 13, 2025",
      tripNo: 12,
      route: mp18zd5555_trip2Route,
      images: buildImages(mp18zd5555_trip2Route, 95, 2, "2025-10-13"),
      totalImages: 95,
      liveImages: 91,
      aiImages: 2,
    },
    {
      id: "mp18zd5555-t1",
      name: "Trip 1",
      status: "stopped",
      device: "XC200243",
      imei: "866083***2244",
      startTime: "Oct 10, 07:27 am",
      endTime: "Oct 10, 10:29 am",
      date: "2025-10-10",
      displayDate: "Oct 10, 2025",
      tripNo: 11,
      route: mp18zd5555_trip1Route,
      images: buildImages(mp18zd5555_trip1Route, 112, 4, "2025-10-10-v3"),
      totalImages: 112,
      liveImages: 106,
      aiImages: 4,
    },
  ],
};

// ─── All Routes ───────────────────────────────────────────────────────────────
export const MOCK_ROUTES: RouteData[] = [
  {
    id: "1",
    title: "Durgapur - Haldia - PCBL",
    from: "Haldia",
    to: "PCBL Durgapur",
    borderColor: "red",
    stats: { running: 10, stopped: 5, theftAlert: 1, tripsToday: 20 },
    vehicles: [MP18H5322, MP18ZD5550, MP18ZD5555],
  },
  {
    id: "2",
    title: "Panipat IOCL",
    from: "Haldia",
    to: "Panipat IOCL",
    borderColor: "blue",
    stats: { running: 10, stopped: 5, theftAlert: 1, tripsToday: 20 },
    vehicles: [MP18H5322, MP18ZD5550],
  },
  {
    id: "3",
    title: "Bhatindra HMEL",
    from: "Haldia",
    to: "Bhatindra HMEL",
    borderColor: "red",
    stats: { running: 10, stopped: 5, theftAlert: 3, tripsToday: 20 },
    vehicles: [MP18ZD5555, MP18ZD5550],
  },
];

export const MAP_CENTER: [number, number] = [22.8, 87.7]; // midpoint Haldia–Durgapur
