import React, { useState } from "react";
import axios from "../axios";
import { toast } from "react-toastify";

export default function ChangePassword() {
  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
  });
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
      setFormData({ oldPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      {/* HEADER */}
      <header className="px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-4xl mx-auto text-2xl font-bold">
          🔒 Change Password
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-grow px-6 md:px-10 py-10 max-w-4xl mx-auto w-full">
        <form
          onSubmit={handleSubmit}
          className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg space-y-5"
        >
          <div>
            <label className="block mb-2 text-gray-300">Old Password</label>
            <input
              type="password"
              name="oldPassword"
              value={formData.oldPassword}
              onChange={handleChange}
              className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              required
            />
          </div>
          <div>
            <label className="block mb-2 text-gray-300">New Password</label>
            <input
              type="password"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-white/10 border border-white/30 hover:bg-white/20 transition px-6 py-2 rounded-lg w-full md:w-auto disabled:opacity-50"
          >
            {loading ? "Saving..." : "Update Password"}
          </button>
        </form>
      </main>

      {/* FOOTER */}
      <footer className="px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} QuickCourt. All rights reserved.
      </footer>
    </div>
  );
}
