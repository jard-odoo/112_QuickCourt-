import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Bell, 
  Menu, 
  User, 
 
 
} from "lucide-react";
import { useAuth } from "../context/AuthContex";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "./ThemeToggle";


function Avatar({ src, alt, name }) {
  const [error, setError] = useState(false);
  
  // Get first letter of the name for avatar fallback
  const getInitial = (name) => {
    if (!name) return "U";
    return name.trim().charAt(0).toUpperCase();
  };

  return src && !error ? (
    <motion.img
      whileHover={{ scale: 1.13, boxShadow: "0 0 0 4px rgba(59, 130, 246, 0.3)" }}
      src={src}
      alt={alt}
      className="w-10 h-10 rounded-full object-cover border-2 border-black-500 shadow-lg cursor-pointer transition-all   "
      onError={() => setError(true)}
      draggable="false"
    />
  ) : (
    <motion.div
      
      className="w-10 h-10 rounded-xl bg-green-300 flex items-center justify-center text-white border-2 border-black shadow-lg transition-all font-bold text-lg"
      aria-label={alt}
      tabIndex={0}
    >
      {getInitial(name)}
    </motion.div>
  );
}

function UserMenu({ userId, onLogout }) {
  return (
    <div className="absolute right-0 mt-3 origin-top-right w-56 rounded-xl bg-black/95 border border-white/10 shadow-2xl p-1 backdrop-blur-xl z-50">
      <div className="px-5 py-3 border-b border-white/10 mb-1 flex justify-center">
        <ThemeToggle />
      </div>
      <Link to={`/user/${userId}`} className=" px-5 py-3 rounded-lg hover:bg-white/5 transition-all text-white/90 hover:text-white flex items-center gap-3">
        <User className="w-4 h-4" />
        <span>View Profile</span>
      </Link>
      <Link to="/settings" className=" px-5 py-3 rounded-lg hover:bg-white/5 transition-all text-white/90 hover:text-white flex items-center gap-3">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span>Settings</span>
      </Link>
    </div>
  );
}

export default function Navbar({ unreadCount = 0 }) {
  const { theme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const userMenuRef = useRef(null);

  // Auto-close menus on route change
  useEffect(() => {
    setMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuOpen && !event.target.closest('.user-menu')) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen]);

  return (
    <nav className={
      `fixed w-full z-50 border-b backdrop-blur-2xl shadow-2xl ` +
      (theme === "dark"
        ? "bg-black text-white border-white/10"
        : "bg-white text-black border-black/10")
    }>
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
          
          <span className={theme === "dark" ? "font-extrabold text-2xl tracking-tight text-white" : "font-extrabold text-2xl tracking-tight text-black"}>
            QuickCourt
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className={"hidden md:flex items-center space-x-8 text-sm font-medium " + (theme === "dark" ? "text-white/80" : "text-black/80") }>
          <Link to="/home" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>Home</Link>
          {currentUser && currentUser.role === "user" && (
            <>
              <Link to="/venues" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>Venues</Link>
              <Link to="/mybookings" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>My Bookings</Link>
            </>
          )}
          {currentUser && currentUser.role === "owner" && (
            <>
              <Link to="/owner/dashboard" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>Owner Dashboard</Link>
              <Link to="/owner/facility-management" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>Facility Management</Link>
              <Link to="/owner/court-management" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>Court Management</Link>
              <Link to="/owner/bookings" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>Bookings</Link>
            </>
          )}
          {currentUser && currentUser.role === "admin" && (
            <>
              <Link to="/admin/dashboard" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>Admin Dashboard</Link>
              <Link to="/admin/facility-approval" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>Facility Approval</Link>
              <Link to="/admin/user-management" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>User Management</Link>
              <Link to="/admin/reports" className={theme === "dark" ? "hover:text-white transition" : "hover:text-black transition"}>Reports</Link>
            </>
          )}
        </div>

        {/* Right Side */}
        <div className="flex items-center space-x-4">
          
          {/* Authenticated user menu */}
          {currentUser ? (
            <>
              <div className="relative group">
                <Bell className={theme === "dark" ? "w-6 h-6 cursor-pointer text-white" : "w-6 h-6 cursor-pointer text-black"} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs rounded-full px-1">
                    {unreadCount}
                  </span>
                )}
              </div>
                <div ref={userMenuRef} className="relative">
                  <button
                    className="flex  items-center"
                    aria-haspopup="true"
                    aria-expanded={userMenuOpen}
                    onClick={() => setUserMenuOpen((v) => !v)}
                    tabIndex={0}
                    aria-label="User menu"
                  >
                    <Avatar src={currentUser.profilePic} alt={currentUser.fullName || "User"} name={currentUser.fullName} />
                  </button>
                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -15 }}
                        transition={{ duration: 0.17, ease: "easeIn" }}
                        className="user-menu"
                      >
                        <UserMenu userId={currentUser._id} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
            </>
          ) : (
            // Not authenticated: show Login/Register
            <>
              <Link to="/login" className={theme === "dark" ? "text-sm font-semibold text-white hover:text-white/80 transition" : "text-sm font-semibold text-black hover:text-black/80 transition"}>Login</Link>
              <Link
                to="/signup"
                className={theme === "dark"
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-200"
                  : "bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-200"}
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className={"md:hidden p-2 rounded-xl transition " + (theme === "dark" ? "bg-white/10 hover:bg-white/20" : "bg-black/10 hover:bg-black/20")}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <Menu className={theme === "dark" ? "w-6 h-6 text-white" : "w-6 h-6 text-black"} />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className={"md:hidden flex flex-col items-center py-4 space-y-4 text-sm font-medium backdrop-blur-2xl " + (theme === "dark" ? "bg-black text-white border-white/10" : "bg-white text-black border-black/10") }>
          <Link to="/home" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>Home</Link>
          {currentUser && currentUser.role === "user" && (
            <>
              <Link to="/venues" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>Venues</Link>
              <Link to="/mybookings" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>My Bookings</Link>
            </>
          )}
          {currentUser && currentUser.role === "owner" && (
            <>
              <Link to="/owner/dashboard" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>Owner Dashboard</Link>
              <Link to="/owner/facility-management" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>Facility Management</Link>
              <Link to="/owner/court-management" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>Court Management</Link>
              <Link to="/owner/bookings" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>Bookings</Link>
            </>
          )}
          {currentUser && currentUser.role === "admin" && (
            <>
              <Link to="/admin/dashboard" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>Admin Dashboard</Link>
              <Link to="/admin/facility-approval" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>Facility Approval</Link>
              <Link to="/admin/user-management" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>User Management</Link>
              <Link to="/admin/reports" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>Reports</Link>
            </>
          )}
          {!currentUser && (
            <>
              <Link to="/login" className={theme === "dark" ? "hover:text-white/80 transition" : "hover:text-black/80 transition"}>Login</Link>
              <Link to="/signup" className={theme === "dark" ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-200" : "bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-200"}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
