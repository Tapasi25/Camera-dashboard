// features/dashboard/pages/DashboardPage.tsx

import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import DashboardLayout from "../../../components/layout/DashboardLayout";
import StatsCard from "../../../components/layout/StatsCard";
import RouteCard, { StatFilter } from "../../../components/layout/RouteCard";
import { Button } from "@/components/ui/button";

import {
  IconSearch,
  IconFilter,
  IconDownload,
  IconPlus,
} from "@tabler/icons-react";

import { MOCK_ROUTES } from "../../camera/data/mockCameraData";

import {
  getVehicles,
  getVehicleConfig,
  type Vehicle,
  type VehicleConfig,
} from "@/api/vehicle";
import { getTrips, type TripView } from "@/api/trips";

const DashboardPage = () => {
  const navigate = useNavigate();

  // ─── State ─────────────────────────────────────────────
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleConfig, setVehicleConfig] = useState<VehicleConfig[]>([]);
  const [trips, setTrips] = useState<TripView[]>([]);
  const [loading, setLoading] = useState(false);

  // ─── Fetch APIs ────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [vehiclesData, configData, tripsData] = await Promise.all([
          getVehicles(),
          getVehicleConfig(),
          getTrips(),
        ]);

        setVehicles(vehiclesData);
        setVehicleConfig(configData);
        setTrips(tripsData);

        console.log("Trips:", tripsData);

      } catch (err) {
        console.error("API error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ─── Calculate Running / Stopped ───────────────────────
  const now = new Date();

  const runningCount = vehicleConfig.filter((v) => {
    if (!v.latest_trip_start) return false;

    const end = v.latest_end_date ? new Date(v.latest_end_date) : null;

    return !end || end > now;
  }).length;

  const stoppedCount = vehicleConfig.length - runningCount;

  // ─── Dynamic Stats ─────────────────────────────────────
  const dynamicStats = [
    {
      label: "Active Routes",
      value: MOCK_ROUTES.length,
      sub: "Live Monitoring",
      color: "blue",
    },
    {
      label: "Running",
      value: runningCount,
      sub: "Vehicles On Route",
      color: "green",
    },
    {
      label: "Stopped",
      value: stoppedCount,
      sub: "Requires Review",
      color: "orange",
    },
    {
      label: "Theft Alert",
      value: 0,
      sub: "Last 24 Hours",
      color: "red",
    },
    {
      label: "Trips Today",
      value: 0,
      sub: "Across All Routes",
      color: "purple",
    },
  ];

  // ─── TEMP Mapping ──────────────────────────────────────
  const getVehiclesForRoute = (_routeId: string) => {
    void _routeId;
    return vehicles;
  };

  // ─── Navigation ────────────────────────────────────────
  const openCamera = (
    _routeId: string,
    _filter: StatFilter = "all"
  ) => {
    void _routeId;
    void _filter;

    // latest running trip
    const latestTrip = trips.find((t) => !t.ended_at);

    // fallback → first trip
    const selectedTrip = latestTrip || trips[0];

    if (!selectedTrip) {
      console.log("No trip found");
      return;
    }

    console.log("Opening trip:", selectedTrip);

    
    navigate(
  `/track/${selectedTrip.device?.qr}?vehicleNumber=${selectedTrip.vehicle?.vehicle_number}&tripId=${selectedTrip.id}`
);
  };

  return (
    <DashboardLayout>
      {/* ── Top Bar ── */}
      <div
        className="
        bg-white dark:bg-dark-card rounded-xl border border-gray-100 dark:border-dark-border
        px-4 sm:px-5 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3
        transition-all duration-300 ease-in-out
        hover:shadow-lg hover:-translate-y-[2px] hover:border-gray-200 dark:hover:border-dark-border
      "
      >
        <h2 className="text-lg font-semibold text-[#161950] dark:text-white">
          Ongoing Trips
        </h2>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
          <Button variant="outline" size="sm">
            <IconSearch size={14} /> Search Trips
          </Button>

          <Button variant="outline" size="sm">
            <IconFilter size={14} /> Filter
          </Button>

          <Button variant="outline" size="sm">
            <IconDownload size={14} /> Export
          </Button>

          <Button className="bg-[#161950] dark:bg-[#465FFF] text-white hover:opacity-90">
            <IconPlus size={14} /> Add Route
          </Button>
        </div>
      </div>

      <div className="py-4 sm:py-5 md:p-6 space-y-5 md:space-y-6">

        {/* ── Stats Panel ── */}
        <div
          className="
          bg-white dark:bg-dark-card rounded-xl border border-gray-100 dark:border-dark-border
          px-3 sm:px-5 py-3 sm:py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5
          transition-all duration-300 ease-in-out
          hover:shadow-lg hover:-translate-y-[2px] hover:border-gray-200 dark:hover:border-dark-border
        "
        >
          {dynamicStats.map((s) => (
            <StatsCard key={s.label} {...s} />
          ))}
        </div>

        {/* ── Active Routes ── */}
        <div>
          <div className="flex items-center gap-2.5 mb-6">
            <h3 className="text-[15px] font-semibold text-[#161950] dark:text-white">
              Active Routes
            </h3>

            <span
              className="
              flex items-center gap-1.5
              border border-green-500 rounded-full
              px-3 py-0.5 text-[12px] font-medium
              text-green-600 bg-green-50
              dark:bg-green-900/20 dark:border-green-700/50 dark:text-green-400
            "
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
              Live
            </span>
          </div>

          {loading ? (
            <p className="text-gray-500 dark:text-gray-400">
              Loading vehicles...
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {MOCK_ROUTES.map((route) => {
                const routeVehicles = getVehiclesForRoute(route.id);

                return (
                  <RouteCard
                    key={route.id}
                    title={route.title}
                    from={route.from}
                    to={route.to}
                    borderColor={route.borderColor}
                    stats={{
                      running: runningCount,
                      stopped: stoppedCount,
                      theftAlert: 0,
                      tripsToday: routeVehicles.length,
                    }}
                    onViewTrip={() => openCamera(route.id, "all")}
                    onStatClick={(filter) =>
                      openCamera(route.id, filter)
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
