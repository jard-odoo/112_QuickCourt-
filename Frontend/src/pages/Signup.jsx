"use client";
import React, { useState, useRef } from "react";
import { Label } from "../ui/label.jsx";
import { Input } from "../ui/input.jsx";
import { cn } from "../lib/utils.js";
import { AuroraBackground } from "../ui/aurora-background.jsx";
import { useAuth } from "../context/AuthContex.jsx";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "motion/react";
import { Camera, Upload, CheckCircle, ArrowRight } from "lucide-react";
import axios from "../axios.js";

// For accessibility: focus error on mount if error shows
function useFocusOnError(error) {
  const ref = useRef();
  React.useEffect(() => {
    if (error && ref.current) ref.current.focus();
  }, [error]);
  return ref;
}

function Avatar({ src, alt, name }) {
  const [error, setError] = useState(false);
  
  // Get first letter of the name for avatar fallback
  const getInitial = (name) => {
    if (!name) return "U";
    return name.trim().charAt(0).toUpperCase();
  };

  return src && !error ? (
    <motion.img
      whileHover={{ scale: 1.13, boxShadow: "0 0 0 4px rgba(59, 130, 246, 0.3)" }}
      src={src}
      alt={alt}
      className="w-10 h-10 rounded-xl object-cover border-2 border-blue-500 shadow-lg cursor-pointer transition-all ring-offset-2 ring-2 ring-blue-400/30"
      onError={() => setError(true)}
      draggable="false"
    />
  ) : (
    <motion.div
      whileHover={{ scale: 1.13 }}
      className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white border-2 border-blue-500 shadow-lg transition-all font-bold text-lg"
      aria-label={alt}
      tabIndex={0}
    >
      {getInitial(name)}
    </motion.div>
  );
}

export default function Signup() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { signup } = useAuth();
  const navigate = useNavigate();
  const errorRef = useFocusOnError(error);
  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError("");
  };

  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError("Please select a valid image file.");
        return;
      }
      
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size should be less than 5MB.");
        return;
      }
      
      setProfilePicFile(file);
      setProfilePicPreview(URL.createObjectURL(file));
      setError(""); // Clear any previous errors
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleProfilePicUpload = async () => {
    if (!profilePicFile) return "";

    const data = new FormData();
    data.append("avatar", profilePicFile);

    try {
      // Try with fetch first to debug
      const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
      const url = `${baseURL}/api/v1/auth/users/avatar-upload-temp`;
      
      console.log("Uploading to URL:", url);
      
      const res = await fetch(url, {
        method: "PUT",
        body: data,
        credentials: "include",
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("Upload failed:", res.status, errorText);
        throw new Error(`Upload failed: ${res.status}`);
      }

      const result = await res.json();
      console.log("Upload successful:", result);
      return result.url;
    } catch (err) {
      console.error("Profile pic upload failed:", err);
      setError("Failed to upload profile picture. Please try again.");
      return "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      let profilePicUrl = "";

      if (profilePicFile) {
        profilePicUrl = await handleProfilePicUpload();
        if (!profilePicUrl) {
          setLoading(false);
          return;
        }
      }

      await signup({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        profilePic: profilePicUrl,
      });

      navigate("/home");
    } catch (err) {
      console.error("Signup error:", err);
      setError(
        err.response?.data?.message || "Signup failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuroraBackground>
      <motion.div
        initial={{ opacity: 0.0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.1,
          duration: 0.1,
          ease: "easeInOut",
        }}
        className="relative z-50 shadow-2xl mx-auto w-full max-w-4xl rounded-2xl bg-white/95 p-6 md:p-8 dark:bg-black/95 ring-1 ring-neutral-100 dark:ring-gray-900 backdrop-blur-xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 dark:text-neutral-100 mb-2 tracking-tight">
            Create Your Account
          </h2>
        </div>

        {error && (
          <div
            ref={errorRef}
            tabIndex={-1}
            aria-live="assertive"
            className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm ring-1 ring-inset ring-red-100"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            
            {/* Left Section - Profile Image Upload */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  Profile Picture
                </h3>
                
              </div>

              {/* Image Upload Area */}
              <div className="flex flex-col items-center space-y-4">
                <div className="relative group cursor-pointer">
                  <input
                    id="profilePic"
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePicChange}
                    aria-label="Upload profile picture"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    style={{ width: '128px', height: '128px' }}
                    ref={fileInputRef}
                  />
                  
                  {profilePicPreview ? (
                    <div className="relative transition-all hover:scale-105">
                      <div className="relative w-32 h-32">
                        <img
                          src={profilePicPreview}
                          alt="Profile preview"
                          className="h-32 w-32 rounded-xl border-3 border-blue-500 object-cover shadow-lg"
                        />
                        <div className="absolute inset-0 rounded-xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="text-center">
                            <Camera className="w-6 h-6 text-white mx-auto mb-1" />
                            <p className="text-white text-xs font-medium">Change</p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Success indicator */}
                      <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1.5 shadow-lg">
                        <CheckCircle className="w-4 h-4 text-white" />
                      </div>
                      
                      <button
                        type="button"
                        aria-label="Remove profile picture"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          setProfilePicFile(null);
                          setProfilePicPreview("");
                        }}
                        className="absolute -top-2 -left-2 bg-red-500 hover:bg-red-700 text-white rounded-full p-1.5 shadow-lg transition-colors z-30"
                      >
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <div 
                      className="h-32 w-32 rounded-xl border-2 border-dashed border-blue-300 dark:border-blue-600 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900 flex flex-col items-center justify-center group-hover:border-blue-500 transition-all hover:shadow-lg"
                      onClick={triggerFileInput}
                    >
                      <div className="text-center space-y-2">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto">
                          <Upload className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            Upload Photo
                          </p>
                          
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Upload Instructions */}
                <div className="text-center">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {profilePicPreview ? "Photo uploaded successfully!" : "Click to upload (optional)"}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right Section - Form Inputs */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="space-y-6"
            >
              <div>
                
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Fill in your details to create your account
                </p>
              </div>

              <div className="space-y-4">
                <LabelInputContainer>
                  <Label
                    htmlFor="fullName"
                    className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                  >
                    Full Name
                  </Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    placeholder="Enter your full name"
                    type="text"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="h-11 text-sm border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 rounded-lg transition-colors"
                    required
                    autoComplete="name"
                    aria-required="true"
                  />
                </LabelInputContainer>

                <LabelInputContainer>
                  <Label
                    htmlFor="email"
                    className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                  >
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    placeholder="Enter your email address"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="h-11 text-sm border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 rounded-lg transition-colors"
                    required
                    autoComplete="email"
                    aria-required="true"
                  />
                </LabelInputContainer>

                <LabelInputContainer>
                  <Label
                    htmlFor="password"
                    className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1"
                  >
                    Password
                  </Label>
                  <Input
                    id="password"
                    name="password"
                    placeholder="Create a strong password"
                    type="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="h-11 text-sm border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 rounded-lg transition-colors"
                    required
                    autoComplete="new-password"
                    aria-required="true"
                    minLength={8}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Must be at least 8 characters long
                  </p>
                </LabelInputContainer>
              </div>

              <button
            className="group/btn relative  block h-10 w-full rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_#27272a_inset,0px_-1px_0px_0px_#27272a_inset] disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Submit"}
            <BottomGradient />
          </button>

              {/* Submit Button */}
              <div className="pt-1">
                <button
                  className={cn(
                    "group/btn relative block h-11 w-full rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 font-semibold text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1] disabled:opacity-60 disabled:cursor-not-allowed  items-center justify-center space-x-2"
                  )}
                  type="submit"
                  disabled={loading}
                  aria-busy={loading ? "true" : "false"}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm">Creating account...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-sm">Create Account</span>
                      <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>

              {/* Login Link */}
              <div className="text-center pt-3 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-neutral-600 dark:text-neutral-300">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 font-semibold transition-colors underline-offset-2 hover:underline"
                  >
                    Sign in here
                  </Link>
                </p>
              </div>
            </motion.div>
          </div>
        </form>
      </motion.div>
    </AuroraBackground>
  );
}

function LabelInputContainer({ children, className }) {
  return (
    <div className={cn("flex w-full flex-col space-y-2", className)}>
      {children}
    </div>
  );
}

const BottomGradient = () => {
  return (
    <>
      <span className="absolute inset-x-0 -bottom-px block h-px w-full bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 transition duration-500 group-hover/btn:opacity-100" />
      <span className="absolute inset-x-10 -bottom-px mx-auto block h-px w-1/2 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 blur-sm transition duration-500 group-hover/btn:opacity-100" />
    </>
  );
};