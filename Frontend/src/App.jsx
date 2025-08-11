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

function App() {
  const { currentUser, authLoading } = useAuth();
  const location = useLocation();

  // Pages where we don't want the main Navbar (only LandingNavbar should appear)
  const pagesWithoutNavbar = ["/", "/login", "/signup", "/test", "/Documentation"];

  return (
    <ErrorBoundary>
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
        <Route path="/venues" element={<Venues/>} />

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
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
