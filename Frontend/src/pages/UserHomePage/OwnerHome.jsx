import React from "react";
import { Link } from "react-router-dom";
import {
  FaChartBar,
  FaBuilding,
  FaClock,
  FaBookOpen,
  FaUsers,
  FaCog,
  FaPlus,
} from "react-icons/fa";
import { GiTennisBall } from "react-icons/gi";

export default function OwnerHome() {
  const dashboardItems = [
    {
      to: "/owner/dashboard",
      label: "View KPIs & Calendar",
      icon: <FaChartBar className="text-3xl text-white mb-3" />,
      description: "Track key performance indicators and manage your schedule.",
    },
    {
      to: "/owner/facility-management",
      label: "Facility Management",
      icon: <FaBuilding className="text-3xl text-white mb-3" />,
      description:
        "Oversee your facility's details, amenities, and operational hours.",
    },
    {
      to: "/owner/court-management",
      label: "Court Management",
      icon: <GiTennisBall className="text-3xl text-white mb-3" />,
      description: "Add, edit, or remove courts and manage their availability.",
    },
    {
      to: "/owner/timeslot-management",
      label: "Time Slot Management",
      icon: <FaClock className="text-3xl text-white mb-3" />,
      description: "Define and adjust time slots for bookings.",
    },
    {
      to: "/owner/bookings",
      label: "View All Bookings",
      icon: <FaBookOpen className="text-3xl text-white mb-3" />,
      description: "Access and manage all reservations and booking details.",
    },
    {
      to: "/owner/user-management",
      label: "User Management",
      icon: <FaUsers className="text-3xl text-white mb-3" />,
      description: "Manage user accounts, roles, and permissions.",
    },
    {
      to: "/owner/settings",
      label: "Settings",
      icon: <FaCog className="text-3xl text-white mb-3" />,
      description: "Configure general application settings and preferences.",
    },
    {
      to: "/post-venue",
      label: "Post New Venue",
      icon: <FaPlus className="text-3xl text-white mb-3" />,
      description: "Create and post a new sports venue for the community.",
    },
  ];

  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      <header className="w-full px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-6xl mx-auto text-2xl font-bold">
          🎾 Owner Dashboard
        </div>
      </header>

      <main className="flex-grow px-6 md:px-10 py-10 max-w-6xl mx-auto w-full">
        <p className="text-gray-300 mb-8">
          Manage your sports facility operations with ease.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {dashboardItems.map((item, idx) => (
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

      <footer className="w-full px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} QuickCourt. All rights reserved.
      </footer>
    </div>
  );
}
