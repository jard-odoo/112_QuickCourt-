import React, { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../Components/ThemeToggle";

// Dummy venue data (from Home Page above)
const venues = [
  {
    id: 1,
    name: "Arena Stadium",
    location: "City Center",
    rating: 4.5,
    price: 1200,
    sport: "Football",
    image: "https://source.unsplash.com/400x250/?stadium",
  },
  {
    id: 2,
    name: "Elite Courts",
    location: "North Side",
    rating: 4.7,
    price: 800,
    sport: "Tennis",
    image: "https://source.unsplash.com/400x250/?court",
  },
  {
    id: 3,
    name: "Champ Ground",
    location: "West End",
    rating: 4.2,
    price: 900,
    sport: "Cricket",
    image: "https://source.unsplash.com/400x250/?sports",
  },
  {
    id: 4,
    name: "Pro Arena",
    location: "East Side",
    rating: 4.9,
    price: 1500,
    sport: "Basketball",
    image: "https://source.unsplash.com/400x250/?arena",
  },
  {
    id: 5,
    name: "City Tennis Complex",
    location: "City Park",
    rating: 4.8,
    price: 1000,
    sport: "Tennis",
    image: "https://source.unsplash.com/400x250/?tennis",
  },
  {
    id: 6,
    name: "Grand Footy Field",
    location: "South End",
    rating: 4.3,
    price: 1100,
    sport: "Football",
    image: "https://source.unsplash.com/400x250/?football",
  },
];

const sportsOptions = [
  "Football",
  "Tennis",
  "Cricket",
  "Basketball",
  "Badminton",
];

export default function Venues() {
  const { theme } = useTheme();
  const [search, setSearch] = useState("");
  const [selectedSports, setSelectedSports] = useState([]);
  const [price, setPrice] = useState(2000);
  const [rating, setRating] = useState(0);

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

  // Filter venues
  const filteredVenues = venues.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) &&
      (selectedSports.length === 0 || selectedSports.includes(v.sport)) &&
      v.price <= price &&
      v.rating >= rating
  );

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
          {filteredVenues.length > 0 ? (
            filteredVenues.map((v) => (
              <div
                key={v.id}
                className="bg-white dark:bg-black border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg overflow-hidden flex flex-col"
              >
                <img
                  src={v.image}
                  alt={v.name}
                  className="h-40 object-cover w-full"
                />
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-lg mb-1">{v.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    {v.location}
                  </p>
                  <div className="mb-2 text-yellow-400 font-semibold">
                    ★ {v.rating}
                  </div>
                  <div className="mb-4 text-sm font-medium">
                    Sport: {v.sport}
                  </div>
                  <div className="mt-auto">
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
