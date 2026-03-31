export const staffRoles = [
  "super-admin",
  "owner",
  "admin",
  "finance",
  "sales",
  "support",
  "viewer"
];

export const clientRoles = ["client", "customer"];
export const allRoles = [...staffRoles, ...clientRoles];
export const orgAdminRoles = ["super-admin", "owner", "admin"];

export const normalizeRole = (role) => {
  if (!role || typeof role !== "string") return null;
  const trimmed = role.trim().toLowerCase();
  return allRoles.includes(trimmed) ? trimmed : null;
};

export const isStaffRole = (role) => staffRoles.includes(normalizeRole(role) || "");
export const isOrgAdminRole = (role) => orgAdminRoles.includes(normalizeRole(role) || "");
export const isClientRole = (role) => clientRoles.includes(normalizeRole(role) || "");

const stripRouteDecorators = (path) => {
  if (typeof path !== "string") return "";
  const [pathname] = path.split(/[?#]/);
  return pathname || "";
};

const isRouteInFamily = (path, basePath) =>
  path === basePath || path.startsWith(`${basePath}/`);

export const getDefaultPortalRoute = (role) => {
  const normalizedRole = normalizeRole(role);

  if (isStaffRole(normalizedRole)) return "/admin";
  if (normalizedRole === "customer") return "/customer";
  return "/client";
};

export const resolvePortalUserRole = (role, portalMode = "client") => {
  const normalizedRole = normalizeRole(role);

  if (normalizedRole === "customer") return "customer";
  if (normalizedRole === "client") return "client";
  return portalMode === "customer" ? "customer" : "client";
};

export const canAccessPortalRoute = (portalMode, role) => {
  const normalizedRole = normalizeRole(role);

  if (portalMode === "customer") {
    return normalizedRole === "customer";
  }

  if (portalMode === "client") {
    return !normalizedRole || normalizedRole === "client";
  }

  return false;
};

export const resolvePostLoginRoute = (role, fromPath) => {
  const defaultRoute = getDefaultPortalRoute(role);
  const candidate = typeof fromPath === "string" ? fromPath : "";
  const pathname = stripRouteDecorators(candidate);

  if (!pathname || pathname === "/portal") {
    return defaultRoute;
  }

  if (defaultRoute === "/admin") {
    return isRouteInFamily(pathname, "/admin") ? candidate : defaultRoute;
  }

  if (defaultRoute === "/customer") {
    return isRouteInFamily(pathname, "/customer") ? candidate : defaultRoute;
  }

  return isRouteInFamily(pathname, "/client") ? candidate : defaultRoute;
};

export const canEditStaffMember = (editorRole, targetRole) => {
  const editor = normalizeRole(editorRole);
  const target = normalizeRole(targetRole);

  if (editor === "super-admin") return true;
  if (editor === "owner") return target !== "super-admin";
  if (editor === "admin") return !["super-admin", "owner"].includes(target);
  return false;
};

export const getAssignableStaffRoles = (editorRole) => {
  const editor = normalizeRole(editorRole);

  if (editor === "super-admin") return staffRoles;
  if (editor === "owner") return staffRoles.filter((role) => role !== "super-admin");
  if (editor === "admin") {
    return staffRoles.filter((role) => !["super-admin", "owner"].includes(role));
  }

  return [];
};
