import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContex";
import { useTheme } from "../context/ThemeContext";
import { Link } from "react-router-dom";
import axios from "../axios";
import { FaArrowLeft, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaCheckCircle } from "react-icons/fa";

export default function MyBookings() {
  const { currentUser } = useAuth();
  const { theme } = useTheme();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // For now, we'll just show a success message since we don't have a real booking system yet
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="max-w-4xl mx-auto text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading your bookings...</p>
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
            to="/home"
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
          >
            <FaArrowLeft />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Success Message */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full mb-6">
            <FaCheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Booking Successful!</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
            Your venue has been booked successfully. You'll receive a confirmation email shortly.
          </p>
        </div>

        {/* Booking Summary */}
        <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg mb-8`}>
          <h2 className="text-xl font-semibold mb-4">Booking Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <FaCalendarAlt className="text-blue-500" />
                <span className="text-gray-600 dark:text-gray-400">Date:</span>
                <span className="font-medium">Today</span>
              </div>
              <div className="flex items-center space-x-3">
                <FaClock className="text-blue-500" />
                <span className="text-gray-600 dark:text-gray-400">Time:</span>
                <span className="font-medium">Selected time slot</span>
              </div>
              <div className="flex items-center space-x-3">
                <FaMapMarkerAlt className="text-blue-500" />
                <span className="text-gray-600 dark:text-gray-400">Venue:</span>
                <span className="font-medium">Selected venue</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Status:</span>
                <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 rounded-full text-sm font-medium">
                  Confirmed
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Booking ID:</span>
                <span className="font-mono text-sm">BK-{Date.now().toString().slice(-6)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Total Amount:</span>
                <span className="font-semibold text-green-600 dark:text-green-400">₹0.00</span>
              </div>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg mb-8`}>
          <h2 className="text-xl font-semibold mb-4">What's Next?</h2>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">
                1
              </div>
              <div>
                <h3 className="font-medium">Confirmation Email</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  You'll receive a confirmation email with all the booking details within the next few minutes.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">
                2
              </div>
              <div>
                <h3 className="font-medium">Venue Access</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Arrive at the venue at your scheduled time. Show your booking confirmation to the venue staff.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">
                3
              </div>
              <div>
                <h3 className="font-medium">Enjoy Your Time</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Have a great time at the venue! Don't forget to leave a review after your session.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="text-center space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/home"
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Browse More Venues
            </Link>
            <button className="px-8 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              Download Receipt
            </button>
          </div>
          
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Need help? <button className="text-blue-600 hover:text-blue-700 underline">Contact Support</button>
          </p>
        </div>
      </div>
    </div>
  );
}
