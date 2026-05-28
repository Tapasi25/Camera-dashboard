import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import DashboardPage from "../features/dashboard/pages/DashboardPage";
import CameraPage from "../features/camera/pages/CameraPage";
import LoginPage from "../features/auth/pages/LoginPage";

const RouterApp = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/" element={<Navigate to="/track" replace />} />

      <Route path="/dashboard" element={<DashboardPage />} />

      <Route path="/track" element={<CameraPage />} />

      <Route path="*" element={<Navigate to="/track" replace />} />
    </Routes>
  </BrowserRouter>
);

export default RouterApp;