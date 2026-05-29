// features/camera/components/TripMap.tsx

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { ReactNode } from "react";

import {
  GoogleMap,
  useJsApiLoader,
  Marker,
  Polyline,
  InfoWindow,
} from "@react-google-maps/api";

import type {
  MapPoint,
  MapFilters,
} from "../types/camera.types";

import {
  IconMap,
  IconSatellite,
  IconRoute,
  IconPlayerPlay,
  IconPlayerStop,
} from "@tabler/icons-react";

interface TripMapProps {
  route: MapPoint[];
  filters: MapFilters;
  onFiltersChange: (f: MapFilters) => void;
  center: [number, number];
}

const MapFilterBtn = ({
  label, active, activeColor, icon, onClick,
}: {
  label: string; active: boolean; activeColor: string; icon: ReactNode; onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={`flex shrink-0 items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12px] font-semibold border transition-all ${
      active
        ? `${activeColor} text-white border-transparent shadow-sm`
        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
    }`}
  >
    {icon}
    {label}
  </button>
);

const GPSLogsPanel = ({ points }: { points: MapPoint[] }) => {
  const visible = points.slice(0, 8);
  return (
    <div className="absolute bottom-3 left-3 right-3 sm:right-auto z-[1000] bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden sm:w-[300px] backdrop-blur">
      <div className="px-3 py-2 border-b border-gray-100 flex items-center justify-between">
        <span className="text-[12px] font-bold text-[#161950]">GPS Logs</span>
        <span className="text-[10px] text-gray-400">{points.length} points</span>
      </div>
      <div className="max-h-[220px] overflow-y-auto">
        {visible.map((p, i) => (
          <div key={i} className="flex items-center gap-2 px-3 py-2 border-b border-gray-50 hover:bg-gray-50 transition-colors">
            <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-mono text-gray-700">
                {p.lat.toFixed(4)}, {p.lng.toFixed(4)}
              </p>
              <p className="text-[9px] text-gray-400">
                {p.timestamp
                  ? new Date(p.timestamp).toLocaleString("en-IN", {
                      day: "2-digit", month: "short",
                      hour: "2-digit", minute: "2-digit", hour12: true,
                    })
                  : ""}
                {p.speed > 0 && ` · ${p.speed} km/h`}
              </p>
            </div>
          </div>
        ))}
        {points.length === 0 && (
          <p className="text-[11px] text-gray-400 text-center py-4">No GPS data available</p>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────

const TripMap = ({ route, filters, onFiltersChange, center }: TripMapProps) => {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: "AIzaSyAwuWNXRRx-F3057Kdt6_JQuMaMjSBo-9g",
  });

  const mapRef     = useRef<google.maps.Map | null>(null);
  const mapAreaRef = useRef<HTMLDivElement>(null);

  const [hoveredPoint,  setHoveredPoint]  = useState<MapPoint | null>(null);
  const [mapAreaHeight, setMapAreaHeight] = useState(300);

  // Measure actual rendered height so GoogleMap always gets a real px value
  useEffect(() => {
    const el = mapAreaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const h = entry.contentRect.height;
      if (h > 0) setMapAreaHeight(h);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ── filters ──────────────────────────────────────────────

  const toggle = (key: keyof MapFilters) => {
    if (key === "running")       onFiltersChange({ ...filters, running: true,  stopped: false });
    else if (key === "stopped")  onFiltersChange({ ...filters, running: false, stopped: true  });
    else                         onFiltersChange({ ...filters, [key]: !filters[key] });
  };

  const setShowAll = () => onFiltersChange({ ...filters, running: true, stopped: true });
  const isShowAll  = filters.running && filters.stopped;

  // ── route data ───────────────────────────────────────────

  const validRoute = useMemo(() => {
    return route.filter((p) => {
      const lat = Number(p.lat);
      const lng = Number(p.lng);
      return !Number.isNaN(lat) && !Number.isNaN(lng) && Math.abs(lat) > 0.001 && Math.abs(lng) > 0.001;
    });
  }, [route]);

  const path = useMemo(
    () => validRoute.map((p) => ({ lat: Number(p.lat), lng: Number(p.lng) })),
    [validRoute]
  );

  const visiblePoints = useMemo(() => {
    return validRoute.filter((p) => {
      if (filters.gpsLogs) return true;
      if (p.status === "running") return filters.running;
      if (p.status === "stopped") return filters.stopped;
      return false;
    });
  }, [validRoute, filters]);

  // ── fitBounds ────────────────────────────────────────────
  // Extracted as a stable callback so it can be called from
  // both onLoad (map just mounted) and the validRoute effect
  // (route data arrived after map was already mounted).

  const fitRoute = useCallback((map: google.maps.Map) => {
    if (validRoute.length === 0) return;

    if (validRoute.length === 1) {
      map.setCenter({ lat: Number(validRoute[0].lat), lng: Number(validRoute[0].lng) });
      map.setZoom(15);
      return;
    }

    const bounds = new window.google.maps.LatLngBounds();
    validRoute.forEach((p) =>
      bounds.extend({ lat: Number(p.lat), lng: Number(p.lng) })
    );

    // Generous padding so start/end markers are never clipped by edges
    map.fitBounds(bounds, { top: 60, right: 60, bottom: 60, left: 60 });

    // Clamp after fitBounds settles — geography drives the zoom,
    // we only prevent extreme values
    setTimeout(() => {
      const zoom = map.getZoom();
      if (zoom === undefined) return;
      if      (zoom > 16) map.setZoom(16);  // too close (e.g. 2 nearby stops)
      else if (zoom < 10) map.setZoom(10);  // too far   (e.g. sparse interstate)
    }, 500);
  }, [validRoute]);

  // Called when map first mounts — most reliable moment to fit
  const handleMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
    // Small delay lets the container finish painting at its real size
    setTimeout(() => fitRoute(map), 100);
  }, [fitRoute]);

  // Also re-fit whenever route data changes (async load after map mount)
  useEffect(() => {
    if (mapRef.current) fitRoute(mapRef.current);
  }, [fitRoute]);

  // ── marker icons ─────────────────────────────────────────

  const getIcon = (point: MapPoint) => {
    if (filters.gpsLogs) return { url: "http://maps.google.com/mapfiles/ms/icons/purple-dot.png" };
    return {
      url: point.status === "running"
        ? "http://maps.google.com/mapfiles/ms/icons/green-dot.png"
        : "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
    };
  };

  // ── render ───────────────────────────────────────────────

  return (
    <div className="flex flex-col flex-1 min-w-0 w-full rounded-xl border border-gray-100 bg-white overflow-hidden
                h-[500px] xl:h-auto">
                      

      {/* Toolbar */}
      <div className="flex-shrink-0 px-3 sm:px-4 py-2.5 border-b flex items-center gap-2 overflow-x-auto bg-white">
        <MapFilterBtn label="Running"   active={filters.running}   activeColor="bg-green-600"  icon={<IconPlayerPlay size={13} />}  onClick={() => toggle("running")}   />
        <MapFilterBtn label="Stopped"   active={filters.stopped}   activeColor="bg-red-500"    icon={<IconPlayerStop size={13} />}  onClick={() => toggle("stopped")}   />
        <MapFilterBtn label="Show All"  active={isShowAll}         activeColor="bg-[#161950]"  icon={<IconMap size={13} />}         onClick={setShowAll}                />
        <MapFilterBtn label="GPS Logs"  active={filters.gpsLogs}   activeColor="bg-purple-600" icon={<IconRoute size={13} />}       onClick={() => toggle("gpsLogs")}   />
        <MapFilterBtn label="Satellite" active={filters.satellite} activeColor="bg-[#161950]"  icon={<IconSatellite size={13} />}   onClick={() => toggle("satellite")} />
      </div>

      {/* Map area */}
      <div ref={mapAreaRef} className="relative flex-1 overflow-hidden">

        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
            Loading map...
          </div>
        )}

        {isLoaded && validRoute.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm flex-col gap-1">
            <span>No GPS route available</span>
            <span className="text-[11px] text-gray-300">Backend did not return route coordinates</span>
          </div>
        )}

        {isLoaded && validRoute.length > 0 && (
          <GoogleMap
            mapContainerStyle={{ width: "100%", height: `${mapAreaHeight}px` }}
            center={{ lat: center[0], lng: center[1] }}
            zoom={15}
            onLoad={handleMapLoad}
            mapTypeId={filters.satellite ? "satellite" : "roadmap"}
            options={{
              fullscreenControl: false,
              streetViewControl: false,
              mapTypeControl: false,
              clickableIcons: false,
              gestureHandling: "greedy",
              disableDefaultUI: false,
              zoomControl: true,
              styles: [{ featureType: "poi", stylers: [{ visibility: "off" }] }],
            }}
          >
            <Polyline
              path={path}
              options={{ strokeColor: "#111827", strokeOpacity: 0.9, strokeWeight: 4 }}
            />

            {validRoute.length > 0 && (
              <Marker
                position={{ lat: Number(validRoute[0].lat), lng: Number(validRoute[0].lng) }}
                label={{ text: "S", color: "white", fontWeight: "bold", fontSize: "11px" }}
                zIndex={10}
              />
            )}

            {validRoute.length > 1 && (
              <Marker
                position={{
                  lat: Number(validRoute[validRoute.length - 1].lat),
                  lng: Number(validRoute[validRoute.length - 1].lng),
                }}
                label={{ text: "E", color: "white", fontWeight: "bold", fontSize: "11px" }}
                zIndex={10}
              />
            )}

            {visiblePoints.map((p, i) => (
              <Marker
                key={`${p.lat}-${p.lng}-${i}`}
                position={{ lat: Number(p.lat), lng: Number(p.lng) }}
                icon={getIcon(p)}
                onClick={() => setHoveredPoint(p)}
              />
            ))}

            {hoveredPoint && (
              <InfoWindow
                position={{ lat: Number(hoveredPoint.lat), lng: Number(hoveredPoint.lng) }}
                onCloseClick={() => setHoveredPoint(null)}
              >
                <div style={{ fontSize: 12, lineHeight: "1.6", minWidth: 160 }}>
                  <p style={{ fontWeight: 700, marginBottom: 2 }}>
                    {hoveredPoint.timestamp
                      ? new Date(hoveredPoint.timestamp).toLocaleString("en-IN", {
                          day: "2-digit", month: "short", year: "numeric",
                          hour: "2-digit", minute: "2-digit", hour12: true,
                        })
                      : "—"}
                  </p>
                  <p style={{ color: "#555" }}>
                    {Number(hoveredPoint.lat).toFixed(5)},{" "}
                    {Number(hoveredPoint.lng).toFixed(5)}
                  </p>
                  {hoveredPoint.speed > 0 && (
                    <p style={{ color: hoveredPoint.status === "running" ? "green" : "red" }}>
                      {hoveredPoint.speed} km/h · {hoveredPoint.status}
                    </p>
                  )}
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        )}

        {filters.gpsLogs && <GPSLogsPanel points={visiblePoints} />}
      </div>
    </div>
  );
};

export default TripMap;
