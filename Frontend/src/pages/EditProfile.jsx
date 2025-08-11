import React, { useState } from "react";
import { useAuth } from "../context/AuthContex";
import { toast } from "react-toastify";
import axios from "../axios";
import { User, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

function Avatar({ src, alt, name }) {
  
  // Get first letter of the name for avatar fallback
  const getInitial = (name) => {
    if (!name) return "U";
    return name.trim().charAt(0).toUpperCase();
  };

  return src ? (
    <img src={src} alt={alt} className="w-24 h-24 rounded-full object-cover border-4 border-gray-200" />
  ) : (
    <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-4xl font-semibold text-gray-600 border-4 border-gray-200">
      {getInitial(name)}
    </div>
  );
}

export default function EditProfile() {
  const { currentUser, updateCurrentUser } = useAuth();
  const [formData, setFormData] = useState({
    fullName: currentUser?.fullName || "",
    email: currentUser?.email || "",
    profilePic: currentUser?.profilePic || "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(formData.profilePic);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;
    setLoading(true);
    try {
      const data = new FormData();
      data.append("avatar", avatarFile);
      const res = await axios.put(`/users/${currentUser._id}/avatar`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      if (res.data.success) {
        setFormData((prev) => ({ ...prev, profilePic: res.data.data.profilePic }));
        updateCurrentUser({ profilePic: res.data.data.profilePic });
        setAvatarPreview(res.data.data.profilePic);
        toast.success("Avatar updated!");
      }
    } catch (err) {
      console.error('Error uploading avatar:', err);
      const errorMessage = err.response?.data?.message || "Failed to upload avatar";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.put(`/users/${currentUser._id}`, {
        fullName: formData.fullName,
        email: formData.email
      });
      
      if (response.data.success) {
        updateCurrentUser({
          fullName: formData.fullName,
          email: formData.email
        });
        toast.success("Profile updated!");
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      const errorMessage = err.response?.data?.message || "Failed to update profile";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pt-20">
      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link
              to="/home"
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Edit Profile
              </h1>
              <p className="text-gray-600">
                Update your personal information
              </p>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <div className="text-center mb-8">
            <Avatar src={avatarPreview} alt={formData.fullName || "User"} name={formData.fullName} />
            <h2 className="text-xl font-semibold text-gray-900 mt-4">
              Profile Picture
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Upload a new profile picture (optional)
            </p>
          </div>

          <div className="space-y-6">
            {/* Avatar Upload */}
            <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-gray-300 rounded-lg">
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                aria-label="Profile picture upload"
              />
              <button
                onClick={handleAvatarUpload}
                className={`px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
                disabled={loading || !avatarFile}
              >
                {loading ? "Uploading..." : "Upload Avatar"}
              </button>
            </div>

            {/* Profile Information Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="pt-4 border-t border-gray-200">
                <button 
                  type="submit" 
                  className={`w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium ${loading ? "opacity-60 cursor-not-allowed" : ""}`} 
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}