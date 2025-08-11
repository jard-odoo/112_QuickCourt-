import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContex";
import { ArrowLeft, User, Mail, Shield, LogOut, Camera, Save } from "lucide-react";
import axios from "../axios";
import { toast } from "react-toastify";

function Avatar({ src, alt, name, size = "large" }) {
  const [error, setError] = useState(false);
  
  // Get first letter of the name for avatar fallback
  const getInitial = (name) => {
    if (!name) return "U";
    return name.trim().charAt(0).toUpperCase();
  };

  const sizeClasses = {
    small: "w-10 h-10 text-lg",
    medium: "w-16 h-16 text-xl",
    large: "w-24 h-24 text-2xl",
    xlarge: "w-32 h-32 text-4xl"
  };

  return src && !error ? (
    <img
      src={src}
      alt={alt}
      className={`${sizeClasses[size]} rounded-full object-cover border-4 border-gray-200`}
      onError={() => setError(true)}
      draggable="false"
    />
  ) : (
    <div
      className={`${sizeClasses[size]} rounded-full bg-gray-200 flex items-center justify-center text-gray-600 border-4 border-gray-200 font-semibold`}
      aria-label={alt}
    >
      {getInitial(name)}
    </div>
  );
}

function LogoutModal({ isOpen, onClose, onConfirm }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
            <LogOut className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Logout</h3>
            <p className="text-sm text-gray-600">Are you sure you want to logout?</p>
          </div>
        </div>
        
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Settings() {
  const { currentUser, logout, updateCurrentUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [activeSection, setActiveSection] = useState('profile');
  const [formData, setFormData] = useState({
    fullName: currentUser?.fullName || "",
    email: currentUser?.email || ""
  });
  const [profilePic, setProfilePic] = useState(currentUser?.profilePic || "");
  const [isLoading, setIsLoading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Update user information
      const response = await axios.put(`/users/${currentUser._id}`, {
        fullName: formData.fullName,
        email: formData.email
      });
      
      // Update the current user in context
      if (response.data.success) {
        updateCurrentUser({
          fullName: formData.fullName,
          email: formData.email
        });
        
        // Update the profile picture if it was changed
        if (profilePic !== currentUser.profilePic && profilePic.startsWith('data:')) {
          // Convert base64 to file and upload
          const base64Response = await fetch(profilePic);
          const blob = await base64Response.blob();
          const file = new File([blob], 'profile.jpg', { type: 'image/jpeg' });
          
          const formData = new FormData();
          formData.append('avatar', file);
          
          const avatarResponse = await axios.put(`/users/${currentUser._id}/avatar`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          
          if (avatarResponse.data.success) {
            // Update context with new avatar
            updateCurrentUser({
              profilePic: avatarResponse.data.data.profilePic
            });
            toast.success('Profile and avatar updated successfully!');
          }
        } else if (profilePic !== currentUser.profilePic) {
          // If profilePic is a URL (from temp upload), update it
          updateCurrentUser({
            profilePic: profilePic
          });
          toast.success('Profile updated successfully!');
        } else {
          toast.success('Profile updated successfully!');
        }
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update profile. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfilePicChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    // Upload to temporary endpoint first
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const response = await axios.put('/users/avatar-upload-temp', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      if (response.data.url) {
        setProfilePic(response.data.url);
        toast.success('Profile picture uploaded successfully!');
      }
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      const errorMessage = error.response?.data?.message || 'Failed to upload profile picture. Please try again.';
      toast.error(errorMessage);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate('/login');
  };

  const sections = [
    { id: 'profile', title: 'Profile Settings', icon: User },
    { id: 'account', title: 'Account Settings', icon: Shield }
  ];

  return (
    <div className="min-h-screen bg-yellow-50 pt-20">
      <div className="max-w-6xl mx-auto px-6 py-8">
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
                Settings
              </h1>
              <p className="text-gray-600">
                Manage your account and preferences
              </p>
            </div>
          </div>
        </div>

        {/* Settings Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <nav className="space-y-2">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeSection === section.id
                        ? 'bg-blue-50 text-sky-600 font-medium'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <section.icon className="w-5 h-5" />
                    <span>{section.title}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg border border-gray-200 p-8">
              {/* Profile Settings Section */}
              {activeSection === 'profile' && (
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <User className="w-6 h-6 text-sky-600" />
                    <h2 className="text-xl font-semibold text-gray-900">Profile Settings</h2>
                  </div>

                  <div className="space-y-6">
                    {/* Profile Picture */}
                    <div className="flex items-center gap-6">
                      <div className="relative">
                        <Avatar
                          src={profilePic}
                          alt={formData.fullName || "User"}
                          name={formData.fullName}
                          size="large"
                        />
                        <button
                          onClick={triggerFileInput}
                          className="absolute -bottom-2 -right-2 p-2 bg-sky-600 text-white rounded-full hover:bg-sky-700 transition-colors shadow-lg"
                        >
                          <Camera className="w-4 h-4" />
                        </button>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">Profile Picture</h3>
                        <p className="text-sm text-gray-600 mb-2">
                          Upload a new profile picture (JPG, PNG, max 5MB)
                        </p>
                        <button
                          onClick={triggerFileInput}
                          className="text-sm text-sky-600 hover:text-sky-700 font-medium"
                        >
                          Choose Image
                        </button>
                      </div>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePicChange}
                      className="hidden"
                    />

                    {/* Display Name */}
                    <div>
                      <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                        Display Name
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                        placeholder="Enter your display name"
                      />
                    </div>

                    {/* Save Button */}
                    <div className="pt-4">
                      <button
                        onClick={handleSave}
                        disabled={isLoading}
                        className="inline-flex items-center gap-2 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                      >
                        {isLoading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            Save Changes
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Account Settings Section */}
              {activeSection === 'account' && (
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <Shield className="w-6 h-6 text-blue-600" />
                    <h2 className="text-xl font-semibold text-gray-900">Account Settings</h2>
                  </div>

                  <div className="space-y-6">
                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="email"
                          value={formData.email}
                          disabled
                          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                        />
                        <Mail className="w-5 h-5 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Email cannot be changed. Contact support if needed.
                      </p>
                    </div>

                    {/* Change Password */}
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Password</h3>
                      <Link
                        to="/change-password"
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                      >
                        <Shield className="w-4 h-4" />
                        Change Password
                      </Link>
                    </div>

                    {/* Logout */}
                    <div className="pt-6 border-t border-gray-200">
                      <button
                        onClick={() => setShowLogoutModal(true)}
                        className="inline-flex items-center gap-2 text-red-600 hover:text-red-700 font-medium"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Logout Modal */}
      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
} 