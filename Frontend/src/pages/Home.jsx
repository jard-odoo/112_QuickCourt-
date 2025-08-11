import React from "react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../Components/ThemeToggle";
import { useAuth } from "../context/AuthContex";
import { Link } from "react-router-dom";

export default function Home() {
  const { theme } = useTheme();
  const { currentUser } = useAuth();

  let content;
  if (!currentUser) {
    content = (
      <div className="text-center py-20">
        <h1 className="text-3xl font-bold mb-4">Welcome to QuickCourt!</h1>
        <p>Please log in to access your dashboard.</p>
      </div>
    );
  } else if (currentUser.role === "admin") {
    content = (
      <div className="max-w-2xl mx-auto py-16">
        <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
        <div className="space-y-4">
          <Link to="/admin/dashboard" className="block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">View Global Stats</Link>
          <Link to="/admin/facility-approval" className="block bg-yellow-500 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">Facility Approval</Link>
          <Link to="/admin/user-management" className="block bg-green-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">User Management</Link>
          <Link to="/admin/reports" className="block bg-red-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">Reports & Moderation</Link>
          <Link to="/admin/profile" className="block bg-gray-800 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">Admin Profile</Link>
        </div>
      </div>
    );
  } else if (currentUser.role === "owner") {
    content = (
      <div className="max-w-2xl mx-auto py-16">
        <h1 className="text-3xl font-bold mb-6">Owner Dashboard</h1>
        <div className="space-y-4">
          <Link to="/owner/dashboard" className="block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">View KPIs & Calendar</Link>
          <Link to="/owner/facility-management" className="block bg-yellow-500 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">Facility Management</Link>
          <Link to="/owner/court-management" className="block bg-green-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">Court Management</Link>
          <Link to="/owner/timeslot-management" className="block bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">Time Slot Management</Link>
          <Link to="/owner/bookings" className="block bg-red-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">View Bookings</Link>
        </div>
      </div>
    );
  } else {
    // Default: user
    content = (
      <div className="max-w-2xl mx-auto py-16">
        <h1 className="text-3xl font-bold mb-6">Welcome, {currentUser.fullName || "User"}!</h1>
        <div className="space-y-4">
          <Link to="/venues" className="block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">Browse Venues</Link>
          <Link to="/mybookings" className="block bg-green-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">My Bookings</Link>
          <Link to={`/user/${currentUser._id}`} className="block bg-gray-800 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">My Profile</Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        theme === "dark"
          ? "bg-black text-white min-h-screen"
          : "bg-white text-black min-h-screen"
      }
    >
      <div className="flex justify-end p-4">
        <ThemeToggle />
      </div>
      {content}
    </div>
  );
}
