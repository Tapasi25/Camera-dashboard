// features/camera/components/TripMap.tsx

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  GoogleMap,
  useJsApiLoader,
  Marker,
  Polyline,
  InfoWindow,
} from "@react-google-maps/api";

import { MapPoint, MapFilters } from "../types/camera.types";
import {
  IconMap,
  IconSatellite,
  IconRoute,
  IconPlayerPlay,
  IconPlayerStop,
} from "@tabler/icons-react";

// ─── Props ────────────────────────────────────────────────────────────────────
interface TripMapProps {
  route: MapPoint[];
  filters: MapFilters;
  onFiltersChange: (f: MapFilters) => void;
  center: [number, number];
}

// ─── Filter Button ─────────────────────────────────────────────────────────────
const MapFilterBtn = ({
  label,
  active,
  activeColor,
  icon,
  onClick,
}: {
  label: string;
  active: boolean;
  activeColor: string;
  icon: ReactNode;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={`flex shrink-0 items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12px] font-semibold border transition-all ${
      active
        ? `${activeColor} text-white border-transparent`
        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
    }`}
  >
    {icon}
    {label}
  </button>
);

// ─── GPS Logs Panel ───────────────────────────────────────────────────────────
const GPSLogsPanel = ({ points }: { points: MapPoint[] }) => {
  const visible = points.slice(0, 8);
  return (
    <div className="absolute bottom-3 left-3 right-3 sm:right-auto z-[1000] bg-white rounded-xl border border-gray-200 shadow-md overflow-hidden sm:w-[280px]">
      <div className="px-3 py-2 border-b border-gray-100 flex items-center justify-between">
        <span className="text-[12px] font-bold text-[#161950]">GPS Logs</span>
        <span className="text-[10px] text-gray-400">{points.length} points</span>
      </div>
      <div className="max-h-[180px] overflow-y-auto">
        {visible.map((p, i) => (
          <div key={i} className="flex items-center gap-2 px-3 py-1.5 border-b border-gray-50">
            <span className="w-2 h-2 rounded-full bg-purple-500" />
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
          <p className="text-[11px] text-gray-400 text-center py-3">No GPS data available</p>
        )}
      </div>
    </div>
  );
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const TripMap = ({ route, filters, onFiltersChange, center }: TripMapProps) => {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: "AIzaSyAwuWNXRRx-F3057Kdt6_JQuMaMjSBo-9g",
  });

  const mapRef = useRef<google.maps.Map | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<MapPoint | null>(null);

  // ─── Filter toggles ────────────────────────────────────────────────────────
  const toggle = (key: keyof MapFilters) => {
    if (key === "running") {
      onFiltersChange({ ...filters, running: true, stopped: false });
    } else if (key === "stopped") {
      onFiltersChange({ ...filters, running: false, stopped: true });
    } else {
      onFiltersChange({ ...filters, [key]: !filters[key] });
    }
  };

  const setShowAll = () => onFiltersChange({ ...filters, running: true, stopped: true });
  const isShowAll = filters.running && filters.stopped;

  // ─── Computed route data ───────────────────────────────────────────────────
  const validRoute = useMemo(
    () => route.filter((p) => isFinite(p.lat) && isFinite(p.lng) && (p.lat !== 0 || p.lng !== 0)),
    [route]
  );

  const path = useMemo(
    () => validRoute.map((p) => ({ lat: p.lat, lng: p.lng })),
    [validRoute]
  );

  const visiblePoints = useMemo(() => {
    return validRoute.filter((p) => {
      if (filters.gpsLogs) return true;           // GPS Logs ON → show all points as purple
      if (p.status === "running") return filters.running;
      if (p.status === "stopped") return filters.stopped;
      return false;
    });
  }, [validRoute, filters]);

  // ─── Recenter when center changes ─────────────────────────────────────────
 useEffect(() => {
  if (!mapRef.current || validRoute.length === 0) return;

  const bounds = new window.google.maps.LatLngBounds();

  validRoute.forEach((point) => {
    bounds.extend({
      lat: point.lat,
      lng: point.lng,
    });
  });

  mapRef.current.fitBounds(bounds);

  // Optional padding
  setTimeout(() => {
    const currentZoom = mapRef.current?.getZoom();

    if (currentZoom && currentZoom > 16) {
      mapRef.current?.setZoom(16);
    }
  }, 300);
}, [validRoute]);

  // ─── Marker icon ──────────────────────────────────────────────────────────
  const getIcon = (point: MapPoint) => {
    if (filters.gpsLogs) {
      return { url: "http://maps.google.com/mapfiles/ms/icons/purple-dot.png" };
    }
    return {
      url: point.status === "running"
        ? "http://maps.google.com/mapfiles/ms/icons/green-dot.png"
        : "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
    };
  };

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-[420px] xl:min-h-0 bg-white rounded-xl border border-gray-100 overflow-hidden">

      {/* ── Toolbar ── */}
      <div className="px-3 sm:px-4 py-2.5 border-b flex items-center gap-2 overflow-x-auto bg-white">
        <MapFilterBtn label="Running"  active={filters.running}  activeColor="bg-green-600"   icon={<IconPlayerPlay size={13} />}  onClick={() => toggle("running")} />
        <MapFilterBtn label="Stopped"  active={filters.stopped}  activeColor="bg-red-500"     icon={<IconPlayerStop size={13} />}  onClick={() => toggle("stopped")} />
        <MapFilterBtn label="Show All" active={isShowAll}        activeColor="bg-[#161950]"   icon={<IconMap size={13} />}         onClick={setShowAll} />
        <MapFilterBtn label="GPS Logs" active={filters.gpsLogs}  activeColor="bg-purple-600"  icon={<IconRoute size={13} />}       onClick={() => toggle("gpsLogs")} />
        <MapFilterBtn label="Satellite" active={filters.satellite} activeColor="bg-[#161950]" icon={<IconSatellite size={13} />}   onClick={() => toggle("satellite")} />
      </div>

      {/* ── Map ── */}
      <div className="relative flex-1 min-h-[320px] sm:min-h-[360px]">
        {!isLoaded ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            Loading map...
          </div>
        ) : validRoute.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm flex-col gap-1">
            <span>No GPS data for this trip</span>
            <span className="text-[11px] text-gray-300">Device had no satellite signal</span>
          </div>
        ) : (
          <GoogleMap
  mapContainerStyle={{ width: "100%", height: "100%" }}
  defaultCenter={{ lat: center[0], lng: center[1] }}
  defaultZoom={8}
  onLoad={(map) => {
    mapRef.current = map;
  }}
  mapTypeId={
    filters.satellite
      ? "satellite"
      : "roadmap"
  }
>
            {/* Route polyline */}
            <Polyline
              path={path}
              options={{ strokeColor: "#374151", strokeOpacity: 0.7, strokeWeight: 3 }}
            />

            {/* Start marker */}
            {validRoute.length > 0 && (
              <Marker
                position={{ lat: validRoute[0].lat, lng: validRoute[0].lng }}
                label={{ text: "S", color: "white", fontWeight: "bold", fontSize: "11px" }}
                zIndex={10}
              />
            )}

            {/* End marker */}
            {validRoute.length > 1 && (
              <Marker
                position={{ lat: validRoute[validRoute.length - 1].lat, lng: validRoute[validRoute.length - 1].lng }}
                label={{ text: "E", color: "white", fontWeight: "bold", fontSize: "11px" }}
                zIndex={10}
              />
            )}

            {visiblePoints.map((p, i) => (
  <Marker
    key={`${p.lat}-${p.lng}-${i}`}
    position={{ lat: p.lat, lng: p.lng }}
    icon={getIcon(p)}
    onClick={() => setHoveredPoint(p)}
  />
))}
            {/* Hover InfoWindow */}
            {hoveredPoint && (
              <InfoWindow
                position={{ lat: hoveredPoint.lat, lng: hoveredPoint.lng }}
                onCloseClick={() => setHoveredPoint(null)}
              >
                <div style={{ fontSize: 12, lineHeight: "1.6", minWidth: 140 }}>
                  <p style={{ fontWeight: 700, marginBottom: 2 }}>
                    {hoveredPoint.timestamp
                      ? new Date(hoveredPoint.timestamp).toLocaleString("en-IN", {
                          day: "2-digit", month: "short", year: "numeric",
                          hour: "2-digit", minute: "2-digit", hour12: true,
                        })
                      : "—"}
                  </p>
                  <p style={{ color: "#555" }}>
                    {hoveredPoint.lat.toFixed(5)}, {hoveredPoint.lng.toFixed(5)}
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

        {/* GPS Logs panel */}
        {filters.gpsLogs && <GPSLogsPanel points={visiblePoints} />}
      </div>
    </div>
  );
};

export default TripMap;
