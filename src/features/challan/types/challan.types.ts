// src/features/challan/types/challan.types.ts

export interface ChallanFormData {
  cameraId: string;
  vehicleNumber: string;
  sourceLocation: string;
  destinationLocation: string;
}

export interface ChallanFormErrors {
  cameraId?: string;
  vehicleNumber?: string;
  sourceLocation?: string;
  destinationLocation?: string;
}

export type ScannerState = "idle" | "scanning" | "success" | "error" | "unsupported";
