// src/api/vehicle.ts

import { request } from "./api";

// ─── Types (optional but MNC standard) ────────────────────
export type Vehicle = {
  id: number;
  vehicle_number: string;
  customer: {
    id: number;
    name: string;
    phone_number: string;
    user_email: string;
  };
};

export type VehicleConfig = {
  vehicle_number: string;
  camera_qr: string;
  latest_trip_start: string;
  latest_end_date: string;
  seq_number: string;
};

// ─── Create Vehicle ───────────────────────────────────────
export const createVehicle = async (vehicle_number: string) => {
  return request<Vehicle>("/vehicle/create", {
    method: "POST",
    body: JSON.stringify({ vehicle_number }),
  });
};

// ─── Get All Vehicles ─────────────────────────────────────
export const getVehicles = async () => {
  return request<Vehicle[]>("/vehicle/");
};

// ─── Get Vehicle Config ───────────────────────────────────
export const getVehicleConfig = async (offset = 0, limit = 10) => {
  return request<VehicleConfig[]>(
    `/vehicle/config?offset=${offset}&limit=${limit}`
  );
};

// ─── Get Vehicle By Number ────────────────────────────────
export const getVehicleByNumber = async (vehicle_number: string) => {
  return request<Vehicle>(`/vehicle/${vehicle_number}`);
};