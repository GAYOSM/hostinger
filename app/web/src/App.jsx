import React from "react";
import { Route, Routes, BrowserRouter as Router } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext.jsx";
import { Toaster } from "@/components/ui/sonner";
import ScrollToTop from "@/components/ScrollToTop.jsx";
import Header from "@/components/header.jsx";
import ProtectedRoute from "@/components/ProtectedRoute.jsx";
import HomePage from "@/pages/HomePage.jsx";
import LoginPage from "@/pages/LoginPage.jsx";
import SignupPage from "@/pages/SignupPage.jsx";
import StaffDashboard from "@/pages/StaffDashboard.jsx";
import AttendancePage from "@/pages/AttendancePage.jsx";
import StudentsPage from "@/pages/StudentsPage.jsx";
import ParentDashboard from "@/pages/ParentDashboard.jsx";
import ProfilePage from "@/pages/ProfilePage.jsx";
import NotFoundPage from "@/pages/NotFoundPage.jsx";
import SubjectsManager from "@/pages/SubjectsManager.jsx";
import MarksEntryPage from "@/pages/MarksEntryPage.jsx";
import MarksDashboard from "@/pages/MarksDashboard.jsx";
import ReportsPage from "@/pages/ReportsPage.jsx";
import AnalyticsDashboard from "@/pages/AnalyticsDashboard.jsx";
import NotificationHistory from "@/pages/NotificationHistory.jsx";
import NotificationPreferences from "@/pages/NotificationPreferences.jsx";
import BulkSmsPage from "@/pages/BulkSmsPage.jsx";
import NotificationDashboard from "@/pages/NotificationDashboard.jsx";
import NotificationSettings from "@/pages/NotificationSettings.jsx";
import AuditLog from "@/pages/AuditLog.jsx";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Header />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<SignupPage />} />

          <Route
            path="/staff-dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin", "hod", "staff"]}>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/attendance"
            element={
              <ProtectedRoute allowedRoles={["admin", "hod", "staff"]}>
                <AttendancePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/students"
            element={
              <ProtectedRoute allowedRoles={["admin", "hod", "staff"]}>
                <StudentsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/subjects"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <SubjectsManager />
              </ProtectedRoute>
            }
          />

          <Route
            path="/marks"
            element={
              <ProtectedRoute allowedRoles={["admin", "hod", "staff"]}>
                <MarksEntryPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/marks-dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin", "hod", "staff"]}>
                <MarksDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports"
            element={
              <ProtectedRoute
                allowedRoles={["admin", "hod", "staff", "parent"]}
              >
                <ReportsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/analytics"
            element={
              <ProtectedRoute allowedRoles={["admin", "hod", "staff"]}>
                <AnalyticsDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notifications/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin", "hod", "staff"]}>
                <NotificationDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notifications"
            element={
              <ProtectedRoute allowedRoles={["admin", "hod", "staff"]}>
                <NotificationHistory />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notifications/bulk-sms"
            element={
              <ProtectedRoute allowedRoles={["admin", "hod", "staff"]}>
                <BulkSmsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notifications/settings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <NotificationSettings />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notifications/audit-log"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AuditLog />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notifications/preferences"
            element={
              <ProtectedRoute
                allowedRoles={["admin", "hod", "staff", "parent"]}
              >
                <NotificationPreferences />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent-dashboard"
            element={
              <ProtectedRoute allowedRoles={["parent"]}>
                <ParentDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Toaster />
      </Router>
    </AuthProvider>
  );
}

export default App;
