import { request } from "./api";

export const getImages = async (params: {
  device_qr: string;
  start_date: string;
  end_date: string;
}) => {
  const qs = new URLSearchParams(params as any).toString();

  const res = await request<any>(`/images?${qs}`);

  console.log("RAW IMAGES API:", res);

  if (typeof res === "string") {
    try {
      const parsed = JSON.parse(res);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return Array.isArray(res) ? res : [];
};