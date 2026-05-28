import { request } from "./api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CameraTrackingPoint {
  latitude: number;
  longitude: number;
  timestamp: string;
  speed: number;
}

export interface CameraTrackingTrip {
  tripId: number;
  seqNumber: string;
  startedAt: string;
  endedAt: string | null;
  status: string;
  cameraStatus: number;
}

export interface CameraTrackingImage {
  imageUrl: string;
  timestamp: string;
  speedStatus: number;
}

export interface CameraTrackingFilters {
  vehicleNumber: string | null;
  tripId: number | null;
  startDate: string | null;
  endDate: string | null;
  routeOffset: number;
  routeLimit: number;
  imageOffset: number;
  imageLimit: number;
}

export interface CameraTrackingPagination {
  total: number;
  offset: number;
  limit: number;
}

export interface CameraTrackingDetailsResponse {
  status: boolean;
  message: string;
  cameraId: string;
  vehicleNumber: string;
  trip: CameraTrackingTrip | null;
  latestLocation: CameraTrackingPoint | null;
  appliedFilters: CameraTrackingFilters;
  routePagination: CameraTrackingPagination;
  imagePagination: CameraTrackingPagination;
  route: CameraTrackingPoint[];
  recentImages: CameraTrackingImage[];
}

export interface GetCameraTrackingParams {
  vehicleNumber?: string;
  tripId?: number;
  startDate?: string;
  endDate?: string;
  offset?: number;
  limit?: number;
  routeOffset?: number;
  routeLimit?: number;
  imageOffset?: number;
  imageLimit?: number;
}

// ─── Camera Tracking ──────────────────────────────────────────────────────────

export const getCameraTracking = (
  cameraId: string,
  params?: GetCameraTrackingParams
): Promise<CameraTrackingDetailsResponse> => {
  const query = new URLSearchParams();

  if (params) {
    if (params.vehicleNumber) {
      query.set(
        "vehicleNumber",
        params.vehicleNumber
      );
    }

    if (params.tripId !== undefined) {
      query.set(
        "tripId",
        String(params.tripId)
      );
    }

    if (params.startDate) {
      query.set(
        "startDate",
        params.startDate
      );
    }

    if (params.endDate) {
      query.set(
        "endDate",
        params.endDate
      );
    }

    if (params.offset !== undefined) {
      query.set(
        "offset",
        String(params.offset)
      );
    }

    if (params.limit !== undefined) {
      query.set(
        "limit",
        String(params.limit)
      );
    }

    if (
      params.routeOffset !==
      undefined
    ) {
      query.set(
        "routeOffset",
        String(params.routeOffset)
      );
    }

    if (
      params.routeLimit !==
      undefined
    ) {
      query.set(
        "routeLimit",
        String(params.routeLimit)
      );
    }

    if (
      params.imageOffset !==
      undefined
    ) {
      query.set(
        "imageOffset",
        String(params.imageOffset)
      );
    }

    if (
      params.imageLimit !==
      undefined
    ) {
      query.set(
        "imageLimit",
        String(params.imageLimit)
      );
    }
  }

  const qs = query.toString()
    ? `?${query.toString()}`
    : "";

  return request<CameraTrackingDetailsResponse>(
    `/api/camera/tracking/${cameraId}${qs}`
  );
};

// ─── Trip Tracking ────────────────────────────────────────────────────────────

export const getTrackingByTripId = (
  tripId: number,
  params?: {
    startDate?: string;
    endDate?: string;
    offset?: number;
    limit?: number;
    routeOffset?: number;
    routeLimit?: number;
    imageOffset?: number;
    imageLimit?: number;
  }
): Promise<CameraTrackingDetailsResponse> => {
  const query = new URLSearchParams();

  if (params) {
    if (params.startDate) {
      query.set(
        "startDate",
        params.startDate
      );
    }

    if (params.endDate) {
      query.set(
        "endDate",
        params.endDate
      );
    }

    if (params.offset !== undefined) {
      query.set(
        "offset",
        String(params.offset)
      );
    }

    if (params.limit !== undefined) {
      query.set(
        "limit",
        String(params.limit)
      );
    }

    if (
      params.routeOffset !==
      undefined
    ) {
      query.set(
        "routeOffset",
        String(params.routeOffset)
      );
    }

    if (
      params.routeLimit !==
      undefined
    ) {
      query.set(
        "routeLimit",
        String(params.routeLimit)
      );
    }

    if (
      params.imageOffset !==
      undefined
    ) {
      query.set(
        "imageOffset",
        String(params.imageOffset)
      );
    }

    if (
      params.imageLimit !==
      undefined
    ) {
      query.set(
        "imageLimit",
        String(params.imageLimit)
      );
    }
  }

  const qs = query.toString()
    ? `?${query.toString()}`
    : "";

  return request<CameraTrackingDetailsResponse>(
    `/api/camera/tracking/trip/${tripId}${qs}`
  );
};