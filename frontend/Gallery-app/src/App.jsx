import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SearchProvider } from "./context/SearchContext";

import LoginPage             from "./pages/LoginPage";
import DashboardPage         from "./pages/DashboardPage";
import AdminUsersPage        from "./pages/AdminUsersPage";
import AdminServicesPage     from "./pages/admin/AdminServicesPage";
import AdminProductsPage     from "./pages/admin/AdminProductsPage";
import AdminGalleryPage      from "./pages/admin/AdminGalleryPage";
import AdminAnalyticsPage    from "./pages/admin/AdminAnalyticsPage";
import AdminEngagementPage   from "./pages/admin/AdminEngagementPage";
import AdminEmailCampaignsPage from "./pages/admin/Adminemailcampaignspage";

import AdminInquiriesPage    from "./pages/admin/AdminInquiriesPage";
import AdminInvitationsPage  from "./pages/admin/AdminInvitationsPage";
import AdminTestimonialsPage from "./pages/admin/AdminTestimonialsPage";
import AdminSurveysPage      from "./pages/admin/AdminSurveysPage";

import PublicLayout     from "./public/PublicLayout";
import HomePage         from "./public/HomePage";
import ProductsPage     from "./public/ProductsPage";
import GalleryPage      from "./public/GalleryPage";
import AboutPage        from "./public/AboutPage";
import ContactPage      from "./public/ContactPage";
import ServicesPage     from "./public/ServicesPage";
import PrivacyPage      from "./public/PrivacyPage";
import ApplyPage        from "./public/ApplyPage";
import InviteAcceptPage from "./public/InviteAcceptPage";
import TestimonialsPage from "./public/TestimonialsPage";
import SurveysPage      from "./public/SurveysPage";



function AdminRoute({ children }) {
  const { user, loading, isAdmin, isSuperAdmin } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin() && !isSuperAdmin()) return <Navigate to="/" replace />;
  return children;
}

function GuestRoute({ children }) {
  const { user, loading, isAdmin, isSuperAdmin } = useAuth();
  if (loading) return null;
  if (user && (isAdmin() || isSuperAdmin())) return <Navigate to="/dashboard" replace />;
  if (user) return <Navigate to="/" replace />;
  return children;
}

function Spinner() {
  return (
    <div style={{
      minHeight: "100vh", display: "flex",
      alignItems: "center", justifyContent: "center", background: "#f9fafb",
    }}>
      <div style={{
        width: 32, height: 32,
        border: "3px solid #1500fc", borderTopColor: "transparent",
        borderRadius: "50%", animation: "spin 0.8s linear infinite",
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}


export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SearchProvider>
          <Routes>

            <Route element={<PublicLayout />}>
              <Route path="/"              element={<HomePage />} />
              <Route path="/services"      element={<ServicesPage />} />
              <Route path="/products"      element={<ProductsPage />} />
              <Route path="/gallery"       element={<GalleryPage />} />
              <Route path="/about"         element={<AboutPage />} />
              <Route path="/contact"       element={<ContactPage />} />
              <Route path="/privacy"       element={<PrivacyPage />} />
              <Route path="/apply"         element={<ApplyPage />} />
              <Route path="/invite/:token" element={<InviteAcceptPage />} />
              <Route path="/testimonials" element={<TestimonialsPage />} />
              <Route path="/surveys"      element={<SurveysPage />} />
            </Route>

            <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />

            <Route path="/dashboard"        element={<AdminRoute><DashboardPage /></AdminRoute>} />
            <Route path="/admin/users"      element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
            <Route path="/admin/services"   element={<AdminRoute><AdminServicesPage /></AdminRoute>} />
            <Route path="/admin/products"   element={<AdminRoute><AdminProductsPage /></AdminRoute>} />
            <Route path="/admin/gallery"    element={<AdminRoute><AdminGalleryPage /></AdminRoute>} />

            <Route path="/admin/analytics"   element={<AdminRoute><AdminAnalyticsPage /></AdminRoute>} />
            <Route path="/admin/engagement"  element={<AdminRoute><AdminEngagementPage /></AdminRoute>} />
            <Route path="/admin/email-campaigns" element={<AdminRoute><AdminEmailCampaignsPage /></AdminRoute>} />

            
            <Route path="/admin/inquiries"   element={<AdminRoute><AdminInquiriesPage /></AdminRoute>} />
            <Route path="/admin/invitations" element={<AdminRoute><AdminInvitationsPage /></AdminRoute>} />

            <Route path="/admin/testimonials" element={<AdminRoute><AdminTestimonialsPage /></AdminRoute>} />
            <Route path="/admin/surveys"      element={<AdminRoute><AdminSurveysPage /></AdminRoute>} />

            <Route path="/admin/categories" element={<Navigate to="/admin/services" replace />} />
            <Route path="*"                 element={<Navigate to="/" replace />} />

          </Routes>
        </SearchProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}