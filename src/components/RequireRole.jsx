import { Navigate } from "react-router-dom";
import { useAuthRole } from "../hooks/useAuthRole.js";
import FullScreenLoader from "./FullScreenLoader.jsx";

export default function RequireRole({ allowedRoles, fallback = "/portal", children }) {
  const { role, loading } = useAuthRole();

  if (loading) {
    return <FullScreenLoader />;
  }

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={fallback} replace />;
  }

  return children;
}
