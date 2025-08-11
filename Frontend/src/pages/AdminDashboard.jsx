import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const statsRes = await axios.get("/api/v1/admin/dashboard/stats");
        setStats(statsRes.data.data);

        const analyticsRes = await axios.get("/api/v1/admin/analytics/sports");
        setAnalytics(analyticsRes.data.data);

        const usersRes = await axios.get("/api/v1/admin/users");
        setUsers(usersRes.data.data.users);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-gray-200 text-lg">
        Loading dashboard...
      </div>
    );
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-red-400 text-lg px-4 text-center">
        {error}
      </div>
    );

  return (
    <div className="bg-black min-h-screen flex flex-col text-white font-sans">
      {/* HEADER */}
      <header className="w-full px-8 py-6 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md flex items-center justify-between">
        <h1 className="text-3xl font-extrabold tracking-wide">Admin Dashboard</h1>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-grow px-6 md:px-12 py-10 max-w-7xl mx-auto w-full space-y-14">
        {/* USERS - at top */}
        <section>
          <h2 className="text-3xl font-semibold mb-6 text-gray-200">All Users</h2>
          <div className="bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl p-8 shadow-xl max-h-[480px] overflow-y-auto">
            {users.length > 0 ? (
              <table className="w-full table-auto text-left text-white">
                <thead>
                  <tr className="border-b border-white/20">
                    <th className="p-3 text-gray-300 uppercase tracking-wide">Name</th>
                    <th className="p-3 text-gray-300 uppercase tracking-wide">Email</th>
                    <th className="p-3 text-gray-300 uppercase tracking-wide">Role</th>
                    <th className="p-3 text-gray-300 uppercase tracking-wide">Created At</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user._id}
                      className="hover:bg-white/10 transition-colors duration-200 cursor-pointer"
                      title={user.email}
                    >
                      <td className="border-b border-white/10 p-3">{user.fullName || "-"}</td>
                      <td className="border-b border-white/10 p-3 truncate max-w-xs">{user.email}</td>
                      <td className="border-b border-white/10 p-3 capitalize">{user.role || "User"}</td>
                      <td className="border-b border-white/10 p-3">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-gray-400 text-center py-20 text-lg">
                No users found.
              </div>
            )}
          </div>
        </section>

        {/* Stats Cards */}
        <section>
          <h2 className="text-3xl font-semibold mb-6 text-gray-200">Statistics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: "Total Users", value: stats?.totalUsers },
              { label: "Facility Owners", value: stats?.totalOwners },
              { label: "Total Bookings", value: stats?.totalBookings },
              { label: "Active Courts", value: stats?.totalActiveCourts },
            ].map(({ label, value }, idx) => (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 text-center shadow-lg hover:shadow-2xl transition-all cursor-default select-none"
              >
                <div className="text-5xl font-extrabold text-white">{value ?? "-"}</div>
                <div className="text-gray-300 mt-3 text-sm uppercase tracking-wider font-medium">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Trends */}
        <section>
          <h2 className="text-3xl font-semibold mb-6 text-gray-200">Booking Activity & Trends</h2>
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-10 text-gray-300 italic shadow-lg min-h-[220px] flex items-center justify-center select-none">
            (Charts Placeholder)
          </div>
        </section>

        {/* Analytics */}
        <section>
          <h2 className="text-3xl font-semibold mb-6 text-gray-200">Most Active Sports</h2>
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 shadow-lg">
            {analytics && analytics.length > 0 ? (
              <ul className="divide-y divide-white/20">
                {analytics.map((sport, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between py-4 px-2 hover:bg-white/10 rounded-md transition-colors cursor-default"
                  >
                    <span className="text-gray-300 font-medium">{sport.name}</span>
                    <span className="text-white font-semibold">{sport.count} bookings</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-gray-400 text-center py-16 select-none">
                No analytics data.
              </div>
            )}
          </div>
        </section>
      </main>

      
    </div>
  );
}
