const BRAND_SUFFIX = "Binary Baker";

const adminTitles = {
  "/admin": "Admin Dashboard",
  "/admin/crm": "Admin CRM",
  "/admin/quotes": "Admin Quotes",
  "/admin/billing": "Admin Billing",
  "/admin/payments": "Admin Payments",
  "/admin/leads": "Admin Leads",
  "/admin/projects": "Admin Projects",
  "/admin/management": "Admin Tasks",
  "/admin/resources": "Admin Resources",
  "/admin/clients": "Admin Clients",
  "/admin/access": "Admin Access",
  "/admin/content": "Admin Content",
  "/admin/team": "Admin Team"
};

const clientTitles = {
  "/client": "Client Portal",
  "/client/projects": "Client Projects",
  "/client/quotes": "Client Quotes",
  "/client/payment-plans": "Client Payment Plans",
  "/client/invoices": "Client Invoices",
  "/client/payments": "Client Payments",
  "/client/documents": "Client Documents"
};

const customerTitles = {
  "/customer": "Customer Portal"
};

const staticTitles = {
  "/portal": "Portal Login"
};

function withBrand(value) {
  return value ? `${value} | ${BRAND_SUFFIX}` : BRAND_SUFFIX;
}

export function getInternalPageTitle(pathname) {
  if (staticTitles[pathname]) {
    return withBrand(staticTitles[pathname]);
  }

  if (adminTitles[pathname]) {
    return withBrand(adminTitles[pathname]);
  }

  if (clientTitles[pathname]) {
    return withBrand(clientTitles[pathname]);
  }

  if (customerTitles[pathname]) {
    return withBrand(customerTitles[pathname]);
  }

  if (pathname.startsWith("/admin")) {
    return withBrand("Admin");
  }

  if (pathname.startsWith("/client")) {
    return withBrand("Client Portal");
  }

  if (pathname.startsWith("/customer")) {
    return withBrand("Customer Portal");
  }

  return "";
}
