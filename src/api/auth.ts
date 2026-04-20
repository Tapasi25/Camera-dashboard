// src/api/auth.ts

import { request, setToken, clearToken } from "./api";

// ─── Types ─────────────────────────────────────────────
export interface LoginResponse {
  access_token: string;
}

// ─── Auth APIs ─────────────────────────────────────────

// ✅ Login
export const loginUser = async (
  user_email: string,
  password: string
): Promise<LoginResponse> => {
  const res = await request<LoginResponse>("/customer/auth/login", {
    method: "POST",
    body: JSON.stringify({ user_email, password }),
  });

  // Save token after login
  setToken(res.access_token);

  return res;
};

// ✅ Get Profile (after login)
export const getProfile = async () => {
  return request("/customer/auth/");
};

// ✅ Logout
export const logoutUser = () => {
  clearToken();
  window.location.href = "/login";
};