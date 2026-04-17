// router/ProtectedRoute.tsx

import { Navigate } from "react-router-dom";
import { getToken } from "@/api/api";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export default ProtectedRoute;
