import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContex";
import axios from "../axios";
import { toast } from "react-toastify";
import { 
  FaArrowLeft, 
  FaCalendarAlt, 
  FaClock, 
  FaMapMarkerAlt, 
  FaStar,
  FaCreditCard,
  FaCheckCircle
} from "react-icons/fa";

export default function BookingPage() {
  const { venueId } = useParams();
  const { theme } = useTheme();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [venue, setVenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    date: "",
    startTime: "",
    endTime: "",
    hours: 1,
    totalPrice: 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchVenueDetails();
  }, [venueId]);

  useEffect(() => {
    if (venue && bookingData.hours) {
      setBookingData(prev => ({
        ...prev,
        totalPrice: venue.price_per_hour * bookingData.hours
      }));
    }
  }, [venue, bookingData.hours]);

  const fetchVenueDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/v1/venue/${venueId}`);
      
      if (response.data.success) {
        setVenue(response.data.data);
      } else {
        toast.error("Failed to fetch venue details");
        navigate('/home');
      }
    } catch (error) {
      console.error('Error fetching venue details:', error);
      toast.error("Failed to load venue details");
      navigate('/home');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBookingData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleHoursChange = (hours) => {
    setBookingData(prev => ({
      ...prev,
      hours: parseInt(hours)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      toast.error("Please login to book this venue");
      navigate('/login');
      return;
    }

    // Validation
    if (!bookingData.date || !bookingData.startTime || !bookingData.endTime) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (bookingData.hours < 1) {
      toast.error("Please select at least 1 hour");
      return;
    }

    setIsSubmitting(true);

    try {
      // For now, just show success message
      // In a real app, you'd send this to your booking API
      toast.success("Booking request submitted successfully!");
      
      // Simulate API call delay
      setTimeout(() => {
        navigate('/mybookings');
      }, 2000);
      
    } catch (error) {
      console.error('Error submitting booking:', error);
      toast.error("Failed to submit booking request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatPrice = (price) => {
    return `₹${parseFloat(price).toFixed(2)}`;
  };

  const renderRating = (rating) => {
    if (!rating || rating === 0) return <span className="text-gray-400">No rating yet</span>;
    
    return (
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-1">
          {Array.from({ length: 5 }, (_, i) => (
            <FaStar 
              key={i} 
              className={i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"} 
            />
          ))}
        </div>
        <span className="font-semibold">{rating.toFixed(1)}</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
              <div className="space-y-4">
                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!venue) {
    return (
      <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-red-500 text-xl mb-4">Venue not found</div>
          <Link to="/home" className="text-blue-600 hover:text-blue-700">
            Back to Venues
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <div className="mb-8">
          <Link 
            to={`/venue/${venueId}`}
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
          >
            <FaArrowLeft />
            <span>Back to Venue</span>
          </Link>
        </div>

        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Book {venue.name}</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Select your preferred date and time to book this venue
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Booking Form */}
          <div className="space-y-6">
            <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
              <h2 className="text-xl font-semibold mb-6">Booking Details</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Date Selection */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    <FaCalendarAlt className="inline mr-2" />
                    Select Date *
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={bookingData.date}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                      theme === 'dark' 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    required
                  />
                </div>

                {/* Time Selection */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      <FaClock className="inline mr-2" />
                      Start Time *
                    </label>
                    <input
                      type="time"
                      name="startTime"
                      value={bookingData.startTime}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      <FaClock className="inline mr-2" />
                      End Time *
                    </label>
                    <input
                      type="time"
                      name="endTime"
                      value={bookingData.endTime}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      required
                    />
                  </div>
                </div>

                {/* Hours Selection */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Duration (Hours)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map(hours => (
                      <button
                        key={hours}
                        type="button"
                        onClick={() => handleHoursChange(hours)}
                        className={`py-2 px-3 rounded-lg border transition-colors ${
                          bookingData.hours === hours
                            ? 'bg-blue-600 text-white border-blue-600'
                            : theme === 'dark'
                              ? 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {hours}h
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3 rounded-lg font-semibold text-lg transition-colors ${
                    isSubmitting
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <FaCreditCard />
                      <span>Confirm Booking</span>
                    </div>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column - Venue Summary & Pricing */}
          <div className="space-y-6">
            {/* Venue Summary */}
            <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
              <h3 className="text-xl font-semibold mb-4">Venue Summary</h3>
              
              <div className="space-y-4">
                {/* Venue Image */}
                <div className="relative h-48 rounded-lg overflow-hidden">
                  <img
                    src={venue.photos?.[0] || "https://source.unsplash.com/400x300/?stadium,sports"}
                    alt={venue.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Venue Details */}
                <div>
                  <h4 className="text-lg font-semibold mb-2">{venue.name}</h4>
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center space-x-2">
                      <FaMapMarkerAlt />
                      <span>{venue.location}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <FaStar />
                      {renderRating(venue.rating)}
                    </div>
                  </div>
                </div>

                {/* Sports Supported */}
                <div>
                  <h5 className="font-medium mb-2">Sports Supported</h5>
                  <div className="flex flex-wrap gap-1">
                    {venue.sports_supported?.map((sport, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 rounded-full text-xs"
                      >
                        {sport.charAt(0).toUpperCase() + sport.slice(1)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing Summary */}
            <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
              <h3 className="text-xl font-semibold mb-4">Pricing Summary</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span>Price per hour</span>
                  <span>{formatPrice(venue.price_per_hour)}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span>Duration</span>
                  <span>{bookingData.hours} hour(s)</span>
                </div>
                
                <hr className="border-gray-300 dark:border-gray-600" />
                
                <div className="flex justify-between items-center text-lg font-semibold">
                  <span>Total Amount</span>
                  <span className="text-green-600 dark:text-green-400">
                    {formatPrice(bookingData.totalPrice)}
                  </span>
                </div>
              </div>

              {/* Booking Info */}
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="flex items-start space-x-3">
                  <FaCheckCircle className="text-blue-600 dark:text-blue-400 mt-1 flex-shrink-0" />
                  <div className="text-sm text-blue-800 dark:text-blue-200">
                    <p className="font-medium">What's included:</p>
                    <ul className="mt-1 space-y-1">
                      <li>• Full access to the venue</li>
                      <li>• All sports equipment available</li>
                      <li>• Clean facilities and amenities</li>
                      <li>• 24/7 customer support</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 text-center">
          <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
            <h3 className="text-xl font-semibold mb-2">Need help with your booking?</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Our customer support team is here to help you with any questions
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                Contact Support
              </button>
              <Link
                to="/home"
                className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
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
