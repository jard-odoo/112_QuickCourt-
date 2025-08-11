import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContex";
import { useTheme } from "../context/ThemeContext";
import { Link } from "react-router-dom";
import axios from "../axios";
import { FaArrowLeft, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaCheckCircle, FaTimesCircle, FaClock as FaClockIcon, FaCreditCard } from "react-icons/fa";

export default function MyBookings() {
  const { currentUser } = useAuth();
  const { theme } = useTheme();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/v1/bookings/my-bookings");
      setBookings(response.data.data.bookings || []);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setError(err.response?.data?.message || "Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (bookingId) => {
    try {
      await axios.post(`/api/v1/bookings/${bookingId}/pay`);
      alert("Payment processed successfully! Your booking is now confirmed.");
      fetchBookings(); // Refresh the list
    } catch (err) {
      console.error("Payment error:", err);
      alert(err.response?.data?.message || "Payment failed. Please try again.");
    }
  };

  const getStatusBadge = (booking) => {
    const { status, approvalStatus, paymentStatus } = booking;
    
    if (status === "cancelled") {
      return (
        <span className="px-3 py-1 bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 rounded-full text-sm font-medium">
          Cancelled
        </span>
      );
    }
    
    if (status === "completed") {
      return (
        <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 rounded-full text-sm font-medium">
          Completed
        </span>
      );
    }
    
    if (approvalStatus === "rejected") {
      return (
        <span className="px-3 py-1 bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 rounded-full text-sm font-medium">
          Rejected
        </span>
      );
    }
    
    if (approvalStatus === "pending") {
      return (
        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400 rounded-full text-sm font-medium">
          Pending Approval
        </span>
      );
    }
    
    if (approvalStatus === "queued") {
      return (
        <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 rounded-full text-sm font-medium">
          Queued
        </span>
      );
    }
    
    if (approvalStatus === "approved" && paymentStatus === "pending") {
      return (
        <span className="px-3 py-1 bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400 rounded-full text-sm font-medium">
          Approved - Payment Pending
        </span>
      );
    }
    
    if (approvalStatus === "approved" && paymentStatus === "paid") {
      return (
        <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 rounded-full text-sm font-medium">
          Confirmed
        </span>
      );
    }
    
    return (
      <span className="px-3 py-1 bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400 rounded-full text-sm font-medium">
        Unknown
      </span>
    );
  };

  const getStatusIcon = (booking) => {
    const { status, approvalStatus, paymentStatus } = booking;
    
    if (status === "cancelled" || approvalStatus === "rejected") {
      return <FaTimesCircle className="text-red-500" />;
    }
    
    if (status === "completed" || (approvalStatus === "approved" && paymentStatus === "paid")) {
      return <FaCheckCircle className="text-green-500" />;
    }
    
    if (approvalStatus === "pending") {
      return <FaClockIcon className="text-yellow-500" />;
    }
    
    if (approvalStatus === "queued") {
      return <FaClockIcon className="text-blue-500" />;
    }
    
    if (approvalStatus === "approved" && paymentStatus === "pending") {
      return <FaCreditCard className="text-orange-500" />;
    }
    
    return <FaClockIcon className="text-gray-500" />;
  };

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

  if (error) {
    return (
      <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-red-500 mb-4">
            <FaTimesCircle className="w-12 h-12 mx-auto" />
          </div>
          <h1 className="text-2xl font-bold mb-4">Error Loading Bookings</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button 
            onClick={fetchBookings}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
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

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-4">My Bookings</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Track the status of your venue booking requests
          </p>
        </div>

        {/* Bookings List */}
        {bookings.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <FaCalendarAlt className="w-16 h-16 mx-auto" />
            </div>
            <h2 className="text-xl font-semibold mb-2">No Bookings Found</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              You haven't made any venue bookings yet.
            </p>
            <Link
              to="/home"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse Venues
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div 
                key={booking._id} 
                className={`p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg border-l-4 ${
                  booking.approvalStatus === 'approved' && booking.paymentStatus === 'paid'
                    ? 'border-green-500'
                    : booking.approvalStatus === 'rejected' || booking.status === 'cancelled'
                    ? 'border-red-500'
                    : booking.approvalStatus === 'pending'
                    ? 'border-yellow-500'
                    : 'border-blue-500'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(booking)}
                    <div>
                      <h3 className="text-lg font-semibold">
                        {booking.court?.venue?.name || 'Venue'} - {booking.court?.name || 'Court'}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Booking ID: {booking._id ? booking._id.slice(-8).toUpperCase() : 'N/A'}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(booking)}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <FaCalendarAlt className="text-blue-500" />
                      <span className="text-gray-600 dark:text-gray-400">Date:</span>
                      <span className="font-medium">
                        {booking.date ? new Date(booking.date).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <FaClock className="text-blue-500" />
                      <span className="text-gray-600 dark:text-gray-400">Time:</span>
                      <span className="font-medium">
                        {booking.startTime && booking.endTime ? `${booking.startTime} - ${booking.endTime}` : 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <FaMapMarkerAlt className="text-blue-500" />
                      <span className="text-gray-600 dark:text-gray-400">Venue:</span>
                      <span className="font-medium">
                        {booking.court?.venue?.name || 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Total Amount:</span>
                      <span className="font-semibold text-green-600 dark:text-green-400">
                        ₹{booking.priceTotal || 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Created:</span>
                      <span className="font-medium">
                        {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                    {booking.ownerNotes && (
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Owner Notes:</span>
                        <span className="font-medium text-sm max-w-xs text-right">
                          {booking.ownerNotes}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                {booking.approvalStatus === "approved" && booking.paymentStatus === "pending" && (
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Your booking has been approved! Please complete the payment to confirm.
                      </div>
                      <button
                        onClick={() => handlePayment(booking._id)}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                      >
                        <FaCreditCard />
                        <span>Pay Now</span>
                      </button>
                    </div>
                  </div>
                )}

                {booking.approvalStatus === "pending" && (
                  <div className="border-t pt-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Your booking request is pending approval from the venue owner. You'll be notified once it's reviewed.
                    </div>
                  </div>
                )}

                {booking.approvalStatus === "queued" && (
                  <div className="border-t pt-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Your booking has been added to the queue for later review by the venue owner.
                    </div>
                  </div>
                )}

                {booking.approvalStatus === "rejected" && (
                  <div className="border-t pt-4">
                    <div className="text-sm text-red-600 dark:text-red-400">
                      <strong>Rejection Reason:</strong> {booking.rejectionReason || 'No reason provided'}
                    </div>
                  </div>
                )}

                {booking.status === "cancelled" && (
                  <div className="border-t pt-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      This booking has been cancelled.
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="text-center mt-12">
          <Link
            to="/home"
            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Browse More Venues
          </Link>
        </div>
      </div>
    </div>
  );
}
