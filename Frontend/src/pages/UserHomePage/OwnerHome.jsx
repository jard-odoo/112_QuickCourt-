import React from "react";
import { Link } from "react-router-dom";
import { 
  FaChartBar, 
  FaBuilding, 
  FaClock, 
  FaBookOpen, 
  FaUsers, 
  FaCog,
  FaPlus
} from "react-icons/fa";
import { GiTennisBall } from "react-icons/gi"; // Correct tennis ball icon
import HomeVenues from "../../Components/HomeVenues";

export default function OwnerHome() {
  const dashboardItems = [
    {
      to: "/owner/dashboard",
      label: "View KPIs & Calendar",
      icon: <FaChartBar className="text-3xl" />,
      description: "Track key performance indicators and manage your schedule.",
      bg: "bg-gradient-to-br from-blue-500 to-blue-700",
      hover: "hover:from-blue-600 hover:to-blue-800"
    },
    {
      to: "/owner/facility-management",
      label: "Facility Management",
      icon: <FaBuilding className="text-3xl" />,
      description: "Oversee your facility's details, amenities, and operational hours.",
      bg: "bg-gradient-to-br from-yellow-500 to-yellow-600",
      hover: "hover:from-yellow-600 hover:to-yellow-700"
    },
    {
      to: "/owner/court-management",
      label: "Court Management",
      icon: <GiTennisBall className="text-3xl" />, // Fixed icon here
      description: "Add, edit, or remove courts and manage their availability.",
      bg: "bg-gradient-to-br from-green-500 to-green-700",
      hover: "hover:from-green-600 hover:to-green-800"
    },
    {
      to: "/owner/timeslot-management",
      label: "Time Slot Management",
      icon: <FaClock className="text-3xl" />,
      description: "Define and adjust time slots for bookings.",
      bg: "bg-gradient-to-br from-purple-500 to-purple-700",
      hover: "hover:from-purple-600 hover:to-purple-800"
    },
    {
      to: "/owner/bookings",
      label: "View All Bookings",
      icon: <FaBookOpen className="text-3xl" />,
      description: "Access and manage all reservations and booking details.",
      bg: "bg-gradient-to-br from-red-500 to-red-700",
      hover: "hover:from-red-600 hover:to-red-800"
    },
    {
      to: "/owner/user-management",
      label: "User Management",
      icon: <FaUsers className="text-3xl" />,
      description: "Manage user accounts, roles, and permissions.",
      bg: "bg-gradient-to-br from-indigo-500 to-indigo-700",
      hover: "hover:from-indigo-600 hover:to-indigo-800"
    },
    {
      to: "/owner/settings",
      label: "Settings",
      icon: <FaCog className="text-3xl" />,
      description: "Configure general application settings and preferences.",
      bg: "bg-gradient-to-br from-gray-500 to-gray-700",
      hover: "hover:from-gray-600 hover:to-gray-800"
    },
    {
      to: "/post-venue",
      label: "Post New Venue",
      icon: <FaPlus className="text-3xl" />,
      description: "Create and post a new sports venue for the community.",
      bg: "bg-gradient-to-br from-emerald-500 to-emerald-700",
      hover: "hover:from-emerald-600 hover:to-emerald-800"
    },
  ];

  return (
    <section className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-extrabold text-gray-900 dark:text-white leading-tight mb-4">
            Owner Dashboard
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Welcome! Manage your sports facility operations with a powerful and intuitive dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {dashboardItems.map(({ to, label, icon, description, bg, hover }) => (
            <Link
              key={to}
              to={to}
              className={`${bg} ${hover} text-white p-8 rounded-2xl font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 ease-in-out transform hover:-translate-y-2 flex flex-col items-start space-y-4`}
            >
              <div className="flex items-center space-x-4">
                {icon}
                <h2 className="text-2xl font-bold">{label}</h2>
              </div>
              <p className="text-lg opacity-90">{description}</p>
            </Link>
          ))}
        </div>

        {/* Venues Section */}
        <div className="mt-20">
          <HomeVenues />
        </div>

        <div className="mt-20 text-center text-gray-400 dark:text-gray-600 text-sm">
          <p>&copy; {new Date().getFullYear()} QuickCourt. All rights reserved.</p>
        </div>
      </div>
    </section>
  );
}
