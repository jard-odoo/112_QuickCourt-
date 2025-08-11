import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError("");
      try {
        const resUsers = await axios.get("/api/v1/admin/users");
        setUsers(resUsers.data.data || []);
        const resOwners = await axios.get("/api/v1/admin/owners");
        setOwners(resOwners.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load users");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // Ban/unban and booking history actions would require additional backend endpoints

  if (loading) return <div className="p-8 text-center">Loading users...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">User Management</h1>
      <h2 className="text-lg font-semibold mb-2">Users</h2>
      <div className="space-y-2 mb-6">
        {users.map((u) => (
          <div key={u._id} className="border rounded p-2 flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <span className="font-bold">{u.fullName}</span> ({u.email})
            </div>
            <div className="text-sm text-gray-500">Role: {u.role}</div>
          </div>
        ))}
      </div>
      <h2 className="text-lg font-semibold mb-2">Facility Owners</h2>
      <div className="space-y-2">
        {owners.map((o) => (
          <div key={o._id} className="border rounded p-2 flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <span className="font-bold">{o.fullName}</span> ({o.email})
            </div>
            <div className="text-sm text-gray-500">Role: {o.role}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
