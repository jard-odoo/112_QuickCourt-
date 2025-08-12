import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Navbar from "./Components/Navbar";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import Settings from "./pages/Settings";
import ChangePassword from "./pages/ChangePassword";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./Components/ProtectedRoute";
import ErrorBoundary from "./Components/ErrorBoundary";
import { useAuth } from "./context/AuthContex";
import Documentation from "./pages/Documentation";
import Venues from "./pages/Venues";
import VenuePostingForm from "./Components/VenuePostingForm";
// New pages
import VenueDetailPage from "./Components/VenueDetailPage";
import BookingPage from "./Components/BookingPage";
import MyBookings from "./pages/MyBookings";
import OwnerDashboard from "./pages/OwnerDashboard";
import FacilityManagement from "./pages/FacilityManagement";
import CourtManagement from "./pages/CourtManagement";
import TimeSlotManagement from "./pages/TimeSlotManagement";
import OwnerBookings from "./pages/OwnerBookings";
import AdminDashboard from "./pages/AdminDashboard";
import FacilityApproval from "./pages/FacilityApproval";
import UserManagement from "./pages/UserManagement";
import Reports from "./pages/Reports";
import AdminProfile from "./pages/AdminProfile";
import React from "react";

function GlobalSpinner() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
      <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}

function App() {
  const { currentUser, authLoading } = useAuth();
  const location = useLocation();

  // Pages where we don't want the main Navbar (only LandingNavbar should appear)
  const pagesWithoutNavbar = ["/", "/login", "/signup", "/test", "/Documentation"];

  return (
    <ErrorBoundary fallback={<div className="flex items-center justify-center min-h-screen text-red-600 text-xl">Something went wrong. Please refresh the page.</div>}>
      {authLoading && <GlobalSpinner />}
      {!pagesWithoutNavbar.includes(location.pathname) && <Navbar />}

      <Routes>
        {/* Public Routes - Standalone pages */}
        <Route
          path="/"
          element={
            !authLoading && currentUser ? (
              <Navigate to="/home" replace />
            ) : (
              <Landing />
            )
          }
        />
        <Route
          path="/login"
          element={
            !authLoading && currentUser ? (
              <Navigate to="/home" replace />
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/signup"
          element={
            !authLoading && currentUser ? (
              <Navigate to="/home" replace />
            ) : (
              <Signup />
            )
          }
        />
        <Route path="/Documentation" element={<Documentation />} />
        <Route path="/venues" element={<Venues />} />
        <Route path="/venue/:venueId" element={<VenueDetailPage />} />
        <Route path="/post-venue" element={<ProtectedRoute><VenuePostingForm /></ProtectedRoute>} />
      <Route path="/booking/:venueId/:courtId?" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
   <Route path="/mybookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />

        {/* Protected Routes */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/:userId"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/edit-profile"
          element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/change-password"
          element={
            <ProtectedRoute>
              <ChangePassword />
            </ProtectedRoute>
          }
        />
        {/* Owner Routes */}
        <Route path="/owner/dashboard" element={<ProtectedRoute><OwnerDashboard /></ProtectedRoute>} />
        <Route path="/owner/facility-management" element={<ProtectedRoute><FacilityManagement /></ProtectedRoute>} />
        <Route path="/owner/court-management" element={<ProtectedRoute><CourtManagement /></ProtectedRoute>} />
        <Route path="/owner/timeslot-management" element={<ProtectedRoute><TimeSlotManagement /></ProtectedRoute>} />
        <Route path="/owner/bookings" element={<ProtectedRoute><OwnerBookings /></ProtectedRoute>} />
        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/facility-approval" element={<ProtectedRoute><FacilityApproval /></ProtectedRoute>} />
        <Route path="/admin/user-management" element={<ProtectedRoute><UserManagement /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute><AdminProfile /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
