import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function OwnerDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get("/api/v1/owner/dashboard");
        setStats(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-5xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-4">Owner Dashboard</h1>
      {stats ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-blue-100 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold">{stats.totalBookings}</div>
              <div>Total Bookings</div>
            </div>
            <div className="bg-green-100 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold">{stats.activeCourts}</div>
              <div>Active Courts</div>
            </div>
            <div className="bg-yellow-100 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold">₹{stats.earnings}</div>
              <div>Earnings</div>
            </div>
            <div className="bg-purple-100 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold">{stats.venues}</div>
              <div>Venues</div>
            </div>
          </div>
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2">Booking Calendar</h2>
            <div className="bg-white border rounded-lg p-4">(Calendar Placeholder)</div>
          </div>
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2">Booking Trends</h2>
            <div className="bg-white border rounded-lg p-4">(Charts Placeholder)</div>
          </div>
        </>
      ) : (
        <div>No dashboard data available.</div>
      )}
    </div>
  );
}
