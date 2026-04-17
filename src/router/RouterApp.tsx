// router/RouterApp.tsx
// ─────────────────────────────────────────────────────────────────────────────
// React Router v6 setup.
// Add to main.tsx: wrap <App /> with <BrowserRouter> from 'react-router-dom'
//   or replace App entirely with this router.
//
// npm install react-router-dom
// npm install react-leaflet leaflet @types/leaflet
//
// Also add to main.tsx (before ReactDOM.createRoot):
//   import 'leaflet/dist/leaflet.css';
// ─────────────────────────────────────────────────────────────────────────────

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import CameraPage from "../features/camera/pages/CameraPage";
import LoginPage from "../features/auth/pages/LoginPage";
import ChallanPage from "../features/challan/pages/ChallanPage";

const RouterApp = () => (
  <BrowserRouter>
    <Routes>
      {/* Auth */}
      <Route path="/login"       element={<LoginPage />} />

      {/* Dashboard — Ongoing Trips */}
      <Route path="/"            element={<Navigate to="/login" replace />} />
      <Route path="/dashboard"   element={<DashboardPage />} />

      {/* Camera / Trip detail — :routeId from MOCK_ROUTES.id  */}
      {/* ?filter=all|running|stopped  pre-selects sidebar filter */}
      <Route path="/camera/:routeId" element={<CameraPage />} />

      {/* Challan creation — QR scan + tracking link generation */}
      <Route path="/challan"     element={<ChallanPage />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default RouterApp;


// ─────────────────────────────────────────────────────────────────────────────
// USAGE IN main.tsx
// ─────────────────────────────────────────────────────────────────────────────
//
//  import React from 'react';
//  import ReactDOM from 'react-dom/client';
//  import 'leaflet/dist/leaflet.css';   // ← required for react-leaflet
//  import './index.css';
//  import AppRouter from './router/AppRouter';
//
//  ReactDOM.createRoot(document.getElementById('root')!).render(
//    <React.StrictMode>
//      <AppRouter />
//    </React.StrictMode>
//  );
// ─────────────────────────────────────────────────────────────────────────────
