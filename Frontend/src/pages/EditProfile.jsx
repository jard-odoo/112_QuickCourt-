import React, { useState } from "react";
import { useAuth } from "../context/AuthContex";
import { toast } from "react-toastify";
import axios from "../axios";

export default function EditProfile() {
  const { currentUser } = useAuth();
  const [form, setForm] = useState({
    fullName: currentUser?.fullName || "",
    email: currentUser?.email || "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(`/api/v1/user/${currentUser._id}`, form);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async () => {
    if (!imageFile) return;
    const formData = new FormData();
    formData.append("avatar", imageFile);
    try {
      await axios.post(`/api/v1/user/${currentUser._id}/avatar`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Profile picture updated!");
    } catch {
      toast.error("Failed to upload image");
    }
  };

  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      <header className="px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-4xl mx-auto text-2xl font-bold">
          👤 Edit Profile
        </div>
      </header>

      <main className="flex-grow px-6 md:px-10 py-10 max-w-4xl mx-auto w-full">
        <form
          onSubmit={handleSubmit}
          className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg space-y-5"
        >
          <div>
            <label className="block text-gray-300 mb-2">Full Name</label>
            <input
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              required
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-2">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              required
            />
          </div>
          <div>
            <label className="block text-gray-300 mb-2">Profile Picture</label>
            <input
              type="file"
              onChange={(e) => setImageFile(e.target.files[0])}
              className="block w-full text-gray-300"
            />
            <button
              type="button"
              onClick={handleImageUpload}
              className="mt-2 bg-white/10 border border-white/30 hover:bg-white/20 px-4 py-2 rounded-lg"
            >
              Upload
            </button>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-white/10 border border-white/30 hover:bg-white/20 px-6 py-2 rounded-lg w-full md:w-auto"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </main>

      <footer className="px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} QuickCourt. All rights reserved.
      </footer>
    </div>
  );
}
