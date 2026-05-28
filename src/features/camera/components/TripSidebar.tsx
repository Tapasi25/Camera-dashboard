// features/camera/components/TripSidebar.tsx

import { useMemo, useState, useEffect } from "react";
import {
  IconSearch,
  IconChevronDown,
  IconChevronUp,
} from "@tabler/icons-react";
import {
  Vehicle,
  Trip,
  SidebarFilter,
} from "../types/camera.types";

interface TripSidebarProps {
  routeTitle: string;
  totalRunning: number;
  totalStopped: number;
  vehicles: Vehicle[];
  initialFilter?: SidebarFilter;
  selectedTripId: string | null;
  onSelectTrip: (trip: Trip, vehicleId: string) => void;
}

// ─── Status Badge ─────────────────────────────────────

const StatusBadge = ({
  status,
}: {
  status: "running" | "stopped";
}) => (
  <span
    className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
      status === "running"
        ? "bg-green-50 dark:bg-green-900/20 text-green-600 border-green-300 dark:border-green-700/50"
        : "bg-red-50 dark:bg-red-900/20 text-red-500 border-red-300 dark:border-red-700/50"
    }`}
  >
    {status === "running" ? "Running" : "Stopped"}
  </span>
);

// ─── Component ────────────────────────────────────────

const TripSidebar = ({
  routeTitle,
  totalRunning,
  totalStopped,
  vehicles,
  initialFilter = "all",
  selectedTripId,
  onSelectTrip,
}: TripSidebarProps) => {
  const [search, setSearch] = useState("");

  const [expandedVehicles, setExpandedVehicles] = useState<Set<string>>(
    new Set()
  );

  const [statusFilter, setStatusFilter] =
    useState<SidebarFilter>(initialFilter);

  const [truckFilter, setTruckFilter] = useState<string>("all");

  const [dateFilter, setDateFilter] = useState<string>("all");

  // ─── Auto Expand Selected Vehicle ────────────────────

  useEffect(() => {
    if (!selectedTripId) return;

    const activeVehicle = vehicles.find((v) =>
      v.trips.some((t) => t.id === selectedTripId)
    );

    if (!activeVehicle) return;

    queueMicrotask(() => {
      setExpandedVehicles(new Set([activeVehicle.id]));
    });
  }, [selectedTripId, vehicles]);

  // ─── Toggle Vehicle ──────────────────────────────────

  const toggleVehicle = (vehicleId: string) => {
    setExpandedVehicles((prev) => {
      const next = new Set(prev);

      if (next.has(vehicleId)) {
        next.delete(vehicleId);
      } else {
        next.add(vehicleId);
      }

      return next;
    });
  };

  // ─── Available Dates ─────────────────────────────────

  const availableDates = useMemo(() => {
    const dateMap = new Map<string, string>();

    vehicles.forEach((v) =>
      v.trips.forEach((t) => {
        if (!dateMap.has(t.date)) {
          dateMap.set(t.date, t.displayDate);
        }
      })
    );

    return Array.from(dateMap.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([value, label]) => ({
        value,
        label,
      }));
  }, [vehicles]);

  // ─── Filter Logic ────────────────────────────────────

  const filteredVehicles = useMemo(() => {
    return vehicles
      .filter((v) => truckFilter === "all" || v.id === truckFilter)
      .map((v) => ({
        ...v,
        trips: v.trips.filter((t) => {
          const matchStatus =
            statusFilter === "all" || t.status === statusFilter;

          const matchDate =
            dateFilter === "all" || t.date === dateFilter;

          const searchValue = search.toLowerCase();

          const matchSearch =
            !search ||
            t.name.toLowerCase().includes(searchValue) ||
            v.id.toLowerCase().includes(searchValue) ||
            t.device?.qr?.toLowerCase().includes(searchValue);

          return matchStatus && matchDate && matchSearch;
        }),
      }))
      .filter((v) => v.trips.length > 0);
  }, [vehicles, statusFilter, truckFilter, dateFilter, search]);

  const total = totalRunning + totalStopped;

  return (
    <aside className="w-full lg:w-[220px] lg:min-w-[220px] bg-white dark:bg-dark-nav border-b lg:border-b-0 lg:border-r border-gray-100 dark:border-dark-border flex flex-col max-h-[48vh] lg:max-h-none lg:h-full overflow-hidden">
      {/* Search */}
      <div className="px-3 pt-3 pb-2">
        <div className="relative">
          <IconSearch
            size={13}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Trips, Vehicle"
            className="w-full pl-7 pr-3 py-1.5 text-[12px] border border-gray-200 dark:border-dark-border rounded bg-gray-50 dark:bg-dark-hover dark:text-gray-200 dark:placeholder-gray-500"
          />
        </div>
      </div>

      {/* Header Stats */}
      <div className="px-3 pb-3 border-b dark:border-dark-border">
        <p className="text-[13px] font-semibold text-[#161950] dark:text-white">
          {routeTitle}
        </p>

        <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-3">
          Trip History
        </p>

        <div className="flex justify-between text-center">
          <div className="flex-1">
            <p className="font-bold dark:text-white">{total}</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500">
              Total
            </p>
          </div>

          <div className="flex-1">
            <p className="font-bold text-green-500">{totalRunning}</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500">
              Running
            </p>
          </div>

          <div className="flex-1">
            <p className="font-bold text-red-500">{totalStopped}</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500">
              Stopped
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="px-3 py-2 border-b dark:border-dark-border space-y-2">
        <div className="grid grid-cols-2 gap-1">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as SidebarFilter)
            }
            className="text-[11px] border dark:border-dark-border rounded px-2 py-1 bg-white dark:bg-dark-hover dark:text-gray-300"
          >
            <option value="all">All Status</option>
            <option value="running">Running</option>
            <option value="stopped">Stopped</option>
          </select>

          <select
            value={truckFilter}
            onChange={(e) => setTruckFilter(e.target.value)}
            className="text-[11px] border dark:border-dark-border rounded px-2 py-1 bg-white dark:bg-dark-hover dark:text-gray-300"
          >
            <option value="all">All Trucks</option>

            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.id}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full text-[11px] border dark:border-dark-border rounded px-2 py-1 appearance-none bg-white dark:bg-dark-hover dark:text-gray-300"
          >
            <option value="all">All Dates</option>

            {availableDates.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <IconChevronDown
            size={12}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
          />
        </div>
      </div>

      {/* Quick Tabs */}
      <div className="px-3 py-2 flex w-full gap-2 border-b overflow-hidden">
        {(["all", "running", "stopped"] as SidebarFilter[]).map((f) => (
          <button
            key={f}
            onClick={() => setStatusFilter(f)}
            className={`px-3 py-1 text-[11px] rounded border ${
              statusFilter === f
                ? "bg-[#161950] dark:bg-[#465FFF] text-white border-transparent"
                : "bg-white dark:bg-dark-hover text-gray-500 dark:text-gray-400 border-gray-200 dark:border-dark-border"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 min-h-[160px] overflow-y-auto lg:min-h-0">
        {filteredVehicles.map((vehicle) => {
          const isExpanded = expandedVehicles.has(vehicle.id);

          return (
            <div key={vehicle.id} className="border-b dark:border-dark-border">
              <button
                onClick={() => toggleVehicle(vehicle.id)}
                className="w-full flex items-center justify-between px-3 py-2 hover:bg-gray-50 dark:hover:bg-dark-hover transition-colors"
              >
                <div className="text-left">
                  <p className="font-bold text-[13px] text-[#161950] dark:text-white">
                    {vehicle.id}
                  </p>

                  <p className="text-[10px] text-gray-400 dark:text-gray-500">
                    {vehicle.trips.length} trip
                    {vehicle.trips.length !== 1 ? "s" : ""}
                  </p>
                </div>

                {isExpanded ? (
                  <IconChevronUp
                    size={14}
                    className="text-gray-400 flex-shrink-0"
                  />
                ) : (
                  <IconChevronDown
                    size={14}
                    className="text-gray-400 flex-shrink-0"
                  />
                )}
              </button>

              {isExpanded &&
                vehicle.trips.map((trip) => {
                  const isActive = selectedTripId === trip.id;

                  return (
                    <button
                      key={trip.id}
                      onClick={() => onSelectTrip(trip, vehicle.id)}
                      className={`w-full text-left px-3 py-2 border-l-4 ${
                        isActive
                          ? "border-[#161950] dark:border-[#465FFF] bg-blue-50 dark:bg-[#465FFF]/10"
                          : "border-transparent hover:bg-gray-50 dark:hover:bg-dark-hover"
                      }`}
                    >
                      <div className="flex items-center gap-1">
                        <span className="font-semibold text-sm dark:text-gray-200">
                          {trip.name}
                        </span>

                        <StatusBadge status={trip.status} />

                        <span className="ml-auto text-[10px] text-blue-500 dark:text-blue-400">
                          {trip.device?.qr || "NA"}
                        </span>
                      </div>

                      <p className="text-[10px] text-gray-400 dark:text-gray-500">

  {new Date(trip.startTime).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })}

  {" — "}

  {trip.endTime !== "--"
    ? new Date(trip.endTime).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--"}

</p>
                    </button>
                  );
                })}
            </div>
          );
        })}
      </div>
    </aside>
  );
};

export default TripSidebar;
