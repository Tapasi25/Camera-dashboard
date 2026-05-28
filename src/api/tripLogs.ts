import { request } from "./api";

export type TripLogRecord = Record<string, unknown>;

const toArray = (value: unknown): TripLogRecord[] => {
  if (Array.isArray(value)) return value as TripLogRecord[];

  if (typeof value === "string") {
    try {
      return toArray(JSON.parse(value));
    } catch {
      return [];
    }
  }

  if (value && typeof value === "object") {
    const data = (value as { data?: unknown }).data;
    const items = (value as { items?: unknown }).items;
    const results = (value as { results?: unknown }).results;

    if (Array.isArray(data)) return data as TripLogRecord[];
    if (Array.isArray(items)) return items as TripLogRecord[];
    if (Array.isArray(results)) return results as TripLogRecord[];
  }

  return [];
};

export const getTripLogs = async (
  tripId: number,
  params?: {
    offset?: number;
    limit?: number;
  }
) => {
  try {
    const query = new URLSearchParams();

    if (params?.offset !== undefined) {
      query.set("offset", String(params.offset));
    }

    if (params?.limit !== undefined) {
      query.set("limit", String(params.limit));
    }

    const qs = query.toString()
      ? `?${query.toString()}`
      : "";

    const res = await request<unknown>(
      `/trip-logs/all/${tripId}${qs}`
    );

    return toArray(res);
  } catch (error: any) {
    console.log(
      `No trip logs found for trip ID: ${tripId}`
    );

    return [];
  }
};