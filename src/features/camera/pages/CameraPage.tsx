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
    {
      headers: {
        accept: "application/json",
      },
    }
  );

  if (!res.ok) {
    throw new Error(`/images error: ${res.status}`);
  }

  return res.json();
};

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

const getString = (...v: unknown[]): string => {
  for (const val of v) {
    if (
      typeof val === "string" &&
      val.trim()
    ) {
      return val.trim();
    }

    if (
      typeof val === "number" &&
      Number.isFinite(val)
    ) {
      return String(val);
    }
  }

  return "";
};

const getNumber = (...v: unknown[]): number => {
  for (const val of v) {
    if (
      typeof val === "number" &&
      Number.isFinite(val)
    ) {
      return val;
    }

    if (
      typeof val === "string" &&
      val.trim()
    ) {
      const p = Number(
        val.replace(/[NSEW]/gi, "").trim()
      );

      if (Number.isFinite(p)) {
        return p;
      }
    }
  }

  return 0;
};

const formatDateTime = (
  value: string
): string => {
  if (!value) return "--";

  const d = new Date(value);

  if (Number.isNaN(d.getTime())) {
    return value;
  }

  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const resolveImageUrl = (
  value: string
): string => {
  if (!value) return "";

  const clean = value
    .trim()
    .replace(/\\/g, "/");

  if (/^(https?:)?\/\//i.test(clean)) {
    return clean;
  }

  if (clean.startsWith("/")) {
    return `${BASE_URL}${clean}`;
  }

  return `${BASE_URL}/${clean.replace(
    /^\.?\//,
    ""
  )}`;
};

// ─────────────────────────────────────────────────────────────
// IMAGE MAPPER
// ─────────────────────────────────────────────────────────────

const mapRawToTripImage = (
  item: RawDeviceImage,
  index: number
): TripImage | null => {
  const url = resolveImageUrl(
    getString(item.image_name)
  );

  if (!url) return null;

  const timestamp = getString(
    item.timestamp,
    item.created_at
  );

  const d = timestamp
    ? new Date(timestamp)
    : new Date();

  const safe = Number.isNaN(d.getTime())
    ? new Date()
    : d;

  // ONLY HUMAN DETECTION
  const isAi = item.speed_status === 1;

  return {
    id: String(item.id ?? index),

    url,
    thumbnail: url,
    timestamp,

    displayTime: safe.toLocaleTimeString(
      "en-IN",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    ),

    displayDate: safe.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    ),

    type: isAi ? "ai" : "live",

    aiLabel: isAi
      ? "Human Detection"
      : undefined,

    lat: 0,
    lng: 0,
  };
};

const makeEmptyTrip = (t: {
  id: string;
  name: string;
  status: "running" | "stopped";
  startTime: string;
  endTime: string;
  device: {
    qr: string;
    imei: string;
  };
}): Trip => ({
  ...t,

  date:
    t.startTime?.split("T")[0] || "",

  displayDate: t.startTime,

  tripNo: Number(t.id) || 0,

  route: [],
  images: [],

  totalImages: 0,
  liveImages: 0,
  aiImages: 0,
});

// ─────────────────────────────────────────────────────────────
// IMAGE COUNTS
// ─────────────────────────────────────────────────────────────

const withImageCounts = (
  trip: Trip,
  images: TripImage[]
): Trip => {
  const aiImages = images.filter(
    (i) => i.type === "ai"
  );

  return {
    ...trip,

    images,

    // ALL IMAGES
    totalImages: images.length,

    // REMOVED LIVE CONCEPT
    liveImages: 0,

    // HUMAN DETECTED IMAGES
    aiImages: aiImages.length,
  };
};

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

const CameraPage = () => {
  const [searchParams] =
    useSearchParams();

  const cameraId =
    searchParams.get("cameraId") || "";

  const vehicleNumber =
    searchParams.get("vehicleNumber") ||
    "";

  const tripId =
    searchParams.get("tripId") || "";

  const [
    selectedTrip,
    setSelectedTrip,
  ] = useState<Trip | null>(null);

  const [
    activeImageIndex,
    setActiveImageIndex,
  ] = useState(0);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [mapFilters, setMapFilters] =
    useState<MapFilters>({
      running: true,
      stopped: true,
      gpsLogs: false,
      satellite: false,
    });

  const [
    imageLoading,
    setImageLoading,
  ] = useState(false);

  const [imageError, setImageError] =
    useState("");

  const tripWindowRef = useRef<{
    deviceQr: string;
    startDate: string;
    endDate: string;
  } | null>(null);
  const imageViewerRef =
  useRef<HTMLDivElement>(null);

  // ───────────────────────────────────────────────────────────
  // LOAD IMAGES
  // ───────────────────────────────────────────────────────────

  const loadImages = useCallback(
    async () => {
      const win = tripWindowRef.current;

      if (!win) return;

      setImageLoading(true);
      setImageError("");

      try {
        const raw =
          await fetchDeviceImages(
            win.deviceQr,
            win.startDate,
            win.endDate,
            0,
            5000
          );

        const images = raw
          .map((item, idx) =>
            mapRawToTripImage(item, idx)
          )
          .filter(
            (
              item
            ): item is TripImage =>
              Boolean(item)
          );

        setActiveImageIndex(0);

        setSelectedTrip((prev) =>
          prev
            ? withImageCounts(
                prev,
                images
              )
            : prev
        );
      } catch (err) {
        console.error(
          "Image load error:",
          err
        );

        setImageError(
          "Failed to load images"
        );
      } finally {
        setImageLoading(false);
      }
    },
    []
  );

  // ───────────────────────────────────────────────────────────
  // FETCH TRACKING
  // ───────────────────────────────────────────────────────────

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

        const response =
          await getCameraTracking(
            cameraId,
            {
              tripId: tripId
                ? Number(tripId)
                : undefined,

              vehicleNumber: !tripId
                ? vehicleNumber
                : undefined,

              imageLimit: 1,
              imageOffset: 0,

              routeLimit: 500,
              routeOffset: 0,
            }
          );

        if (!response?.trip) {
          setError(
            "Tracking data not found"
          );

          setLoading(false);
          return;
        }

        // BUILD TRIP
        const tripData =
          makeEmptyTrip({
            id: String(
              response.trip.tripId
            ),

            name: `Trip ${response.trip.tripId}`,

            status:
              response.trip.endedAt
                ? "stopped"
                : "running",

            startTime:
              response.trip.startedAt,

            endTime:
              response.trip.endedAt ||
              "--",

            device: {
              qr: response.cameraId,
              imei: "NA",
            },
          });

        // ROUTE
        if (
          Array.isArray(response.route)
        ) {
          tripData.route =
            response.route
              .map((p) => ({
                lat: getNumber(
                  p.latitude,
                  p.lat
                ),

                lng: getNumber(
                  p.longitude,
                  p.lng,
                  p.lon
                ),

                status: (
                  p.speed > 0
                    ? "running"
                    : "stopped"
                ) as
                  | "running"
                  | "stopped",

                timestamp:
                  p.timestamp,

                speed: getNumber(
                  p.speed
                ),

                isGps: false,
              }))
              .filter(
                (p) =>
                  p.lat !== 0 &&
                  p.lng !== 0
              );
        }

        setSelectedTrip(
          withImageCounts(
            tripData,
            []
          )
        );

        // IMAGE WINDOW
        tripWindowRef.current = {
          deviceQr:
            response.cameraId,

          startDate:
            response.trip.startedAt,

          endDate:
            response.trip.endedAt ??
            new Date().toISOString(),
        };

        await loadImages();
      } catch (err) {
        console.error(err);

        setError(
          "Failed to fetch tracking data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTracking();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    cameraId,
    vehicleNumber,
    tripId,
  ]);

  // ───────────────────────────────────────────────────────────
  // MAP CENTER
  // ───────────────────────────────────────────────────────────

  const mapCenter = useMemo(
    (): [number, number] => {
      if (
        selectedTrip?.route?.length
      ) {
        const mid =
          selectedTrip.route[
            Math.floor(
              selectedTrip.route
                .length / 2
            )
          ];

        return [mid.lat, mid.lng];
      }

      return [20.5937, 78.9629];
    },
    [selectedTrip]
  );

  // ───────────────────────────────────────────────────────────
  // IMAGE CLICK
  // ───────────────────────────────────────────────────────────

  const handleInfoImageClick = (
    image: TripImage
  ) => {
    if (!selectedTrip) return;

    const idx =
      selectedTrip.images.findIndex(
        (i) => i.id === image.id
      );

    if (idx >= 0) {
      setActiveImageIndex(idx);
    }
  };
const handleShowAllImages = () => {
  if (!selectedTrip?.images?.length) return;

  setActiveImageIndex(0);

  imageViewerRef.current?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
};
  // ───────────────────────────────────────────────────────────
  // STATES
  // ───────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />

          <p className="text-gray-500 text-sm">
            Loading tracking data…
          </p>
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
        <div className="text-gray-500 text-sm">
          No tracking data found
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────
  // RENDER
  // ───────────────────────────────────────────────────────────

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b px-3 sm:px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 flex-shrink-0">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-[#161950] truncate">
            {vehicleNumber ||
              "Vehicle"}
          </h2>

          <p className="text-[11px] text-gray-500">
            Trip {selectedTrip.id}
            &nbsp;·&nbsp;
            {formatDateTime(
              selectedTrip.startTime
            )}{" "}
            →{" "}
            {selectedTrip.endTime !==
            "--"
              ? formatDateTime(
                  selectedTrip.endTime
                )
              : "Ongoing"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
              selectedTrip.status ===
              "running"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {selectedTrip.status ===
            "running"
              ? "Running"
              : "Stopped"}
          </span>
        </div>
      </div>

      {/* Map + Info */}
      <div className="flex-1 min-h-0 flex flex-col xl:flex-row gap-2 sm:gap-3 p-2 sm:p-3 overflow-hidden">
        <TripMap
          route={selectedTrip.route}
          filters={mapFilters}
          onFiltersChange={
            setMapFilters
          }
          center={mapCenter}
        />
<InfoPanel
  trip={selectedTrip}
  vehicleId={vehicleNumber}
  onImageClick={
    handleInfoImageClick
  }
  onShowAllImages={
    handleShowAllImages
  }
/>
        
      </div>

      {/* Image Section */}
      <div className="border-t bg-white flex-shrink-0">
        {imageLoading ? (
          <div className="flex items-center justify-center py-6 gap-2">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />

            <span className="text-sm text-gray-500">
              Loading images…
            </span>
          </div>
        ) : selectedTrip.images.length >
          0 ? (
   <div
  ref={imageViewerRef}
  className="scroll-mt-20"
>
  <ImageViewer
    images={selectedTrip.images}
    initialIndex={activeImageIndex}
  />
</div>
        ) : (
          <div className="flex items-center justify-center py-6 text-gray-400 text-sm">
            No images found for this
            trip
          </div>
        )}
      </div>
    </div>
  );
};

export default CameraPage;