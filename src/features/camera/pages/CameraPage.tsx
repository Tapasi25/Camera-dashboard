// features/camera/pages/CameraPage.tsx

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { IconChevronLeft } from "@tabler/icons-react";

import DashboardLayout from "../../../components/layout/DashboardLayout";
import TripSidebar from "../components/TripSidebar";
import TripMap from "../components/TripMap";
import InfoPanel from "../components/InfoPanel";
import ImageViewer from "../components/ImageViewer";
import { MAP_CENTER, MOCK_ROUTES } from "../data/mockCameraData";

import type {
  MapFilters,
  SidebarFilter,
  Trip,
  TripImage,
} from "../types/camera.types";

import { BASE_URL } from "@/api/api";
import { getCameraTracking } from "@/api/cameraTracking";
import { getTrips, type TripView } from "@/api/trips";

// ─── NEW: typed response for the /images endpoint ───────────────────────────
interface DeviceImageRecord {
  id: number;
  device_id: number;
  image_name: string;
  timestamp: string;
  created_at: string;
  speed_status: number | null;
  alert: unknown;
  person: unknown;
  size: number;
  processed: boolean;
  processed_at: string | null;
  bounding_boxes: unknown;
}

/**
 * NEW: Fetch images from /images filtered by device QR + date range.
 * This is the correct API for getting images belonging to a specific
 * device during a specific trip window.
 */
const getDeviceImages = async (
  deviceQr: string,
  startDate: string,
  endDate: string,
  options?: { pageSize?: number; maxPages?: number }
): Promise<DeviceImageRecord[]> => {
  const pageSize = options?.pageSize ?? 500;
  const maxPages = options?.maxPages ?? 20;
  const all: DeviceImageRecord[] = [];

  for (let page = 0; page < maxPages; page += 1) {
    const params = new URLSearchParams({
      device_qr: deviceQr,
      start_date: startDate,
      end_date: endDate,
      offset: String(page * pageSize),
      limit: String(pageSize),
    });

    const res = await fetch(`${BASE_URL}/images?${params}`, {
      headers: { accept: "application/json" },
    });

    if (!res.ok) {
      throw new Error(`/images API error: ${res.status}`);
    }

    const rows: DeviceImageRecord[] = await res.json();
    all.push(...rows);

    if (rows.length < pageSize) break;
  }

  return all;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const getString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) {
      return String(value);
    }
  }
  return "";
};

const getNumber = (...values: unknown[]): number => {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim()) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return 0;
};

const isTruthyValue = (value: unknown): boolean => {
  if (value === true || value === 1) return true;
  if (typeof value === "string") {
    return ["1", "true", "yes", "y"].includes(value.trim().toLowerCase());
  }
  return false;
};

const formatDateTime = (value: string): string => {
  if (!value) return "--";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatImageDateTime = (value: string) => {
  const date = value ? new Date(value) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  return {
    displayTime: safeDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    displayDate: safeDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
  };
};

const resolveImageUrl = (value: string): string => {
  if (!value) return "";
  const clean = value.trim().replace(/\\/g, "/");
  if (/^(https?:)?\/\//i.test(clean)) return clean;
  if (/^(data|blob):/i.test(clean)) return clean;
  if (clean.startsWith("/")) return `${BASE_URL}${clean}`;
  return `${BASE_URL}/${clean.replace(/^\.?\//, "")}`;
};

const parseCoordsFromFilename = (url: string): { lat: number; lng: number } => {
  try {
    const filename =
      url
        .split("?")[0]
        .split("/")
        .pop()
        ?.replace(/\.[^.]+$/, "") ?? "";

    const parts = filename.split("_");

    // Filename format: XC200242_LAT_INT_LNG_INT_TIMESTAMP_N0
    // e.g. XC200242_12_9876_77_5432_1776422949_N0
    // Coords are zero when GPS is unavailable: XC200242_0_000000_0_000000_...
    if (parts.length >= 5) {
      const lat = Number(`${parts[1]}.${parts[2]}`);
      const lng = Number(`${parts[3]}.${parts[4]}`);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        (lat !== 0 || lng !== 0) // don't treat 0,0 as valid GPS
      ) {
        return { lat, lng };
      }
    }
  } catch {
    // ignore parse errors
  }
  return { lat: 0, lng: 0 };
};

/**
 * Maps a raw record (trip-log shape OR /images shape) to TripImage.
 * Works for both sources because getString/getNumber try multiple field names.
 */
const mapRecordToTripImage = (
  item: Record<string, unknown>,
  index: number
): TripImage | null => {
  const rawUrl = getString(
    item.imageUrl,
    item.image_url,
    item.image_name,
    item.image,
    item.url,
    item.file_url,
    item.file_path,
    item.path
  );

  const url = resolveImageUrl(rawUrl);
  if (!url) return null;

  const timestamp = getString(
    item.timestamp,
    item.created_at,
    item.createdAt,
    item.capture_time,
    item.captured_at,
    item.date_time,
    item.datetime
  );

  const filenameCoords = parseCoordsFromFilename(url);

  const lat = getNumber(
    item.latitude,
    item.lat,
    item.att_lat,
    item.det_lat,
    item.gps_lat,
    filenameCoords.lat
  );

  const lng = getNumber(
    item.longitude,
    item.lng,
    item.lang,
    item.att_lang,
    item.det_lang,
    item.gps_lng,
    item.gps_lang,
    filenameCoords.lng
  );

  const isAi =
    isTruthyValue(item.is_ai) ||
    isTruthyValue(item.ai) ||
    isTruthyValue(item.alert) ||
    isTruthyValue(item.person) ||
    getNumber(item.speedStatus, item.speed_status) === 1;

  const { displayDate, displayTime } = formatImageDateTime(timestamp);

  return {
    id: getString(item.id, item.sln, item.sln_no, index),
    url,
    thumbnail: url,
    timestamp,
    displayTime,
    displayDate,
    type: isAi ? "ai" : "live",
    aiLabel: isAi
      ? getString(item.ai_label, item.label, item.alert_type) || "AI Detection"
      : undefined,
    lat,
    lng,
  };
};

const makeEmptyTrip = (trip: {
  id: string;
  name: string;
  status: "running" | "stopped";
  startTime: string;
  endTime: string;
  device: { qr: string; imei: string };
}): Trip => ({
  ...trip,
  date: trip.startTime?.split("T")[0] || "",
  displayDate: trip.startTime,
  tripNo: Number(trip.id) || 0,
  route: [],
  images: [],
  totalImages: 0,
  liveImages: 0,
  aiImages: 0,
});

const withImageCounts = (trip: Trip, images: TripImage[]): Trip => ({
  ...trip,
  images,
  totalImages: images.length,
  liveImages: images.filter((img) => img.type === "live").length,
  aiImages: images.filter((img) => img.type === "ai").length,
});

// ─── Component ───────────────────────────────────────────────────────────────

const CameraPage = () => {
  const { routeId } = useParams<{ routeId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const tripIdFromUrl = Number(searchParams.get("tripId"));
  const cameraId = searchParams.get("cameraId") || "";
  const initialFilter = (searchParams.get("filter") ?? "all") as SidebarFilter;

  const route =
    MOCK_ROUTES.find((item) => item.id === routeId) ?? MOCK_ROUTES[0];

  const [trips, setTrips] = useState<TripView[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [mapFilters, setMapFilters] = useState<MapFilters>({
    running: true,
    stopped: true,
    gpsLogs: false,
    satellite: false,
  });

  // ─── FIX: fetch images filtered by device QR + trip time window ───────────
  /**
   * Fetches images from /images API using:
   *   - deviceQr  → correct camera/device
   *   - startDate → trip start time
   *   - endDate   → trip end time (or "now" for running trips)
   *
   * This guarantees we only show images captured by that exact device
   * during that exact trip window — not images from other trips or devices.
   */
  const fetchTripImages = useCallback(
    async (deviceQr: string, startDate: string, endDate?: string) => {
      if (!deviceQr || !startDate) {
        console.warn("fetchTripImages: missing deviceQr or startDate");
        return;
      }

      // For running trips use current time as the upper bound
      const resolvedEndDate =
        endDate && endDate !== "--"
          ? endDate
          : new Date().toISOString();

      try {
        console.log("Fetching images for device:", deviceQr, {
          start: startDate,
          end: resolvedEndDate,
        });

        const records = await getDeviceImages(
          deviceQr,
          startDate,
          resolvedEndDate,
          { pageSize: 500, maxPages: 20 }
        );

        console.log(`Fetched ${records.length} raw image records`);

        const images = records
          .map((item, index) =>
            mapRecordToTripImage(item as unknown as Record<string, unknown>, index)
          )
          .filter((item): item is TripImage => Boolean(item));

        console.log(`Mapped ${images.length} valid images`);

        setActiveImageIndex(0);

        setSelectedTrip((prev) => {
          if (!prev) return prev;
          if (!images.length) {
            console.log("No images found for this device/trip window");
            return prev;
          }
          return withImageCounts(prev, images);
        });
      } catch (error) {
        console.error("Device image fetch error:", error);
      }
    },
    []
  );

  // ─── Fetch all trips on mount ─────────────────────────────────────────────
  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const data = await getTrips();
        setTrips(data);
      } catch (error) {
        console.error("Trip API error:", error);
      }
    };
    fetchTrips();
  }, []);

  // ─── Build vehicle list from trips ───────────────────────────────────────
  const vehicles = useMemo(() => {
    const vehicleMap: Record<
      string,
      { id: string; label: string; trips: Trip[] }
    > = {};

    trips.forEach((trip) => {
      const vehicleNumber = trip.vehicle?.vehicle_number;
      if (!vehicleNumber) return;

      if (!vehicleMap[vehicleNumber]) {
        vehicleMap[vehicleNumber] = { id: vehicleNumber, label: "", trips: [] };
      }

      vehicleMap[vehicleNumber].trips.push(
        makeEmptyTrip({
          id: String(trip.id),
          name: `Trip ${trip.id}`,
          status: trip.ended_at ? "stopped" : "running",
          startTime: trip.started_at,
          endTime: trip.ended_at || "--",
          device: {
            qr: trip.device?.qr || "NA",
            imei: trip.device?.imei || "NA",
          },
        })
      );
    });

    return Object.values(vehicleMap);
  }, [trips]);

  // ─── FIX: load tracking data then fetch correctly filtered images ─────────
  useEffect(() => {
    if (!cameraId || !tripIdFromUrl || Number.isNaN(tripIdFromUrl)) return;

    const fetchTrackingData = async () => {
      try {
        const response = await getCameraTracking(cameraId, {
          tripId: tripIdFromUrl,
          imageLimit: 50,
        });

        if (!response.trip) {
          setSelectedTrip(null);
          return;
        }

        const tripFromList = trips.find(
          (trip) => String(trip.id) === String(response.trip?.tripId)
        );

        // Build the trip shell (no images yet)
        const tripData = makeEmptyTrip({
          id: String(response.trip.tripId),
          name: `Trip ${response.trip.tripId}`,
          status: response.trip.endedAt ? "stopped" : "running",
          startTime: response.trip.startedAt,
          endTime: response.trip.endedAt || "--",
          device: {
            qr: response.cameraId,
            imei: tripFromList?.device?.imei || "NA",
          },
        });

        // Map route points
        if (Array.isArray(response.route)) {
          tripData.route = response.route
            .map((point) => ({
              lat: getNumber(point.latitude),
              lng: getNumber(point.longitude),
              status: (
                point.speed > 0 ? "running" : "stopped"
              ) as "running" | "stopped",
              timestamp: point.timestamp,
              speed: getNumber(point.speed),
              isGps: false,
            }))
            .filter(
              (point) =>
                Number.isFinite(point.lat) && Number.isFinite(point.lng)
            );
        }

        // ── FIX: use recentImages only as a placeholder until the
        //    correctly-filtered images arrive from /images ──────────────────
        const placeholderImages = (response.recentImages || [])
          .map((item, index) =>
            mapRecordToTripImage(
              item as unknown as Record<string, unknown>,
              index
            )
          )
          .filter((item): item is TripImage => Boolean(item));

        // Commit trip + placeholder images immediately for fast render
        setSelectedTrip(withImageCounts(tripData, placeholderImages));
        setSelectedVehicleId(response.vehicleNumber);
        setActiveImageIndex(0);

        // ── FIX: now fetch the exact images for this device + time window ──
        // Uses cameraId (device QR) + trip start/end so only images from
        // THIS device during THIS trip appear — not images from other trips.
        await fetchTripImages(
          response.cameraId,          // ← correct device filter
          response.trip.startedAt,    // ← trip start
          response.trip.endedAt ?? undefined  // ← trip end (undefined = running)
        );
      } catch (error) {
        console.error("Tracking fetch error:", error);
      }
    };

    fetchTrackingData();
  }, [cameraId, tripIdFromUrl, trips, fetchTripImages]);

  // ─── Handlers ────────────────────────────────────────────────────────────
  const handleSelectTrip = (trip: Trip, vehicleId: string) => {
    navigate(
      `/track?cameraId=${trip.device.qr}&vehicleNumber=${vehicleId}&tripId=${trip.id}`
    );
  };

  const handleInfoImageClick = (image: TripImage) => {
    if (!selectedTrip) return;
    const index = selectedTrip.images.findIndex((item) => item.id === image.id);
    if (index >= 0) setActiveImageIndex(index);
  };

  const mapCenter = useMemo((): [number, number] => {
    if (selectedTrip && selectedTrip.route.length > 0) {
      const mid =
        selectedTrip.route[Math.floor(selectedTrip.route.length / 2)];
      return [mid.lat, mid.lng];
    }
    return MAP_CENTER;
  }, [selectedTrip]);

  const runningCount = trips.filter((trip) => !trip.ended_at).length;
  const stoppedCount = trips.filter((trip) => Boolean(trip.ended_at)).length;

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <DashboardLayout noPadding>
      <div className="min-h-10 flex items-center px-3 sm:px-4 py-2 border-b bg-white dark:bg-dark-nav dark:border-dark-border">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-1.5 text-sm font-medium text-[#161950] dark:text-gray-200"
        >
          <IconChevronLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      <div className="flex flex-1 min-h-0 flex-col lg:flex-row overflow-auto lg:overflow-hidden">
        <TripSidebar
          routeTitle={route.title}
          totalRunning={runningCount}
          totalStopped={stoppedCount}
          vehicles={vehicles}
          initialFilter={initialFilter}
          selectedTripId={selectedTrip?.id ?? null}
          onSelectTrip={handleSelectTrip}
        />

        <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-gray-50 dark:bg-dark-bg p-3 sm:p-4 gap-3 overflow-visible lg:overflow-hidden">
          {selectedTrip && (
            <div className="bg-white dark:bg-dark-card rounded-xl border dark:border-dark-border px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 flex-shrink-0">
              <div className="min-w-0">
                <h3 className="font-bold text-[#161950] dark:text-white">
                  {selectedVehicleId} - {selectedTrip.name}
                </h3>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {formatDateTime(selectedTrip.startTime)} -{" "}
                  {selectedTrip.endTime !== "--"
                    ? formatDateTime(selectedTrip.endTime)
                    : "--"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span
                  className={`px-3 py-1 rounded text-xs font-semibold ${
                    selectedTrip.status === "running"
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  Running
                </span>
                <span
                  className={`px-3 py-1 rounded text-xs font-semibold ${
                    selectedTrip.status === "stopped"
                      ? "bg-red-50 text-red-600"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  Stopped
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-col xl:flex-row gap-3 flex-1 min-h-0">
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
                  onImageClick={handleInfoImageClick}
                />
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center bg-white dark:bg-dark-card rounded-xl border border-gray-100 dark:border-dark-border text-gray-400 dark:text-gray-500 text-[13px]">
                Select a trip from the sidebar to view details
              </div>
            )}
          </div>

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
