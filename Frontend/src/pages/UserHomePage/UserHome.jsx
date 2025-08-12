import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HomeVenues from "../../Components/HomeVenues";

// Dummy image URL for hero right side (replace with your own)
const heroImage =
  "https://images.pexels.com/photos/262524/pexels-photo-262524.jpeg";

// Dummy OpenCage API key - you should use an environment variable
const OPENCAGE_API_KEY = "YOUR_OPENCAGE_API_KEY";

export default function UserHome({ currentUser }) {
  const [userCity, setUserCity] = useState(currentUser.city || "Your City");
  const [loadingCity, setLoadingCity] = useState(!currentUser.city);

  useEffect(() => {
    if (currentUser.city) return;

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const response = await fetch(
              `https://api.opencagedata.com/geocode/v1/json?q=${latitude}+${longitude}&key=${OPENCAGE_API_KEY}`
            );
            const data = await response.json();

            if (data.results.length > 0) {
              const components = data.results[0].components;
              const city =
                components.city || components.town || "Your City";
              setUserCity(city);
            }
          } catch (err) {
            console.error("Failed to get city name", err);
          } finally {
            setLoadingCity(false);
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLoadingCity(false);
        }
      );
    } else {
      setLoadingCity(false);
    }
  }, [currentUser.city]);

  const quickActions = [
    { to: "/venues", label: "Browse All Venues" },
    { to: `/user/${currentUser._id}`, label: "My Profile" },
  ];

  return (
    <div className="bg-gray-900 min-h-screen flex flex-col text-white">
      {/* Hero Section */}
      <section className="relative w-full px-6 md:px-12 py-16 flex flex-col md:flex-row items-center justify-between gap-12 overflow-hidden">
        {/* Background gradient for vibrant, modern feel */}
        <div
          className="absolute inset-0 z-0 opacity-30"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'grayscale(50%) blur(5px)',
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-black to-purple-900 opacity-80" />

        <div className="relative z-10 flex-1 space-y-6 text-center md:text-left pt-8 pb-4">
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight text-white drop-shadow-md">
            Find your game. <br /> Find your venue.
          </h1>
          <p className="text-gray-300 text-lg md:text-xl max-w-xl mx-auto md:mx-0">
            Discover amazing sports venues in{" "}
            <span className="font-bold text-yellow-400">
              {loadingCity ? "..." : userCity}
            </span>{" "}
            and start playing today!
          </p>
          <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4 pt-4">
            
            
          </div>
        </div>
        <div className="relative z-10 flex-1 hidden md:block">
          <img
            src={heroImage}
            alt="Sports venues"
            className="rounded-3xl shadow-2xl object-cover w-full h-80 aspect-video max-w-2xl mx-auto"
          />
        </div>
      </section>

      {/* Main content */}
      <main className="flex-grow px-6 md:px-12 max-w-7xl mx-auto w-full space-y-12 pb-16 pt-8">
        {/* Quick Action Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-9">
          {quickActions.map((item, idx) => (
            <Link
              key={idx}
              to={item.to}
              className="relative flex items-center justify-center p-6 rounded-2xl bg-gray-800 border border-gray-700 hover:bg-gray-700 transition duration-300 transform hover:scale-105 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 opacity-20" />
              <span className="relative z-10 text-xl font-bold">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* Venues Section */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-white"></h2>
          <HomeVenues />
        </section>
      </main>
    </div>
  );
}