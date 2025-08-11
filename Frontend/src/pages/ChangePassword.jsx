import React, { useState } from "react";
import axios from "../axios";
import { toast } from "react-toastify";

export default function ChangePassword() {
  const [formData, setFormData] = useState({ oldPassword: "", newPassword: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put("/users/change-password", formData);
      toast.success("Password changed successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-16 p-8 bg-white dark:bg-zinc-900 rounded-2xl shadow-lg">
      <h2 className="text-3xl font-bold mb-4">Change Password</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="oldPassword"
          type="password"
          value={formData.oldPassword}
          onChange={handleChange}
          placeholder="Old Password"
          className="w-full px-4 py-2 border rounded"
        />
        <input
          name="newPassword"
          type="password"
          value={formData.newPassword}
          onChange={handleChange}
          placeholder="New Password"
          className="w-full px-4 py-2 border rounded"
        />
        <button type="submit" className={`bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition ${loading ? "opacity-60 cursor-not-allowed" : ""}`} disabled={loading}>
          {loading ? "Changing..." : "Change Password"}
        </button>
      </form>
    </div>
  );
} 