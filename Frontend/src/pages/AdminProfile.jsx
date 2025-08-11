import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function AdminProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ fullName: "", email: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get("/api/v1/user/me");
        setProfile(res.data.data);
        setForm({
          fullName: res.data.data.fullName,
          email: res.data.data.email,
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(`/api/v1/user/${profile._id}`, form);
      window.location.reload();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-gray-200">
        Loading profile...
      </div>
    );
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-red-400">
        {error}
      </div>
    );
  if (!profile)
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-gray-300">
        Profile not found.
      </div>
    );

  return (
    <div className="bg-black min-h-screen flex flex-col text-white font-sans">
      {/* HEADER */}
      <header className="w-full px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-wide">👤 Admin Profile</h1>
          <nav className="space-x-6 text-gray-300">
            <a href="/dashboard" className="hover:text-white transition">
              Dashboard
            </a>
            <a href="/settings" className="hover:text-white transition">
              Settings
            </a>
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-grow px-6 md:px-10 py-10 max-w-4xl mx-auto w-full">
        <section className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-semibold mb-6">Edit Profile</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm mb-1 text-gray-300">
                Full Name
              </label>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Enter full name"
                className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-white/50"
                required
              />
            </div>

            <div>
              <label className="block text-sm mb-1 text-gray-300">Email</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email"
                className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-white/50"
                required
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="bg-white/10 border border-white/30 hover:bg-white/20 transition px-6 py-2 rounded-lg font-semibold shadow-md w-full sm:w-auto disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="w-full px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20">
        <div className="max-w-4xl mx-auto text-center text-gray-400 text-sm">
          © {new Date().getFullYear()} Your Company. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
