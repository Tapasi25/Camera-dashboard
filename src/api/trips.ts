// src/api/trips.ts

import { request } from "./api";

// ─── Types ─────────────────────────────────────────────
export interface TripView {
  id: number;
  seq_number: string;
  started_at: string;
  ended_at: string | null;
  device_id: number;
  vehicle_id: number;
  status: string;
  att_lat: number;
  att_lang: number;
  det_lat: number | null;
  det_lang: number | null;
  camera_status: number | null;
  device: {
    qr: string;
    imei: string;
  };
  vehicle: {
    id: number;
    vehicle_number: string;
  };
}

// ─── APIs ─────────────────────────────────────────────

// ✅ Get all trips
export const getTrips = (params?: Record<string, string>) => {
  const qs = params
    ? "?" + new URLSearchParams(params).toString()
    : "";

  return request<TripView[]>(`/trip/${qs}`);
};

// ✅ Get single trip
export const getTripById = (id: string) => {
  return request<TripView>(`/trip/${id}`);
};