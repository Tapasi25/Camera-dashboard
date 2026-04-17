// src/api/trackingLink.ts

import { request } from "./api";

// ─── Request / Response Types ─────────────────────────────────────────────────

export interface TrackingLinkRequest {
  cameraId: string;
  vehicleNumber: string;
  sourceLocation: string;
  destinationLocation: string;
}

export interface TrackingLinkResponse {
  status: boolean | string;
  message: string;
  trackingUrl: string;
}

// ─── API ──────────────────────────────────────────────────────────────────────

/**
 * POST /api/camera/tracking-link
 * Generates a unique tracking URL for a camera device attached to a vehicle trip.
 */
export const generateTrackingLink = (
  payload: TrackingLinkRequest
): Promise<TrackingLinkResponse> =>
  request<TrackingLinkResponse>("/api/camera/tracking-link", {
    method: "POST",
    body: JSON.stringify(payload),
  });
