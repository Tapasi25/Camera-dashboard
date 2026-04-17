// features/camera/pages/CameraPage.tsx

import { useState, useMemo, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { IconChevronLeft } from "@tabler/icons-react";

import DashboardLayout from "../../../components/layout/DashboardLayout";
import TripSidebar from "../components/TripSidebar";
import TripMap from "../components/TripMap";
import InfoPanel from "../components/InfoPanel";
import ImageViewer from "../components/ImageViewer";

import { MOCK_ROUTES, MAP_CENTER } from "../data/mockCameraData";
import type { Trip, MapFilters, SidebarFilter } from "../types/camera.types";

import { getTrips } from "@/api/trips";
import { getImages } from "@/api/images";
import { getTripLogs } from "@/api/tripLogs";

const CameraPage = () => {
  const { routeId } = useParams<{ routeId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialFilter = (searchParams.get("filter") ?? "all") as SidebarFilter;

  const route = MOCK_ROUTES.find((r) => r.id === routeId) ?? MOCK_ROUTES[0];

  // ─── State ─────────────────────────────────────────────
  const [trips, setTrips] = useState<any[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [mapFilters, setMapFilters] = useState<MapFilters>({
    running: true,
    stopped: true,
    gpsLogs: false,
    satellite: false,
  });

  // ─── Fetch Trips ────────────────────────────────────────
  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const data = await getTrips();
        console.log("Trips API:", data);
        setTrips(data);
      } catch (err) {
        console.error("Trip API error:", err);
      }
    };

    fetchTrips();
  }, []);

  // ─── Group Trips by Vehicle ─────────────────────────────
  const vehicles = useMemo(() => {
    const vehicleMap: Record<string, any> = {};

    trips.forEach((trip) => {
      const vehicleNumber = trip.vehicle?.vehicle_number;
      if (!vehicleNumber) return;

      if (!vehicleMap[vehicleNumber]) {
        vehicleMap[vehicleNumber] = {
          id: vehicleNumber,
          label: "",
          trips: [],
        };
      }

      vehicleMap[vehicleNumber].trips.push({
        id: String(trip.id),
        name: `Trip ${trip.seq_number}`,
        status: trip.ended_at ? "stopped" : "running",
        startTime: trip.started_at,
        endTime: trip.ended_at || "--",
        date: trip.started_at?.split("T")[0] || "",
        displayDate: trip.started_at,

        // ✅ DEVICE + IMEI
        device: {
          qr: trip.device?.qr || "NA",
          imei: trip.device?.imei || "NA",
        },

        route: [],
        images: [],
      });
    });

    return Object.values(vehicleMap);
  }, [trips]);

  // ─── Default Selected Trip ──────────────────────────────
  useEffect(() => {
    if (vehicles.length > 0) {
      const firstVehicle = vehicles[0];
      if (firstVehicle.trips.length > 0) {
        const trip = firstVehicle.trips[0];
        setSelectedTrip(trip);
        setSelectedVehicleId(firstVehicle.id);
        fetchRouteForTrip(trip);
        fetchImagesForTrip(trip);
      }
    }
  }, [vehicles]);

  // ─── Fetch Route (GPS logs) for a Trip ─────────────────
  const fetchRouteForTrip = async (trip: Trip) => {
    try {
      const raw = await getTripLogs(Number(trip.id));
      if (raw.length > 0) console.log("Trip log fields:", Object.keys(raw[0]), raw[0]);

      // Coord parser — handles all formats returned by this API:
      //   "21.256933N"  → decimal degrees + direction  → 21.256933°  (num < 100)
      //   "2115.6933N"  → NMEA DDMM.MMMM + direction  → 21.261°     (num ≥ 100)
      //   "2115.6933"   → NMEA without direction       → 21.261°     (num ≥ 100)
      //   "21.256933"   → plain decimal                → 21.256933°
      const parseNmea = (val: string | number): number => {
        if (val === null || val === undefined || val === "") return NaN;
        const str = String(val).trim();
        if (!str) return NaN;

        const lastChar = str.slice(-1).toUpperCase();

        if (["N", "S", "E", "W"].includes(lastChar)) {
          const num = parseFloat(str.slice(0, -1));
          if (isNaN(num) || num === 0) return 0;

          let decimal: number;
          if (Math.abs(num) >= 100) {
            // NMEA DDMM.MMMM format: "2115.6933N" → 21°15.6933' = 21.261°
            const deg = Math.floor(Math.abs(num) / 100);
            const min = Math.abs(num) % 100;
            decimal = deg + min / 60;
          } else {
            // Decimal degrees with direction: "21.256933N" → 21.256933°
            decimal = Math.abs(num);
          }
          return (lastChar === "S" || lastChar === "W") ? -decimal : decimal;
        }

        const num = parseFloat(str);
        if (isNaN(num)) return NaN;

        if (Math.abs(num) >= 100) {
          // NMEA without direction: "2115.6933" → 21.261°
          const deg = Math.floor(Math.abs(num) / 100);
          const min = Math.abs(num) % 100;
          const decimal = deg + min / 60;
          return num < 0 ? -decimal : decimal;
        }

        return num; // plain decimal
      };

      const validSat = (raw as any[]).filter(i => parseInt(i.sat ?? "0") > 0);
      console.log(`GPS logs: ${raw.length} total, ${validSat.length} with sat>0`);
      if (validSat.length > 0) {
        console.log("VALID GPS SAMPLE:", JSON.stringify({ lat: validSat[0].lat, lon: validSat[0].lon, sat: validSat[0].sat, speed: validSat[0].speed }));
      } else if (raw.length > 0) {
        console.log("ALL SAT=0 SAMPLE:", JSON.stringify({ lat: raw[0].lat, lon: raw[0].lon, sat: raw[0].sat }));
      }

      const route = (raw as any[])
        .filter((item: any) => parseInt(item.sat ?? "0") > 0) // skip no GPS-fix packets (sat=0)
        .map((item: any) => {
          const lat = parseNmea(item.lat ?? "");
          const lng = parseNmea(item.lon ?? "");
          const speed = parseFloat(item.speed ?? "0") || 0;
          return {
            lat,
            lng,
            status: speed > 0 ? "running" as const : "stopped" as const,
            timestamp: item.gmt_time ?? item.time_stamp_server ?? "",
            speed,
            isGps: false,
          };
        })
        .filter((p) => isFinite(p.lat) && isFinite(p.lng) && (p.lat !== 0 || p.lng !== 0));

      setSelectedTrip((prev) => prev ? { ...prev, route } : prev);
    } catch (err) {
      console.error("Route fetch error:", err);
    }
  };

  // ─── Fetch Images for a Trip ────────────────────────────
  const fetchImagesForTrip = async (trip: Trip) => {
    const deviceQr = trip.device?.qr;
    if (!deviceQr || deviceQr === "NA") return;

    const startDate = trip.date; // "2025-10-12"
    const endDate = trip.endTime !== "--"
      ? trip.endTime.split("T")[0]
      : trip.date;

    try {
      const raw = await getImages({ device_qr: deviceQr, start_date: startDate, end_date: endDate });
      if (raw.length > 0) {
        console.log("=== IMAGE RAW FIELDS ===", Object.keys(raw[0]));
        console.log("=== IMAGE SAMPLE ===", raw[0]);
      }

      // Parse lat/lng from filename: "XC200244_22_511604_88_399216_..._N0.jpg"
      const parseCoordsFromFilename = (url: string): { lat: number; lng: number } => {
        try {
          const filename = url.split("?")[0].split("/").pop()?.replace(/\.[^.]+$/, "") ?? "";
          const parts = filename.split("_");
          // parts: [deviceQR, latDeg, latDec, lonDeg, lonDec, ...]
          if (parts.length >= 5) {
            const lat = parseFloat(`${parts[1]}.${parts[2]}`);
            const lng = parseFloat(`${parts[3]}.${parts[4]}`);
            if (isFinite(lat) && isFinite(lng) && (lat !== 0 || lng !== 0)) return { lat, lng };
          }
        } catch {}
        return { lat: 0, lng: 0 };
      };

      const mapped = (raw as any[]).map((item: any) => {
        const url = item.image_name ?? item.url ?? item.image_url ?? "";
        const timestamp = item.timestamp ?? item.created_at ?? "";
        const d = timestamp ? new Date(timestamp) : new Date();
        const coords = parseCoordsFromFilename(url);

        const isAi =
          item.alert === "True" ||
          item.person === "true" ||
          item.is_ai === true || item.is_ai === 1 ||
          item.speed_status === 1;

        return {
          id: String(item.id ?? item.sln_no ?? ""),
          url,
          thumbnail: url,
          timestamp,
          displayTime: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
          displayDate: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          type: (isAi ? "ai" : "live") as "ai" | "live",
          aiLabel: item.ai_label ?? item.label ?? (item.person === "true" ? "Person detected" : undefined),
          lat: coords.lat,
          lng: coords.lng,
        };
      });

      setActiveImageIndex(0);
      setSelectedTrip((prev) => prev ? { ...prev, images: mapped } : prev);
    } catch (err) {
      console.error("Image fetch error:", err);
    }
  };

  const handleSelectTrip = (trip: Trip, vehicleId: string) => {
    setSelectedTrip(trip);
    setSelectedVehicleId(vehicleId);
    fetchRouteForTrip(trip);
    fetchImagesForTrip(trip);
  };

  // ─── Map Center ─────────────────────────────────────────
  const mapCenter = useMemo((): [number, number] => {
    if (selectedTrip && selectedTrip.route.length > 0) {
      const mid = selectedTrip.route[Math.floor(selectedTrip.route.length / 2)];
      return [mid.lat, mid.lng];
    }
    return MAP_CENTER;
  }, [selectedTrip]);

  // ─── Counts ─────────────────────────────────────────────
  const runningCount = trips.filter((t) => !t.ended_at).length;
  const stoppedCount = trips.filter((t) => !!t.ended_at).length;

  return (
    <DashboardLayout noPadding>
      {/* Back */}
      <div className="h-10 flex items-center px-4 border-b bg-white dark:bg-dark-nav dark:border-dark-border">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-1.5 text-sm font-medium text-[#161950] dark:text-gray-200"
        >
          <IconChevronLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <TripSidebar
          routeTitle={route.title}
          totalRunning={runningCount}
          totalStopped={stoppedCount}
          vehicles={vehicles}
          initialFilter={initialFilter}
          selectedTripId={selectedTrip?.id ?? null}
          onSelectTrip={handleSelectTrip}
        />

        {/* Main */}
        <div className="flex-1 flex flex-col bg-gray-50 dark:bg-dark-bg p-4 gap-3">
          {selectedTrip && (
            <div className="bg-white dark:bg-dark-card rounded-xl border dark:border-dark-border px-3 py-2 flex justify-between">
              <div>
                <h3 className="font-bold text-[#161950] dark:text-white">
                  {selectedVehicleId} – {selectedTrip.name}
                </h3>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {selectedTrip.startTime} – {selectedTrip.endTime}
                </p>
              </div>

              <div className="flex gap-2">
                <span className={`px-3 py-1 rounded text-xs font-semibold ${
                  selectedTrip.status === "running"
                    ? "bg-green-50 text-green-700"
                    : "bg-gray-100 text-gray-400"
                }`}>
                  Running
                </span>

                <span className={`px-3 py-1 rounded text-xs font-semibold ${
                  selectedTrip.status === "stopped"
                    ? "bg-red-50 text-red-600"
                    : "bg-gray-100 text-gray-400"
                }`}>
                  Stopped
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-3 flex-1">
            {selectedTrip ? (
              <>
                <TripMap
                  route={selectedTrip.route}
                  filters={mapFilters}
                  onFiltersChange={setMapFilters}
                  center={mapCenter}
                />

                <InfoPanel
                  trip={selectedTrip}
                  vehicleId={selectedVehicleId}
                  onImageClick={() => {}}
                />
              </>
            ) :(
              <div className="flex-1 flex items-center justify-center bg-white dark:bg-dark-card rounded-xl border border-gray-100 dark:border-dark-border text-gray-400 dark:text-gray-500 text-[13px]">
                Select a trip from the sidebar to view details
              </div>
            )}
          </div>

          {/* Image / Video player */}
          {selectedTrip && selectedTrip.images.length > 0 && (
            <ImageViewer
              images={selectedTrip.images}
              initialIndex={activeImageIndex}
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CameraPage;