import { Navigate } from "react-router-dom";
import { useAuthRole } from "../hooks/useAuthRole.js";
import { logDebugWarn } from "../utils/debugLogger.js";
import {
  canAccessPortalRoute,
  getDefaultPortalRoute
} from "../utils/roles.js";
import FullScreenLoader from "./FullScreenLoader.jsx";

export default function RequirePortalAccess({ mode = "client", children }) {
  const { role, loading } = useAuthRole();

  if (loading) {
    return <FullScreenLoader />;
  }

  if (canAccessPortalRoute(mode, role)) {
    return children;
  }

  logDebugWarn("RequirePortalAccess", "Redirecting away from portal route.", {
    requestedMode: mode,
    resolvedRole: role,
    redirectTo: getDefaultPortalRoute(role)
  });

  return <Navigate to={getDefaultPortalRoute(role)} replace />;
}
