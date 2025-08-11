
import React from "react";
import { Link } from "react-router-dom";
import HomeVenues from "../../Components/HomeVenues";

export default function UserHome({ currentUser }) {
  return (
    <section className="max-w-7xl mx-auto py-8 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold mb-4">
          Welcome, {currentUser.fullName || "User"}!
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Discover amazing sports venues in your area
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { to: "/venues", label: "Browse All Venues", bg: "bg-blue-600 hover:bg-blue-700" },
          { to: "/mybookings", label: "My Bookings", bg: "bg-green-600 hover:bg-green-700" },
          { to: `/user/${currentUser._id}`, label: "My Profile", bg: "bg-gray-800 hover:bg-gray-900" },
        ].map(({ to, label, bg }) => (
          <Link
            key={to}
            to={to}
            className={`${bg} text-white py-6 rounded-xl font-semibold text-center text-lg shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}
          >
            {label}
          </Link>
        ))}
      </div>

      {/* Venues Section */}
      <HomeVenues />
    </section>
  );
}
