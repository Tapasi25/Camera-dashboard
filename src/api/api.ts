// src/api/api.ts

// ─── Base URL  Backend server url─────────────────────────────────────────────
 //export const BASE_URL = "http://172.105.61.24:6789"; 
export const BASE_URL = "https://server.sssypl.net"; 


// ─── Token Helpers ────────────────────────────────────────
export const getToken = (): string | null => {
  return localStorage.getItem("auth_token");
};

export const setToken = (token: string): void => {
  localStorage.setItem("auth_token", token);
};

export const clearToken = (): void => {
  localStorage.removeItem("auth_token");
};

// ─── Base Request Function (MAIN ENGINE) ──────────────────
export async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });

  let data: any = null;

  try {
    data = await res.json();
  } catch {
    // handles empty response (like 204 No Content)
    data = null;
  }

  // ─── Handle Errors ─────────────────────────────────────
  if (!res.ok) {
    const detail = data?.detail;

    // 🔐 Unauthorized (token expired / invalid)
    if (res.status === 401) {
      if (token) {
        clearToken();
        window.location.href = "/login";
      }

      throw new Error(
        typeof detail === "string"
          ? detail
          : "Session expired. Please login again."
      );
    }

    // 🧾 Validation / other errors
    const message = Array.isArray(detail)
      ? detail.map((d: any) => d.msg).join(", ")
      : detail ?? data?.message ?? `HTTP ${res.status}`;

    throw new Error(message);
  }

  return data as T;
}