import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import CameraPage from "@/features/camera/pages/CameraPage";

export default function RouterApp() {
  return (
    <Routes>
      <Route
        path="/track/:cameraId"
        element={<CameraPage />}
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/track/XC200241?vehicleNumber=MP18H5322&tripId=442"
            replace
          />
        }
      />
    </Routes>
  );
}