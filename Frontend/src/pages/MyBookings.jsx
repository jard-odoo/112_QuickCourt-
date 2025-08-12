import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContex";
import { useTheme } from "../context/ThemeContext";
import { Link } from "react-router-dom";
import axios from "../axios";

import {
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaClock,
  FaCreditCard,
} from "react-icons/fa";

export default function MyBookings() {
  const { currentUser } = useAuth();
  const { theme } = useTheme();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [justBookedVenue, setJustBookedVenue] = useState(null);

  useEffect(() => {
    const bookedVenue = localStorage.getItem("justBookedVenue");
    if (bookedVenue) {
      setJustBookedVenue(bookedVenue);
    }
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");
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
      fetchBookings();
    } catch (err) {
      console.error("Payment error:", err);
      alert(err.response?.data?.message || "Payment failed. Please try again.");
    }
  };

  const getStatusBadge = (booking) => {
    const { status, approvalStatus, paymentStatus } = booking;

    if (status === "cancelled")
      return (
        <span className="inline-block px-2 py-1 rounded-full bg-red-600 text-white text-xs font-semibold">
          Cancelled
        </span>
      );
    if (status === "completed")
      return (
        <span className="inline-block px-2 py-1 rounded-full bg-green-600 text-white text-xs font-semibold">
          Completed
        </span>
      );
    if (approvalStatus === "rejected")
      return (
        <span className="inline-block px-2 py-1 rounded-full bg-red-700 text-white text-xs font-semibold">
          Rejected
        </span>
      );
    if (approvalStatus === "pending")
      return (
        <span className="inline-block px-2 py-1 rounded-full bg-yellow-500 text-white text-xs font-semibold">
          Pending Approval
        </span>
      );
    if (approvalStatus === "queued")
      return (
        <span className="inline-block px-2 py-1 rounded-full bg-purple-700 text-white text-xs font-semibold">
          Queued
        </span>
      );
    if (approvalStatus === "approved" && paymentStatus === "pending")
      return (
        <span className="inline-block px-2 py-1 rounded-full bg-orange-500 text-white text-xs font-semibold">
          Approved - Payment Pending
        </span>
      );
    if (approvalStatus === "approved" && paymentStatus === "paid")
      return (
        <span className="inline-block px-2 py-1 rounded-full bg-green-500 text-white text-xs font-semibold">
          Confirmed
        </span>
      );

    return (
      <span className="inline-block px-2 py-1 rounded-full bg-gray-500 text-white text-xs font-semibold">
        Unknown
      </span>
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const dateObj = new Date(dateStr);
    return dateObj.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-500">Loading your bookings...</p>
      </div>
    );

  if (error)
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-red-600">{error}</p>
      </div>
    );

  return (
    <div
      className={`max-w-3xl mx-auto p-6 ${
        theme === "dark" ? "bg-gray-900 text-white" : "bg-white text-gray-900"
      } min-h-screen`}
    >
      <h2 className="text-2xl font-bold mb-6">My Bookings</h2>

      {justBookedVenue && (
        <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
          Booking for venue <strong>{justBookedVenue}</strong> completed!
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="text-center mt-12 space-y-4">
          {!justBookedVenue && (
            <p className="text-lg text-gray-600">
              You haven't made any venue bookings yet.
            </p>
          )}
          <Link
            to="/venues"
            className="inline-block px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Browse Venues
          </Link>
        </div>
      ) : (
        <ul className="space-y-6">
          {bookings.map((booking) => {
            const timeSlot =
              booking.startTime && booking.endTime
                ? `${booking.startTime} - ${booking.endTime}`
                : "N/A";

            return (
              <li
                key={booking._id}
                className={`p-5 rounded shadow ${
                  theme === "dark"
                    ? "bg-gray-800 border border-gray-700"
                    : "bg-gray-50 border border-gray-200"
                }`}
              >
                <h3 className="text-lg font-semibold mb-2">
                  Booking ID:{" "}
                  {booking._id ? booking._id.slice(-8).toUpperCase() : "N/A"}
                </h3>
                <p className="flex items-center space-x-2 mb-1">
                  <FaMapMarkerAlt />
                  <span>{booking.court?.venue?.name || "N/A"}</span>
                </p>
                <p className="flex items-center space-x-2 mb-1">
                  <FaCalendarAlt />
                  <span>{formatDate(booking.date)}</span>
                </p>
                <p className="flex items-center space-x-2 mb-2">
                  <FaClock />
                  <span>{timeSlot}</span>
                </p>

                <div className="mb-3">{getStatusBadge(booking)}</div>

                {booking.approvalStatus === "approved" &&
                  booking.paymentStatus === "pending" && (
                    <button
                      onClick={() => handlePayment(booking._id)}
                      className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                    >
                      <FaCreditCard />
                      <span>Pay Now</span>
                    </button>
                  )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
