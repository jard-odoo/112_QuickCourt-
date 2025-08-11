import React from "react";
import { Link } from "react-router-dom";
import { FaChartLine, FaCheckCircle, FaUserShield, FaExclamationTriangle, FaUserCog, FaCogs } from "react-icons/fa";

export default function AdminHome() {
  const adminItems = [
    {
      to: "/admin/dashboard",
      label: "Global Stats & Analytics",
      icon: <FaChartLine className="text-3xl text-blue-300" />,
      description: "Monitor platform-wide KPIs, user activity, and performance metrics.",
      bg: "bg-gray-800",
      hover: "hover:bg-gray-900"
    },
    {
      to: "/admin/facility-approval",
      label: "Facility & Owner Approval",
      icon: <FaCheckCircle className="text-3xl text-green-300" />,
      description: "Review and approve new facility registrations and owner profiles.",
      bg: "bg-gray-800",
      hover: "hover:bg-gray-900"
    },
    {
      to: "/admin/user-management",
      label: "User Management",
      icon: <FaUserShield className="text-3xl text-yellow-300" />,
      description: "Manage and moderate all user accounts, including owners and players.",
      bg: "bg-gray-800",
      hover: "hover:bg-gray-900"
    },
    {
      to: "/admin/reports",
      label: "Reports & Moderation",
      icon: <FaExclamationTriangle className="text-3xl text-red-300" />,
      description: "Handle reported issues, content moderation, and dispute resolutions.",
      bg: "bg-gray-800",
      hover: "hover:bg-gray-900"
    },
    {
      to: "/admin/settings",
      label: "System Settings",
      icon: <FaCogs className="text-3xl text-purple-300" />,
      description: "Configure platform settings, features, and system-wide parameters.",
      bg: "bg-gray-800",
      hover: "hover:bg-gray-900"
    },
    {
      to: "/admin/profile",
      label: "Admin Profile",
      icon: <FaUserCog className="text-3xl text-gray-300" />,
      description: "Update your administrator profile and security settings.",
      bg: "bg-gray-800",
      hover: "hover:bg-gray-900"
    },
  ];

  return (
    <section className="min-h-screen bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-extrabold text-blue-400 mb-4 tracking-tight">
            Admin Control Panel
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Your central hub for managing all aspects of the platform.
            Use the tools below to maintain a healthy and secure ecosystem.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {adminItems.map(({ to, label, icon, description, bg, hover }) => (
            <Link
              key={to}
              to={to}
              className={`p-8 rounded-xl font-semibold shadow-lg transition-all duration-300 ease-in-out transform hover:-translate-y-2 flex flex-col items-start space-y-4 ${bg} ${hover}`}
            >
              <div className="flex items-center space-x-4">
                {icon}
                <h2 className="text-2xl font-bold">{label}</h2>
              </div>
              <p className="text-base text-gray-400">{description}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}