import { request } from "./api";

export const getTripLogs = async (tripId: number) => {
  const res = await request<any>(`/trip-logs/all/${tripId}`);

  console.log("RAW LOGS API:", res);

  // ⚠️ backend returns string → handle safely
  if (typeof res === "string") {
    try {
      const parsed = JSON.parse(res);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return []; // fallback
    }
  }

  return Array.isArray(res) ? res : [];
};