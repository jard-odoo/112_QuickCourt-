import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get("/api/v1/admin/dashboard/stats");
        setStats(res.data.data);
        const analyticsRes = await axios.get("/api/v1/admin/analytics/sports");
        setAnalytics(analyticsRes.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-gray-200 text-lg">
        Loading dashboard...
      </div>
    );
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-red-400 text-lg">
        {error}
      </div>
    );

  return (
    <div className="bg-black min-h-screen flex flex-col text-white font-sans">
      {/* HEADER */}
      <header className="w-full px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
       
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-grow px-6 md:px-10 py-10 max-w-6xl mx-auto w-full space-y-12">
        {stats ? (
          <>
            {/* Stats Cards */}
            <section>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { label: "Total Users", value: stats.totalUsers },
                  { label: "Facility Owners", value: stats.totalOwners },
                  { label: "Total Bookings", value: stats.totalBookings },
                  { label: "Active Courts", value: stats.totalActiveCourts },
                ].map(({ label, value }, idx) => (
                  <div
                    key={idx}
                    className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 text-center shadow-lg hover:shadow-2xl transition-all"
                  >
                    <div className="text-4xl font-extrabold text-white">{value}</div>
                    <div className="text-gray-300 mt-2 text-sm uppercase tracking-wide">
                      {label}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Trends */}
            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-200">
                Booking Activity & Trends
              </h2>
              <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 text-gray-300 italic shadow-lg min-h-[200px] flex items-center justify-center">
                (Charts Placeholder)
              </div>
            </section>

            {/* Analytics */}
            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-200">
                Most Active Sports
              </h2>
              <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg">
                {analytics && analytics.length > 0 ? (
                  <ul className="divide-y divide-white/10">
                    {analytics.map((sport, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between py-3"
                      >
                        <span className="text-gray-300">{sport.name}</span>
                        <span className="text-white font-semibold">
                          {sport.count} bookings
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-gray-400 text-center">
                    No analytics data.
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          <div className="text-gray-400">No dashboard data available.</div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="w-full px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20">
        <div className="max-w-6xl mx-auto text-center text-gray-400 text-sm">
          © {new Date().getFullYear()} Your Company. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
