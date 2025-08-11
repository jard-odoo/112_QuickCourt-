import React from "react";
import { Link } from "react-router-dom";
import HomeVenues from "../../Components/HomeVenues";

export default function UserHome({ currentUser }) {
  const quickActions = [
    { to: "/venues", label: "Browse All Venues" },
    { to: "/mybookings", label: "My Bookings" },
    { to: `/user/${currentUser._id}`, label: "My Profile" },
  ];

  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      <header className="w-full px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-6xl mx-auto text-2xl font-bold">
          👋 Welcome, {currentUser.fullName || "User"}!
        </div>
      </header>

      <main className="flex-grow px-6 md:px-10 py-10 max-w-6xl mx-auto w-full space-y-8">
        <p className="text-gray-300">
          Discover amazing sports venues in your area
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {quickActions.map((item, idx) => (
            <Link
              key={idx}
              to={item.to}
              className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 text-center hover:bg-white/20 shadow-lg transition"
            >
              <span className="text-lg font-semibold">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* Venues Section */}
        <section>
          <HomeVenues />
        </section>
      </main>

      <footer className="w-full px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} QuickCourt. All rights reserved.
      </footer>
    </div>
  );
}
