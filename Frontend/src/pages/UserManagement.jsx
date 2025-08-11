import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError("");
      try {
        const resUsers = await axios.get("/api/v1/admin/users");
        setUsers(resUsers.data.data.users || []);

        const resOwners = await axios.get("/api/v1/admin/owners");
        setOwners(resOwners.data.data.owners || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load users");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filterData = (data) =>
    data.filter(
      (item) =>
        item.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        item.email?.toLowerCase().includes(search.toLowerCase())
    );

  if (loading)
    return (
      <div className="bg-gray-950 min-h-screen flex flex-col items-center justify-center text-gray-300">
        <div className="w-10 h-10 border-4 border-gray-600 border-t-indigo-500 rounded-full animate-spin mb-3"></div>
        Loading users...
      </div>
    );

  if (error)
    return (
      <div className="bg-gray-950 min-h-screen flex items-center justify-center text-red-400 px-4 text-center">
        {error}
      </div>
    );

  return (
    <div className="bg-gray-950 min-h-screen text-white flex flex-col">
      {/* Header */}
      <header className="w-full px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <h1 className="max-w-6xl mx-auto text-4xl font-bold">User Management</h1>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-6xl mx-auto w-full px-6 md:px-10 py-10 space-y-10">
        {/* Search Bar */}
        <input
          type="text"
          placeholder="Search users or owners..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md px-4 py-2 rounded-lg bg-gray-900 border border-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none mb-6"
        />

        {/* Users Section */}
        <Section title="Users">
          {filterData(users).length ? (
            <CardGrid
              data={filterData(users)}
              roleColor="text-indigo-400"
              borderColor="border-indigo-500"
            />
          ) : (
            <EmptyState message="No users found." />
          )}
        </Section>

        {/* Owners Section */}
        <Section title="Facility Owners">
          {filterData(owners).length ? (
            <CardGrid
              data={filterData(owners)}
              roleColor="text-green-400"
              borderColor="border-green-400"
            />
          ) : (
            <EmptyState message="No owners found." />
          )}
        </Section>
      </main>
    </div>
  );
}

/* Reusable Components */
function Section({ title, children }) {
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold text-gray-300">{title}</h2>
      {children}
    </section>
  );
}

function CardGrid({ data, roleColor, borderColor }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.map((item) => (
        <div
          key={item._id}
          className="bg-gray-900 rounded-lg p-6 shadow hover:shadow-xl transition-transform hover:-translate-y-1 border border-gray-800"
        >
          <div className="flex items-center space-x-4 mb-3">
            <img
              src={item.profilePic || "https://via.placeholder.com/48"}
              alt={item.fullName}
              className={`w-12 h-12 rounded-full object-cover border-2 ${borderColor}`}
            />
            <div>
              <h3 className="text-lg font-medium">{item.fullName || "-"}</h3>
              <p className="text-sm text-gray-400 truncate max-w-xs">{item.email}</p>
            </div>
          </div>
          <div className={`text-sm font-medium capitalize ${roleColor}`}>
            Role: {item.role}
          </div>
          <div className="mt-2 text-xs text-gray-500">
            Joined: {new Date(item.createdAt).toLocaleDateString()}
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ message }) {
  return <p className="text-gray-500 text-center py-10">{message}</p>;
}
