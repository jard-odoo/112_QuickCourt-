import React, { useState, useRef } from "react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../Components/ThemeToggle";

// Sample Data
const venues = [
  {
    id: 1,
    name: "Arena Stadium",
    location: "City Center",
    rating: 4.5,
    image: "https://source.unsplash.com/400x250/?stadium",
  },
  {
    id: 2,
    name: "Elite Courts",
    location: "North Side",
    rating: 4.7,
    image: "https://source.unsplash.com/400x250/?court",
  },
  {
    id: 3,
    name: "Champ Ground",
    location: "West End",
    rating: 4.2,
    image: "https://source.unsplash.com/400x250/?sports",
  },
  {
    id: 4,
    name: "Pro Arena",
    location: "East Side",
    rating: 4.9,
    image: "https://source.unsplash.com/400x250/?arena",
  },
  {
    id: 5,
    name: "City Tennis Complex",
    location: "City Park",
    rating: 4.8,
    image: "https://source.unsplash.com/400x250/?tennis",
  },
  {
    id: 6,
    name: "Grand Footy Field",
    location: "South End",
    rating: 4.3,
    image: "https://source.unsplash.com/400x250/?football",
  },
];

const sports = [
  { id: 1, name: "Tennis", icon: "🎾" },
  { id: 2, name: "Badminton", icon: "🏸" },
  { id: 3, name: "Football", icon: "⚽" },
  { id: 4, name: "Basketball", icon: "🏀" },
  { id: 5, name: "Cricket", icon: "🏏" },
  { id: 6, name: "Table Tennis", icon: "🏓" },
];

export default function Home() {
  const { theme } = useTheme();
  const carouselRef = useRef(null);

  const scrollCarousel = (direction) => {
    const scrollAmount = 320;
    if (carouselRef.current) {
      carouselRef.current.scrollBy({
        left: direction * scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Collage images for hero section
  const heroImages = [
    "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=400&q=80", // basketball
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80", // badminton
    "https://images.unsplash.com/photo-1519864600565-7fbb9b57e543?auto=format&fit=crop&w=400&q=80", // soccer
    "https://images.unsplash.com/photo-1461897104016-0b3b00cc81ee?auto=format&fit=crop&w=400&q=80", // tennis
  ];

  return (
    <div
      className={
        theme === "dark"
          ? "bg-black text-white min-h-screen"
          : "bg-white text-black min-h-screen"
      }
    >
      <div className="flex justify-end p-4">
        <ThemeToggle />
      </div>

      {/* HERO Section: Two-column layout */}
      <section className="w-full py-12 px-4 flex flex-col md:flex-row items-center max-w-7xl mx-auto gap-10">
        {/* Left: Text + Search */}
        <div className="md:w-1/2 flex flex-col justify-center">
          {/* Location search */}
          <div className="flex items-center border rounded-xl px-4 py-2 w-full max-w-xs shadow mb-6 gap-2 bg-white dark:bg-black">
            <span className="text-xl">📍</span>
            <input
              className="flex-1 bg-transparent outline-none"
              placeholder="Ahmedabad"
            />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            FIND PLAYERS & VENUES NEARBY
          </h1>
          <p className="text-lg font-light mb-8 max-w-md">
            Seamlessly explore sports venues and play with sports enthusiasts
            just like you!
          </p>
        </div>
        {/* Right: Collage */}
        <div className="md:w-1/2 flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2 h-[270px] w-full">
            <img
              src={heroImages[0]}
              alt="Basketball"
              className="object-cover h-[132px] w-full rounded-lg shadow-lg"
            />
            <img
              src={heroImages[1]}
              alt="Badminton"
              className="object-cover h-[132px] w-full rounded-lg shadow-lg"
            />
            <img
              src={heroImages[2]}
              alt="Football"
              className="object-cover h-[132px] w-full rounded-lg shadow-lg"
            />
            <img
              src={heroImages[3]}
              alt="Tennis"
              className="object-cover h-[132px] w-full rounded-lg shadow-lg"
            />
          </div>
        </div>
      </section>

      {/* Book Venues Carousel */}
      <section className="mt-14 px-6 relative">
        <h2 className="text-3xl font-bold mb-6">Book Venues</h2>
        <div className="relative">
          {/* Carousel */}
          <div
            ref={carouselRef}
            className="flex gap-8 overflow-x-auto pb-4 scroll-smooth"
            style={{ scrollbarWidth: "none" }}
          >
            {venues.concat(venues).map((v, idx) => (
              <div
                key={idx}
                className="min-w-[280px] max-w-[280px] bg-white dark:bg-black rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 flex-shrink-0 transition-transform hover:scale-105"
              >
                <img
                  src={v.image}
                  className="h-40 w-full object-cover rounded-t-xl"
                  alt={v.name}
                />
                <div className="p-5">
                  <h3 className="font-bold text-xl">{v.name}</h3>
                  <p className="text-sm opacity-75">{v.location}</p>
                  <div className="text-yellow-400 font-semibold mt-2">
                    ★ {v.rating}
                  </div>
                  <button className="mt-4 w-full bg-black text-white py-2 rounded hover:opacity-80 dark:bg-white dark:text-black">
                    Book
                  </button>
                </div>
              </div>
            ))}
          </div>
          {/* Arrow Buttons */}
          <button
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-black/80 dark:bg-white/80 text-white dark:text-black rounded-full p-3 shadow hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition hidden md:block"
            style={{ zIndex: 2 }}
            onClick={() => scrollCarousel(-1)}
            aria-label="Scroll left"
          >
            <span className="text-xl">&lt;</span>
          </button>
          <button
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-black/80 dark:bg-white/80 text-white dark:text-black rounded-full p-3 shadow hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition hidden md:block"
            style={{ zIndex: 2 }}
            onClick={() => scrollCarousel(1)}
            aria-label="Scroll right"
          >
            <span className="text-xl">&gt;</span>
          </button>
        </div>
      </section>

      {/* Popular Sports */}
      <section className="mt-14 px-6 mb-14">
        <h2 className="text-3xl font-bold mb-6">Popular Sports</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6">
          {sports.map((sp) => (
            <div
              key={sp.id}
              className="flex flex-col items-center bg-gray-100 dark:bg-gray-900 py-8 rounded-xl shadow hover:scale-105 transition-transform"
            >
              <span className="text-4xl mb-3">{sp.icon}</span>
              <span className="font-medium">{sp.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-300 dark:border-gray-700 py-10 text-center">
        <p>© {new Date().getFullYear()} QuickCourt. All rights reserved.</p>
        <div className="mt-3 flex justify-center gap-6">
          <a href="#" className="hover:underline">
            About
          </a>
          <a href="#" className="hover:underline">
            Contact
          </a>
          <a href="#" className="hover:underline">
            Terms
          </a>
        </div>
      </footer>
    </div>
  );
}
