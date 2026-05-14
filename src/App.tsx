import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Sales from "./pages/Sales";
import Dining from "./pages/Dining";
import Items from "./pages/Items";
import Inventory from "./pages/Inventory";
import Customers from "./pages/Customers";
import Employees from "./pages/Employees";
import SettingsPage from "./pages/Settings";
import AuthPage from "./components/AuthPage";
import { useAuth } from "./context/AuthContext";
import LandingPage from "./pages/LandingPage";
import AdminLayout from "./admin/components/AdminLayout";
import AdminDashboard from "./admin/pages/AdminDashboard";
import RestaurantsPage from "./admin/pages/RestaurantsPage";
import DeliveryPartnersPage from "./admin/pages/DeliveryPartnersPage";
import OrdersPage from "./admin/pages/OrdersPage";
import CustomersPage from "./admin/pages/CustomersPage";
import ReportsPage from "./admin/pages/ReportsPage";
import EarningsPage from "./admin/pages/EarningsPage";
import SettingsAdminPage from "./admin/pages/SettingsPage";
import SupportPage from "./admin/pages/SupportPage";
import RiderOnboardingPage from "./pages/RiderOnboardingPage";

const App: React.FC = () => {
  const { isLoggedIn, user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isLoggedIn ? <Navigate to="/dashboard" replace /> : <AuthPage />
        }
      />

      <Route path="/" element={<LandingPage />} />

      {/* POS / Restaurant Admin Routes */}
      <Route
        element={
          isLoggedIn ? <DashboardLayout /> : <Navigate to="/login" replace />
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/dining" element={<Dining />} />
        <Route path="/items" element={<Items />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      {/* Super Admin Routes */}
      <Route
        element={
          isLoggedIn && user?.role === 'super_admin' ? <AdminLayout /> : <Navigate to="/login" replace />
        }
      >
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/restaurants" element={<RestaurantsPage />} />
        <Route path="/admin/riders" element={<DeliveryPartnersPage />} />
        <Route path="/admin/orders" element={<OrdersPage />} />
        <Route path="/admin/customers" element={<CustomersPage />} />
        <Route path="/admin/reports" element={<ReportsPage />} />
        <Route path="/admin/earnings" element={<EarningsPage />} />
        <Route path="/admin/settings" element={<SettingsAdminPage />} />
        <Route path="/admin/support" element={<SupportPage />} />
      </Route>

      <Route path="/rider-onboarding" element={<RiderOnboardingPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;
