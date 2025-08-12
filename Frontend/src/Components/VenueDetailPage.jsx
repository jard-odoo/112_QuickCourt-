import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContex";
import axios from "../axios";
import { toast } from "react-toastify";
import { 
  FaStar, 
  FaMapMarkerAlt, 
  FaClock, 
  FaEnvelope, 
  FaArrowLeft,
  FaBookmark,
  FaShare,
  FaParking,
  FaShower,
  FaWifi,
  FaCoffee,
  FaFirstAid,
  FaUsers,
  FaTrophy,
} from "react-icons/fa";

export default function VenueDetailPage() {
  const { venueId } = useParams();
  const { theme } = useTheme();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [venue, setVenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    console.log("VenueDetailPage mounted or venueId changed:", venueId);
    fetchVenueDetails();
  }, [venueId]);

  const fetchVenueDetails = async () => {
    try {
      setLoading(true);
      console.log("Fetching venue details for ID:", venueId);
      const response = await axios.get(`/api/v1/venue/${venueId}`);
      
      if (response.data.success) {
        console.log("Venue details fetched successfully:", response.data.data);
        setVenue(response.data.data);
        setError("");
      } else {
        console.warn("Failed to fetch venue details response:", response);
        setError("Failed to fetch venue details");
        toast.error("Failed to fetch venue details");
      }
    } catch (error) {
      console.error("Error fetching venue details:", error);
      setError("Failed to load venue details");
      toast.error("Failed to load venue details");
    } finally {
      setLoading(false);
      console.log("Loading finished");
    }
  };

  const handleBookNow = () => {
    console.log("handleBookNow clicked. currentUser:", currentUser, "venueId:", venueId);
    if (!currentUser) {
      console.log("User not logged in, redirecting to login.");
      toast.error("Please login to book this venue");
      navigate('/login');
      return;
    }
    console.log("User logged in, navigating to booking page.");
    navigate(`/booking/${venueId}`);
  };

  const handleImageChange = (index) => setCurrentImageIndex(index);

  const handlePreviousImage = () => {
    setCurrentImageIndex(prev => prev === 0 ? (venue.photos.length - 1) : prev - 1);
  };

  const handleNextImage = () => {
    setCurrentImageIndex(prev => prev === (venue.photos.length - 1) ? 0 : prev + 1);
  };

  const toggleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    toast.success(isBookmarked ? "Removed from bookmarks" : "Added to bookmarks");
  };

  const shareVenue = () => {
    if (navigator.share) {
      navigator.share({
        title: venue.name,
        text: `Check out ${venue.name} - ${venue.description}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const getAmenityIcon = (amenity) => {
    const iconMap = {
      parking: <FaParking className="text-green-500" />,
      shower: <FaShower className="text-blue-500" />,
      wifi: <FaWifi className="text-purple-500" />,
      cafe: <FaCoffee className="text-orange-500" />,
      first_aid: <FaFirstAid className="text-red-500" />,
      changing_room: <FaUsers className="text-indigo-500" />,
      equipment_rental: <FaTrophy className="text-yellow-500" />,
      coaching: <FaTrophy className="text-yellow-500" />,
      locker_room: <FaUsers className="text-indigo-500" />,
      water_dispenser: <FaCoffee className="text-blue-500" />
    };
    return iconMap[amenity] || <FaTrophy className="text-gray-500" />;
  };

  const formatPrice = (price) => `₹${parseFloat(price).toFixed(2)}`;

  const renderRating = (rating) => {
    if (!rating || rating === 0) return <span className="text-gray-400">No rating yet</span>;

    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const stars = [];

    for (let i = 0; i < fullStars; i++) stars.push(<FaStar key={i} className="text-yellow-400" />);
    if (hasHalfStar) stars.push(<FaStar key="half" className="text-yellow-400 opacity-50" />);

    return (
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-1">{stars}</div>
        <span className="font-semibold text-lg">{rating.toFixed(1)}</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="max-w-6xl mx-auto animate-pulse">
          <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded-lg mb-8"></div>
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-8"></div>
        </div>
      </div>
    );
  }

  if (error || !venue) {
    return (
      <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="max-w-6xl mx-auto text-center">
          <div className="mb-8">
            <Link to="/home" className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700">
              <FaArrowLeft />
              <span>Back to Venues</span>
            </Link>
          </div>
          <div className="text-red-500 text-xl mb-4">{error || "Venue not found"}</div>
          <button 
            onClick={fetchVenueDetails}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <div className="mb-8">
          <Link to="/home" className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors">
            <FaArrowLeft />
            <span>Back to Venues</span>
          </Link>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Images & Info */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="relative">
              <div className="relative h-96 rounded-lg overflow-hidden">
                <img
                  src={venue.photos?.[currentImageIndex] || "https://source.unsplash.com/800x600/?stadium,sports"}
                  alt={venue.name}
                  className="w-full h-full object-cover"
                />
                {/* Arrows */}
                {venue.photos && venue.photos.length > 1 && (
                  <>
                    <button
                      onClick={handlePreviousImage}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all"
                      aria-label="Previous Image"
                    >
                      ←
                    </button>
                    <button
                      onClick={handleNextImage}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all"
                      aria-label="Next Image"
                    >
                      →
                    </button>
                  </>
                )}
              </div>
              {/* Thumbnails */}
              {venue.photos && venue.photos.length > 1 && (
                <div className="flex space-x-2 mt-4 overflow-x-auto">
                  {venue.photos.map((photo, i) => (
                    <button
                      key={i}
                      onClick={() => handleImageChange(i)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                        i === currentImageIndex ? 'border-blue-500' : 'border-gray-300 dark:border-gray-600'
                      }`}
                      aria-label={`Select image ${i + 1}`}
                    >
                      <img src={photo} alt={`${venue.name} ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Venue Details */}
            <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{venue.name}</h1>
                  <div className="flex items-center space-x-4 text-gray-600 dark:text-gray-400">
                    <div className="flex items-center space-x-1">
                      <FaMapMarkerAlt />
                      <span>{venue.location || "Location not specified"}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <FaClock />
                      <span>{formatPrice(venue.price_per_hour)}/hr</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={toggleBookmark}
                    className={`p-2 rounded-full transition-colors ${
                      isBookmarked
                        ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                    aria-label="Toggle bookmark"
                  >
                    <FaBookmark />
                  </button>
                  <button
                    onClick={shareVenue}
                    className="p-2 rounded-full bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    aria-label="Share venue"
                  >
                    <FaShare />
                  </button>
                </div>
              </div>

              <div className="mb-6">{renderRating(venue.rating)}</div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3">About this venue</h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{venue.description}</p>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3">Sports Supported</h3>
                <div className="flex flex-wrap gap-2">
                  {venue.sports_supported?.map((sport, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 rounded-full text-sm font-medium"
                    >
                      {sport.charAt(0).toUpperCase() + sport.slice(1)}
                    </span>
                  ))}
                </div>
              </div>

              {venue.amenities && venue.amenities.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-3">Amenities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {venue.amenities.map((amenity, i) => (
                      <div key={i} className="flex items-center space-x-2">
                        {getAmenityIcon(amenity)}
                        <span className="text-sm capitalize">{amenity.replace('_', ' ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Booking Card & Owner Info */}
          <div className="space-y-6">
            <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg sticky top-8`}>
              <h3 className="text-xl font-semibold mb-4">Book this venue</h3>
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Price per hour</span>
                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">{formatPrice(venue.price_per_hour)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Rating</span>
                  <div className="flex items-center space-x-1">
                    <FaStar className="text-yellow-400" />
                    <span className="font-semibold">{venue.rating ? venue.rating.toFixed(1) : 'N/A'}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Location</span>
                  <span className="text-sm text-right">{venue.location}</span>
                </div>
              </div>

              <button
                onClick={handleBookNow}
                className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors text-lg"
              >
                Book Now
              </button>

              <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
                Instant confirmation • Free cancellation
              </p>
            </div>

            {venue.owner && (
              <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
                <h3 className="text-xl font-semibold mb-4">Venue Owner</h3>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 dark:text-blue-400 font-semibold text-lg">
                      {venue.owner.fullName?.charAt(0) || 'O'}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{venue.owner.fullName || 'Owner'}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{venue.owner.email}</p>
                    <button className="mt-2 inline-flex items-center gap-2 px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <FaEnvelope />
                      Contact Owner
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Call-to-Action */}
        <div className="mt-12 text-center">
          <div className={`p-8 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <h2 className="text-2xl font-bold mb-4">Ready to book this venue?</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Don't miss out on this amazing sports facility. Book now and secure your spot!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleBookNow}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors text-lg"
              >
                Book Now - {formatPrice(venue.price_per_hour)}/hr
              </button>
              <Link
                to="/home"
                className="px-8 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-lg"
              >
                Browse More Venues
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
