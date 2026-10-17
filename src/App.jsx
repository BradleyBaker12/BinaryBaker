import { useEffect, useRef } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { logEvent } from "firebase/analytics";
import About from "./pages/About.jsx";
import AdminAccess from "./pages/AdminAccess.jsx";
import AdminBilling from "./pages/AdminBilling.jsx";
import AdminPayments from "./pages/AdminPayments.jsx";
import AdminCMS from "./pages/AdminCMS.jsx";
import AdminCRM from "./pages/AdminCRM.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminClients from "./pages/AdminClients.jsx";
import AdminLayout from "./pages/AdminLayout.jsx";
import AdminLeads from "./pages/AdminLeads.jsx";
import AdminManagement from "./pages/AdminManagement.jsx";
import AdminPortfolio from "./pages/AdminPortfolio.jsx";
import AdminProjects from "./pages/AdminProjects.jsx";
import AdminQuotes from "./pages/AdminQuotes.jsx";
import AdminResources from "./pages/AdminResources.jsx";
import AdminBlog from "./pages/AdminBlog.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import ClientDashboard from "./pages/ClientDashboard.jsx";
import ClientDocumentsPage from "./pages/client/ClientDocumentsPage.jsx";
import ClientInvoicesPage from "./pages/client/ClientInvoicesPage.jsx";
import ClientPaymentPlansPage from "./pages/client/ClientPaymentPlansPage.jsx";
import ClientPaymentsPage from "./pages/client/ClientPaymentsPage.jsx";
import ClientProjectsPage from "./pages/client/ClientProjectsPage.jsx";
import ClientQuotesPage from "./pages/client/ClientQuotesPage.jsx";
import Blog from "./pages/Blog.jsx";
import BlogPost from "./pages/BlogPost.jsx";
import CustomerDashboard from "./pages/CustomerDashboard.jsx";
import Contact from "./pages/Contact.jsx";
import FreeQuote from "./pages/FreeQuote.jsx";
import Home from "./pages/Home.jsx";
import Newsletter from "./pages/Newsletter.jsx";
import NotFound from "./pages/NotFound.jsx";
import Portfolio from "./pages/Portfolio.jsx";
import Portal from "./pages/Portal.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import TermsAndConditions from "./pages/TermsAndConditions.jsx";
import DesignSystem from "./pages/DesignSystem.jsx";
import SeoStatus from "./pages/SeoStatus.jsx";
import SetupPassword from "./pages/SetupPassword.jsx";
import Services from "./pages/Services.jsx";
import BusinessSystemsPage from "./pages/services/BusinessSystemsPage.jsx";
import EcommerceIntegrationsPage from "./pages/services/EcommerceIntegrationsPage.jsx";
import WebsiteDesignDevelopmentPage from "./pages/services/WebsiteDesignDevelopmentPage.jsx";
import WebsiteMaintenancePage from "./pages/services/WebsiteMaintenancePage.jsx";
import PublicInvoicePage from "./modules/billing/pages/PublicInvoicePage.tsx";
import RequireAuth from "./components/RequireAuth.jsx";
import RequirePortalAccess from "./components/RequirePortalAccess.jsx";
import RequireRole from "./components/RequireRole.jsx";
import { analytics } from "./firebase.js";
import { staffRoles } from "./utils/roles.js";

function FirebaseAnalyticsRouteTracker() {
  const location = useLocation();

  useEffect(() => {
    if (!analytics) {
      return;
    }

    logEvent(analytics, "page_view", {
      page_path: `${location.pathname}${location.search}${location.hash}`,
      page_location: window.location.href,
      page_title: document.title
    });
  }, [location.pathname, location.search, location.hash]);

  return null;
}

function MetaPixelRouteTracker() {
  const location = useLocation();
  const isFirstRoute = useRef(true);

  useEffect(() => {
    if (isFirstRoute.current) {
      isFirstRoute.current = false;
      return;
    }

    if (typeof window.fbq === "function") {
      window.fbq("track", "PageView");
    }
  }, [location.pathname, location.search, location.hash]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <FirebaseAnalyticsRouteTracker />
      <MetaPixelRouteTracker />
      <Routes>
        {/* ── Public marketing routes ─────────────────────────────── */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/website-design-development" element={<WebsiteDesignDevelopmentPage />} />
        <Route path="/services/business-systems" element={<BusinessSystemsPage />} />
        <Route path="/services/ecommerce-integrations" element={<EcommerceIntegrationsPage />} />
        <Route path="/services/website-maintenance" element={<WebsiteMaintenancePage />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/free-quote" element={<FreeQuote />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/newsletter" element={<Newsletter />} />
        <Route path="/seo-status" element={<SeoStatus />} />
        <Route path="/design-system" element={<DesignSystem />} />
        <Route path="/p/invoice/:token" element={<PublicInvoicePage />} />

        {/* ── Auth ────────────────────────────────────────────────── */}
        <Route path="/portal" element={<Portal />} />
        <Route path="/setup-password" element={<SetupPassword />} />

        {/* ── Staff admin (requires org membership) ───────────────── */}
        <Route
          path="/admin"
          element={
            <RequireAuth>
              <RequireRole allowedRoles={staffRoles}>
                <AdminLayout />
              </RequireRole>
            </RequireAuth>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="clients" element={<AdminClients />} />
          <Route path="team" element={<AdminUsers />} />
          <Route path="access" element={<AdminAccess />} />
          <Route path="crm" element={<AdminCRM />} />
          <Route path="quotes" element={<AdminQuotes />} />
          <Route path="billing" element={<AdminBilling />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="content" element={<AdminCMS />} />
          <Route path="portfolio" element={<AdminPortfolio />} />
          <Route path="management" element={<AdminManagement />} />
          <Route path="resources" element={<AdminResources />} />
          <Route path="leads" element={<AdminLeads />} />
          <Route path="blog" element={<AdminBlog />} />
        </Route>

        {/* ── Client portal ───────────────────────────────────────── */}
        <Route
          path="/client"
          element={
            <RequireAuth>
              <RequirePortalAccess mode="client">
                <ClientDashboard />
              </RequirePortalAccess>
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="projects" replace />} />
          <Route path="projects" element={<ClientProjectsPage />} />
          <Route path="quotes" element={<ClientQuotesPage />} />
          <Route path="payment-plans" element={<ClientPaymentPlansPage />} />
          <Route path="invoices" element={<ClientInvoicesPage />} />
          <Route path="payments" element={<ClientPaymentsPage />} />
          <Route path="documents" element={<ClientDocumentsPage />} />
        </Route>

        {/* ── Customer portal ─────────────────────────────────────── */}
        <Route
          path="/customer"
          element={
            <RequireAuth>
              <RequirePortalAccess mode="customer">
                <CustomerDashboard />
              </RequirePortalAccess>
            </RequireAuth>
          }
        />

        {/* ── Fallback ────────────────────────────────────────────── */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
