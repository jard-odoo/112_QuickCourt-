import React from "react";
import { Link } from "react-router-dom";
import {
  FaChartLine,
  FaCheckCircle,
  FaUserShield,
  FaExclamationTriangle,
  FaUserCog,
  FaCogs,
} from "react-icons/fa";

export default function AdminHome() {
  const adminItems = [
    {
      to: "/admin/dashboard",
      label: "Global Stats & Analytics",
      icon: <FaChartLine className="text-3xl text-white mb-3" />,
      description:
        "Monitor platform-wide KPIs, user activity, and performance metrics.",
    },
    {
      to: "/admin/facility-approval",
      label: "Facility & Owner Approval",
      icon: <FaCheckCircle className="text-3xl text-white mb-3" />,
      description:
        "Review and approve new facility registrations and owner profiles.",
    },
    {
      to: "/admin/user-management",
      label: "User Management",
      icon: <FaUserShield className="text-3xl text-white mb-3" />,
      description:
        "Manage and moderate all user accounts, including owners and players.",
    },
    {
      to: "/admin/reports",
      label: "Reports & Moderation",
      icon: <FaExclamationTriangle className="text-3xl text-white mb-3" />,
      description:
        "Handle reported issues, content moderation, and dispute resolutions.",
    },
    {
      to: "/admin/settings",
      label: "System Settings",
      icon: <FaCogs className="text-3xl text-white mb-3" />,
      description:
        "Configure platform settings, features, and system-wide parameters.",
    },
    {
      to: "/admin/profile",
      label: "Admin Profile",
      icon: <FaUserCog className="text-3xl text-white mb-3" />,
      description: "Update your administrator profile and security settings.",
    },
  ];

  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      {/* HEADER */}
      <header className="w-full px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-6xl mx-auto text-2xl font-bold">
          ⚙️ Admin Control Panel
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-grow px-6 md:px-10 py-10 max-w-6xl mx-auto w-full">
        <p className="text-gray-300 mb-8">
          Your central hub for managing all aspects of the platform.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {adminItems.map((item, idx) => (
            <Link
              to={item.to}
              key={idx}
              className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 text-center hover:bg-white/20 shadow-lg transition"
            >
              {item.icon}
              <h3 className="text-lg font-semibold mb-2">{item.label}</h3>
              <p className="text-gray-300 text-sm">{item.description}</p>
            </Link>
          ))}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} QuickCourt. All rights reserved.
      </footer>
    </div>
  );
}
