import React from "react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../Components/ThemeToggle";
import { useAuth } from "../context/AuthContex";
import { Link } from "react-router-dom";

function Spinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}

export default function Home() {
  const { theme } = useTheme();
  const { currentUser, authLoading } = useAuth();

  if (authLoading) return <Spinner />;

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
        <div className="space-y-4 mb-8">
          <Link to="/owner/dashboard" className="block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">View KPIs & Calendar</Link>
          <Link to="/owner/facility-management" className="block bg-yellow-500 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">Facility Management</Link>
          <Link to="/owner/court-management" className="block bg-green-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">Court Management</Link>
          <Link to="/owner/timeslot-management" className="block bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">Time Slot Management</Link>
          <Link to="/owner/bookings" className="block bg-red-600 text-white px-6 py-3 rounded-lg font-semibold text-lg text-center">View Bookings</Link>
        </div>
        <AddVenueSection />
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

// --- AddVenueSection for Owners ---
import { useState } from "react";
import axios from "../axios";
import { toast } from "react-toastify";

function AddVenueSection() {
  const [form, setForm] = useState({ name: "", address: "", description: "" });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      // 1. Create venue
      const res = await axios.post("/api/v1/venue", form);
      const venueId = res.data.data._id;
      // 2. Upload image if present
      if (imageFile) {
        const data = new FormData();
        data.append("image", imageFile);
        await axios.post(`/api/v1/venue/${venueId}/images`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      toast.success("Venue submitted for approval!");
      setForm({ name: "", address: "", description: "" });
      setImageFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add venue");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-gray-700 rounded-xl p-6 mt-8 shadow-lg">
      <h2 className="text-xl font-bold mb-4">Add New Venue</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input name="name" value={form.name} onChange={handleChange} placeholder="Venue Name" className="w-full border p-2 rounded" required />
        <input name="address" value={form.address} onChange={handleChange} placeholder="Address" className="w-full border p-2 rounded" required />
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="w-full border p-2 rounded" />
        <input type="file" onChange={handleImageChange} accept="image/*" className="w-full" />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded" disabled={uploading}>{uploading ? "Submitting..." : "Add Venue"}</button>
      </form>
    </div>
  );
}
