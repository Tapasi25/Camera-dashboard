// src/features/camera/pages/CameraPage.tsx

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useSearchParams } from "react-router-dom";

import TripMap from "../components/TripMap";
import InfoPanel from "../components/InfoPanel";
import ImageViewer from "../components/ImageViewer";

import type {
  MapFilters,
  Trip,
  TripImage,
} from "../types/camera.types";

import { BASE_URL } from "@/api/api";
import { getCameraTracking } from "@/api/cameraTracking";

// ─────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────

const IMAGE_PAGE_SIZE = 50;

// ─────────────────────────────────────────────────────────────
// /images API
// ─────────────────────────────────────────────────────────────

interface RawDeviceImage {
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
}

const fetchDeviceImages = async (
  deviceQr: string,
  startDate: string,
  endDate: string,
  offset: number,
  limit: number
): Promise<RawDeviceImage[]> => {
  const params = new URLSearchParams({
    device_qr: deviceQr,
    start_date: startDate,
    end_date: endDate,
    offset: String(offset),
    limit: String(limit),
  });

  const res = await fetch(
    `${BASE_URL}/images?${params}`,
    { headers: { accept: "application/json" } }
  );

  if (!res.ok) throw new Error(`/images error: ${res.status}`);
  return res.json();
};

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

const getString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return "";
};

const getNumber = (...values: unknown[]): number => {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim()) {
      const cleaned = value.replace(/[NSEW]/gi, "").trim();
      const parsed = Number(cleaned);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return 0;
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
  if (clean.startsWith("/")) return `${BASE_URL}${clean}`;
  return `${BASE_URL}/${clean.replace(/^\.?\//, "")}`;
};

const mapRawToTripImage = (
  item: RawDeviceImage,
  index: number
): TripImage | null => {
  const url = resolveImageUrl(getString(item.image_name));
  if (!url) return null;

  const timestamp = getString(item.timestamp, item.created_at);
  const { displayDate, displayTime } = formatImageDateTime(timestamp);

  const isAi =
    Boolean(item.alert) ||
    Boolean(item.person) ||
    item.speed_status === 1;

  return {
    id: String(item.id ?? index),
    url,
    thumbnail: url,
    timestamp,
    displayDate,
    displayTime,
    type: isAi ? "ai" : "live",
    aiLabel: isAi ? "AI Detection" : undefined,
    lat: 0,
    lng: 0,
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

const withImageCounts = (
  trip: Trip,
  images: TripImage[]
): Trip => ({
  ...trip,
  images,
  totalImages: images.length,
  liveImages: images.filter((img) => img.type === "live").length,
  aiImages: images.filter((img) => img.type === "ai").length,
});

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

const CameraPage = () => {
  const [searchParams] = useSearchParams();

  const cameraId      = searchParams.get("cameraId")      || "";
  const vehicleNumber = searchParams.get("vehicleNumber") || "";
  const tripId        = searchParams.get("tripId")        || "";

  const [selectedTrip, setSelectedTrip]   = useState<Trip | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState("");
  const [mapFilters, setMapFilters]       = useState<MapFilters>({
    running: true,
    stopped: true,
    gpsLogs: false,
    satellite: false,
  });

  // Image pagination
  const [imagePage, setImagePage]             = useState(0);
  const [totalImageCount, setTotalImageCount] = useState(0);
  const [imageLoading, setImageLoading]       = useState(false);
  const [imageError, setImageError]           = useState("");

  // Trip window stored for pagination reuse
  const tripWindowRef = useRef<{
    deviceQr: string;
    startDate: string;
    endDate: string;
  } | null>(null);

  // ── Load one page of images ────────────────────────────────
  const loadImagePage = useCallback(async (page: number) => {
    const win = tripWindowRef.current;
    if (!win) return;

    setImageLoading(true);
    setImageError("");

    try {
      const offset = page * IMAGE_PAGE_SIZE;

      const raw = await fetchDeviceImages(
        win.deviceQr,
        win.startDate,
        win.endDate,
        offset,
        IMAGE_PAGE_SIZE
      );

      console.log(`Page ${page}: ${raw.length} images`, raw[0]);

      const images = raw
        .map((item, idx) => mapRawToTripImage(item, offset + idx))
        .filter((item): item is TripImage => Boolean(item));

      setImagePage(page);
      setActiveImageIndex(0);

      // Update running total estimate
      if (raw.length === IMAGE_PAGE_SIZE) {
        setTotalImageCount((offset + raw.length) + 1);
      } else {
        setTotalImageCount(offset + raw.length);
      }

      setSelectedTrip((prev) => {
        if (!prev) return prev;
        return withImageCounts(prev, images);
      });
    } catch (err) {
      console.error("Image page error:", err);
      setImageError("Failed to load images for this page");
    } finally {
      setImageLoading(false);
    }
  }, []);

  // ── Fetch tracking + first image page ─────────────────────
  useEffect(() => {
    const fetchTracking = async () => {
      try {
        setLoading(true);
        setError("");

        if (!cameraId) {
          setError("Camera ID missing");
          setLoading(false);
          return;
        }

        const response = await getCameraTracking(cameraId, {
          tripId:        tripId ? Number(tripId) : undefined,
          vehicleNumber: !tripId ? vehicleNumber : undefined,
          imageLimit:    1,
          imageOffset:   0,
          routeLimit:    500,
          routeOffset:   0,
        });

        console.log("TRACKING RESPONSE:", response);

        if (!response?.trip) {
          setError("Tracking data not found");
          setLoading(false);
          return;
        }

        // Build trip shell
        const tripData = makeEmptyTrip({
          id:        String(response.trip.tripId),
          name:      `Trip ${response.trip.tripId}`,
          status:    response.trip.endedAt ? "stopped" : "running",
          startTime: response.trip.startedAt,
          endTime:   response.trip.endedAt || "--",
          device: {
            qr:   response.cameraId,
            imei: "NA",
          },
        });

        // Build route
        if (Array.isArray(response.route)) {
          tripData.route = response.route
            .map((point) => ({
              lat:       getNumber(point.latitude, point.lat),
              lng:       getNumber(point.longitude, point.lng, point.lon),
              status:    (point.speed > 0 ? "running" : "stopped") as "running" | "stopped",
              timestamp: point.timestamp,
              speed:     getNumber(point.speed),
              isGps:     false,
            }))
            .filter((p) => p.lat !== 0 && p.lng !== 0);
        }

        // Commit trip with empty images — map renders immediately
        setSelectedTrip(withImageCounts(tripData, []));
        setTotalImageCount(0);

        // Store window for pagination
        const startDate = response.trip.startedAt;
        const endDate   = response.trip.endedAt ?? new Date().toISOString();
        const deviceQr  = response.cameraId;

        tripWindowRef.current = { deviceQr, startDate, endDate };

        // Load first page
        await loadImagePage(0);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch tracking data");
      } finally {
        setLoading(false);
      }
    };

    fetchTracking();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraId, vehicleNumber, tripId]);

  // ── Map center ────────────────────────────────────────────
  const mapCenter = useMemo((): [number, number] => {
    if (selectedTrip?.route?.length) {
      const mid = selectedTrip.route[
        Math.floor(selectedTrip.route.length / 2)
      ];
      return [mid.lat, mid.lng];
    }
    return [20.5937, 78.9629];
  }, [selectedTrip]);

  // ── Image click ────────────────────────────────────────────
  const handleInfoImageClick = (image: TripImage) => {
    if (!selectedTrip) return;
    const index = selectedTrip.images.findIndex((i) => i.id === image.id);
    if (index >= 0) setActiveImageIndex(index);
  };

  // ── Pagination helpers ─────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(totalImageCount / IMAGE_PAGE_SIZE));
  const hasNext    = (imagePage + 1) * IMAGE_PAGE_SIZE < totalImageCount;
  const hasPrev    = imagePage > 0;

  const goToPage = (page: number) => {
    if (page < 0 || imageLoading) return;
    loadImagePage(page);
  };

  // ─────────────────────────────────────────────────────────────
  // States
  // ─────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Loading tracking data…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white border rounded-xl px-6 py-4 text-red-500 text-sm shadow-sm">
          {error}
        </div>
      </div>
    );
  }

  if (!selectedTrip) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500 text-sm">No tracking data found</div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">

      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3 flex-shrink-0">
        <div>
          <h2 className="text-lg font-bold text-[#161950]">
            {vehicleNumber || "Vehicle"}
          </h2>
          <p className="text-xs text-gray-500">
            Trip ID: {selectedTrip.id}&nbsp;·&nbsp;
            {formatDateTime(selectedTrip.startTime)} →{" "}
            {selectedTrip.endTime !== "--"
              ? formatDateTime(selectedTrip.endTime)
              : "Ongoing"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={`px-3 py-1 rounded text-xs font-semibold ${
            selectedTrip.status === "running"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-600"
          }`}>
            {selectedTrip.status === "running" ? "Running" : "Stopped"}
          </span>

          <span className="px-3 py-1 rounded text-xs font-semibold bg-blue-50 text-blue-700">
            {imageLoading && totalImageCount === 0
              ? "Loading…"
              : `${totalImageCount} Images`}
          </span>
        </div>
      </div>

      {/* Map + InfoPanel */}
      <div className="flex-1 min-h-0 flex flex-col xl:flex-row gap-3 p-3 overflow-hidden">
        <TripMap
          route={selectedTrip.route}
          filters={mapFilters}
          onFiltersChange={setMapFilters}
          center={mapCenter}
        />

        <InfoPanel
          trip={selectedTrip}
          vehicleId={vehicleNumber}
          onImageClick={handleInfoImageClick}
        />
      </div>

      {/* Image section */}
      <div className="border-t bg-white flex-shrink-0">

        {/* Pagination bar */}
        {(totalImageCount > 0 || imageLoading) && (
          <div className="flex items-center justify-between px-4 py-2 border-b bg-gray-50">
            <div className="text-xs text-gray-500">
              {imageLoading
                ? "Loading images…"
                : `Page ${imagePage + 1} of ${totalPages} · ${selectedTrip.images.length} shown`}
            </div>

            <div className="flex items-center gap-1">
              {/* First */}
              <button
                onClick={() => goToPage(0)}
                disabled={!hasPrev || imageLoading}
                className="px-2 py-1 rounded text-xs font-medium disabled:opacity-30 hover:bg-gray-200 transition-colors"
                title="First page"
              >
                «
              </button>

              {/* Prev */}
              <button
                onClick={() => goToPage(imagePage - 1)}
                disabled={!hasPrev || imageLoading}
                className="px-2 py-1 rounded text-xs font-medium disabled:opacity-30 hover:bg-gray-200 transition-colors"
              >
                ‹ Prev
              </button>

              {/* Page numbers — up to 7 centred around current */}
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                let page = i;
                if (totalPages > 7) {
                  const start = Math.max(
                    0,
                    Math.min(imagePage - 3, totalPages - 7)
                  );
                  page = start + i;
                }
                return (
                  <button
                    key={page}
                    onClick={() => goToPage(page)}
                    disabled={imageLoading}
                    className={`w-7 h-7 rounded text-xs font-medium transition-colors ${
                      page === imagePage
                        ? "bg-[#161950] text-white"
                        : "hover:bg-gray-200 text-gray-600"
                    }`}
                  >
                    {page + 1}
                  </button>
                );
              })}

              {/* Next */}
              <button
                onClick={() => goToPage(imagePage + 1)}
                disabled={!hasNext || imageLoading}
                className="px-2 py-1 rounded text-xs font-medium disabled:opacity-30 hover:bg-gray-200 transition-colors"
              >
                Next ›
              </button>

              {/* Last */}
              {totalPages > 1 && (
                <button
                  onClick={() => goToPage(totalPages - 1)}
                  disabled={!hasNext || imageLoading}
                  className="px-2 py-1 rounded text-xs font-medium disabled:opacity-30 hover:bg-gray-200 transition-colors"
                  title="Last page"
                >
                  »
                </button>
              )}
            </div>
          </div>
        )}

        {/* ImageViewer / states */}
        {imageLoading ? (
          <div className="flex items-center justify-center py-8 gap-2">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading images…</span>
          </div>
        ) : imageError ? (
          <div className="flex items-center justify-center py-6 gap-3">
            <span className="text-sm text-red-500">{imageError}</span>
            <button
              onClick={() => loadImagePage(imagePage)}
              className="text-sm text-blue-600 underline"
            >
              Retry
            </button>
          </div>
        ) : selectedTrip.images.length > 0 ? (
          <ImageViewer
            images={selectedTrip.images}
            initialIndex={activeImageIndex}
          />
        ) : (
          <div className="flex items-center justify-center py-8 text-gray-400 text-sm">
            No images found for this trip
          </div>
        )}
      </div>
    </div>
  );
};

export default CameraPage;