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
import HomeVenues from "../../Components/HomeVenues";

export default function OwnerHome() {
  const dashboardItems = [
    {
      to: "/owner/dashboard",
      label: "View KPIs & Calendar",
      icon: <FaChartBar className="text-4xl text-white mb-4" />,
      description: "Track key performance indicators and manage your schedule.",
    },
    {
      to: "/owner/facility-management",
      label: "Facility Management",
      icon: <FaBuilding className="text-4xl text-white mb-4" />,
      description:
        "Oversee your facility's details, amenities, and operational hours.",
    },
    {
      to: "/owner/court-management",
      label: "Court Management",
      icon: <GiTennisBall className="text-4xl text-white mb-4" />,
      description: "Add, edit, or remove courts and manage their availability.",
    },
    {
      to: "/owner/timeslot-management",
      label: "Time Slot Management",
      icon: <FaClock className="text-4xl text-white mb-4" />,
      description: "Define and adjust time slots for bookings.",
    },
    {
      to: "/owner/bookings",
      label: "View All Bookings",
      icon: <FaBookOpen className="text-4xl text-white mb-4" />,
      description: "Access and manage all reservations and booking details.",
    },
    {
      to: "/owner/user-management",
      label: "User Management",
      icon: <FaUsers className="text-4xl text-white mb-4" />,
      description: "Manage user accounts, roles, and permissions.",
    },
    {
      to: "/owner/settings",
      label: "Settings",
      icon: <FaCog className="text-4xl text-white mb-4" />,
      description: "Configure general application settings and preferences.",
    },
    {
      to: "/post-venue",
      label: "Post New Venue",
      icon: <FaPlus className="text-4xl text-white mb-4" />,
      description: "Create and post a new sports venue for the community.",
    },
  ];

  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      <header className="w-full px-8 py-6 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-6xl mx-auto text-3xl font-bold">
           Owner Dashboard
        </div>
      </header>

      <main className="flex-grow px-8 md:px-12 py-12 max-w-6xl mx-auto w-full">
        <p className="text-gray-300 mb-12 text-lg">
          Manage your sports facility operations with ease.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {dashboardItems.map((item, idx) => (
            <Link
              to={item.to}
              key={idx}
              className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 text-center hover:bg-white/20 shadow-xl transition duration-300 ease-in-out flex flex-col items-center"
            >
              {item.icon}
              <h3 className="text-xl font-semibold mb-3">{item.label}</h3>
              <p className="text-gray-300 text-base max-w-xs">{item.description}</p>
            </Link>
          ))}
        </div>
      </main>

      <section className="max-w-6xl mx-auto px-8 md:px-12 py-10">
        <HomeVenues />
      </section>
    </div>
  );
}
