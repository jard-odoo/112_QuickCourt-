import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../Components/ThemeToggle";
import axios from "../axios";
import { toast } from "react-toastify";

const sportsOptions = [
  "Football",
  "Tennis",
  "Cricket",
  "Basketball",
  "Badminton",
];

function VenueSkeleton() {
  return (
    <div className="min-w-[280px] max-w-[280px] bg-gray-100 dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 flex-shrink-0 animate-pulse">
      <div className="h-40 w-full bg-gray-200 dark:bg-gray-700 rounded-t-xl" />
      <div className="p-5">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-2" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4" />
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-full" />
      </div>
    </div>
  );
}

export default function Venues() {
  const { theme } = useTheme();
  const [search, setSearch] = useState("");
  const [selectedSports, setSelectedSports] = useState([]);
  const [price, setPrice] = useState(2000);
  const [rating, setRating] = useState(0);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchVenues = async () => {
      setLoading(true);
      setError("");
      try {
        const params = {
          search,
          sports: selectedSports.join(","),
          maxPrice: price,
          minRating: rating,
        };
        // Remove empty params
        Object.keys(params).forEach(
          (k) => (params[k] === "" || params[k] === 0 || params[k] === null) && delete params[k]
        );
        const res = await axios.get("/api/v1/venue", { params });
        // Only show approved venues
        setVenues((res.data.data || []).filter(v => v.status === 'approved'));
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load venues");
        toast.error(err.response?.data?.message || "Failed to load venues");
      } finally {
        setLoading(false);
      }
    };
    fetchVenues();
  }, [search, selectedSports, price, rating]);

  const handleSportChange = (sport) => {
    if (selectedSports.includes(sport)) {
      setSelectedSports(selectedSports.filter((s) => s !== sport));
    } else {
      setSelectedSports([...selectedSports, sport]);
    }
  };

  const handleClear = () => {
    setSearch("");
    setSelectedSports([]);
    setPrice(2000);
    setRating(0);
  };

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
      {/* Header */}

      {/* Layout */}
      <div className="flex flex-col md:flex-row max-w-7xl mx-auto mt-8 px-4 gap-8">
        {/* Sidebar Filter */}
        <aside className="md:w-72 bg-white dark:bg-black shadow border border-gray-200 dark:border-gray-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            {/* Search */}
            <div className="mb-6">
              <label className="block font-semibold mb-2">
                Search by Venue
              </label>
              <input
                type="text"
                placeholder="Enter venue name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-transparent outline-none"
              />
            </div>

            {/* Sports Filter */}
            <div className="mb-6">
              <div className="font-semibold mb-2">Sports Type</div>
              {sportsOptions.map((sport) => (
                <label key={sport} className="flex items-center gap-2 mb-1">
                  <input
                    type="checkbox"
                    checked={selectedSports.includes(sport)}
                    onChange={() => handleSportChange(sport)}
                  />
                  {sport}
                </label>
              ))}
            </div>

            {/* Price Range */}
            <div className="mb-6">
              <div className="font-semibold mb-2">Max Price: ₹{price}</div>
              <input
                type="range"
                min="500"
                max="2000"
                step="100"
                value={price}
                onChange={(e) => setPrice(parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Rating Filter */}
            <div className="mb-6">
              <div className="font-semibold mb-2">
                Minimum Rating: {rating}★
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={rating}
                onChange={(e) => setRating(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          {/* Buttons at the bottom */}
          <div className="flex flex-col gap-3 mt-4">
            <button
              onClick={() => {}}
              className="w-full py-2 rounded-xl font-bold bg-black text-white dark:bg-white dark:text-black hover:opacity-90"
            >
              Apply Filter
            </button>
            <button
              onClick={handleClear}
              className="w-full py-2 rounded-xl font-bold border border-gray-400 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-900"
            >
              Clear Filter
            </button>
          </div>
        </aside>

        {/* Main Venue Cards */}
        <main className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => <VenueSkeleton key={i} />)
          ) : error ? (
            <p className="col-span-full text-center text-red-500">{error}</p>
          ) : venues.length > 0 ? (
            venues.map((v) => (
              <div
                key={v._id || v.id}
                className="bg-white dark:bg-black border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg overflow-hidden flex flex-col"
              >
                <img
                  src={v.photos?.[0] || "https://source.unsplash.com/400x250/?stadium"}
                  alt={v.name}
                  className="h-40 object-cover w-full"
                />
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-lg mb-1">{v.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    {v.location}
                  </p>
                  <div className="mb-2 text-yellow-400 font-semibold">
                    ★ {v.rating || "-"}
                  </div>
                  <div className="mb-4 text-sm font-medium">
                    Sport: {v.sports_supported?.join(", ") || "-"}
                  </div>
                  <div className="mb-4 text-sm font-medium">
                    Price: ₹{v.price_per_hour || "-"}
                  </div>
                  <div className="mt-auto space-y-2">
                    <Link
                      to={`/venue/${v._id || v.id}`}
                      className="block w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors text-center"
                    >
                      View Details
                    </Link>
                    <button className="w-full bg-black text-white dark:bg-white dark:text-black py-2 rounded hover:opacity-90">
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-500 dark:text-gray-400">
              No venues match the filters.
            </p>
          )}
        </main>
      </div>
    </div>
  );
}
