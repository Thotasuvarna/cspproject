import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';

import HomePage from './pages/public/HomePage';
import PassengerPortalPage from './pages/public/PassengerPortalPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import DashboardOverviewPage from './pages/admin/DashboardOverviewPage';
import BusManagementPage from './pages/admin/BusManagementPage';
import MaintenanceManagementPage from './pages/admin/MaintenanceManagementPage';
import RouteManagementPage from './pages/admin/RouteManagementPage';
import TimetableManagementPage from './pages/admin/TimetableManagementPage';
import BreakdownManagementPage from './pages/admin/BreakdownManagementPage';
import ComplaintManagementPage from './pages/admin/ComplaintManagementPage';
import FeedbackManagementPage from './pages/admin/FeedbackManagementPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';
import SettingsPage from './pages/admin/SettingsPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Passenger Interface */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/passenger" element={<PassengerPortalPage />} />
          </Route>

          {/* Admin Login */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Admin / Depot Dashboard */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverviewPage />} />
            <Route path="buses" element={<BusManagementPage />} />
            <Route path="maintenance" element={<MaintenanceManagementPage />} />
            <Route path="routes" element={<RouteManagementPage />} />
            <Route path="timetables" element={<TimetableManagementPage />} />
            <Route path="breakdowns" element={<BreakdownManagementPage />} />
            <Route path="complaints" element={<ComplaintManagementPage />} />
            <Route path="feedback" element={<FeedbackManagementPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={3500}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="colored"
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
