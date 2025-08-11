import React, { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContex";
import axios from "../axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { FaStar, FaMapMarkerAlt, FaClock, FaTrophy } from "react-icons/fa";

function VenueCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden animate-pulse">
      <div className="h-48 bg-gray-200 dark:bg-gray-700" />
      <div className="p-6">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-3" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-4" />
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-full" />
      </div>
    </div>
  );
}

export default function HomeVenues() {
  const { theme } = useTheme();
  const { currentUser } = useAuth();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/v1/venue/home');
      
      if (response.data.success) {
        setVenues(response.data.data);
      } else {
        setError("Failed to fetch venues");
        toast.error("Failed to fetch venues");
      }
    } catch (error) {
      console.error('Error fetching venues:', error);
      setError("Failed to load venues");
      toast.error("Failed to load venues");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return `₹${parseFloat(price).toFixed(2)}`;
  };

  const formatSports = (sports) => {
    if (!sports || sports.length === 0) return "N/A";
    return sports.map(sport => sport.charAt(0).toUpperCase() + sport.slice(1)).join(", ");
  };

  const renderRating = (rating) => {
    if (!rating || rating === 0) return <span className="text-gray-400">No rating</span>;
    
    return (
      <div className="flex items-center space-x-1">
        <FaStar className="text-yellow-400" />
        <span className="font-semibold">{rating.toFixed(1)}</span>
        <span className="text-gray-500 text-sm">({rating})</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <VenueCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 text-center">
        <p className="text-red-500 text-lg">{error}</p>
        <button 
          onClick={fetchVenues}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (venues.length === 0) {
    return (
      <div className="py-8 text-center">
        <div className="max-w-md mx-auto">
          <FaTrophy className="text-6xl text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
            No venues available yet
          </h3>
          <p className="text-gray-500 dark:text-gray-500 mb-6">
            Be the first to post a venue and help others discover great sports facilities!
          </p>
          {(currentUser?.role === "Facility Owner" || currentUser?.role === "owner") && (
            <Link
              to="/post-venue"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Post Your First Venue
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
          Discover Venues
        </h2>
        {(currentUser?.role === "Facility Owner" || currentUser?.role === "owner") && (
          <Link
            to="/post-venue"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <span>Post New Venue</span>
            <FaTrophy />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {venues.map((venue) => (
          <div
            key={venue.id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
          >
            {/* Venue Image */}
            <div className="relative h-48 overflow-hidden">
              <img
                src={venue.first_photo || "https://source.unsplash.com/400x300/?stadium,sports"}
                alt={venue.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-3 right-3 bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
                New
              </div>
            </div>

            {/* Venue Details */}
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-1">
                {venue.name}
              </h3>

              {/* Location */}
              <div className="flex items-center text-gray-600 dark:text-gray-400 mb-3">
                <FaMapMarkerAlt className="mr-2 text-blue-500" />
                <span className="text-sm">{venue.location}</span>
              </div>

              {/* Sports Supported */}
              <div className="mb-3">
                <span className="text-sm text-gray-500 dark:text-gray-500">Sports:</span>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {formatSports(venue.sports_supported)}
                </p>
              </div>

              {/* Price and Rating Row */}
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center text-green-600 dark:text-green-400">
                  <FaClock className="mr-1" />
                  <span className="font-semibold">{formatPrice(venue.price_per_hour)}</span>
                  <span className="text-sm ml-1">/hr</span>
                </div>
                {renderRating(venue.rating)}
              </div>

              {/* View Details Button */}
              <Link
                to={`/venue/${venue.id}`}
                className="block w-full text-center py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
              >
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Refresh Button */}
      <div className="text-center mt-8">
        <button
          onClick={fetchVenues}
          className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          Refresh Venues
        </button>
      </div>
    </div>
  );
}
