import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContex";
import { useTheme } from "../context/ThemeContext";
import { Link } from "react-router-dom";
import axios from "../axios";
import { FaMapMarkerAlt, FaCalendarAlt, FaClock, FaCreditCard } from "react-icons/fa";

export default function MyBookings() {
  const { currentUser } = useAuth();
  const { theme } = useTheme();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [justBookedVenue, setJustBookedVenue] = useState(null);

  useEffect(() => {
    fetchBookings();

    // Read "justBookedVenue" from localStorage and show message
    const justBooked = localStorage.getItem("justBookedVenue");
    if (justBooked) {
      setJustBookedVenue(justBooked);
      // Clear after 10 seconds
      setTimeout(() => {
        localStorage.removeItem("justBookedVenue");
        setJustBookedVenue(null);
      }, 10000);
    }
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

    const baseBadgeClass =
      "inline-block px-3 py-1 rounded-full text-xs font-semibold";

    if (status === "cancelled")
      return <span className={`${baseBadgeClass} bg-red-600 text-white`}>Cancelled</span>;
    if (status === "completed")
      return <span className={`${baseBadgeClass} bg-green-600 text-white`}>Completed</span>;
    if (approvalStatus === "rejected")
      return <span className={`${baseBadgeClass} bg-red-700 text-white`}>Rejected</span>;
    if (approvalStatus === "pending")
      return <span className={`${baseBadgeClass} bg-yellow-500 text-white`}>Pending Approval</span>;
    if (approvalStatus === "queued")
      return <span className={`${baseBadgeClass} bg-purple-600 text-white`}>Queued</span>;
    if (approvalStatus === "approved" && paymentStatus === "pending")
      return <span className={`${baseBadgeClass} bg-orange-500 text-white`}>Approved - Payment Pending</span>;
    if (approvalStatus === "approved" && paymentStatus === "paid")
      return <span className={`${baseBadgeClass} bg-teal-600 text-white`}>Confirmed</span>;

    return <span className={`${baseBadgeClass} bg-gray-400 text-gray-900`}>Unknown</span>;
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
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading your bookings...
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600 font-semibold">
        {error}
      </div>
    );

  if (bookings.length === 0)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4 px-4 text-center text-gray-600">
        <img
          src="https://cdn-icons-png.flaticon.com/512/4076/4076549.png"
          alt="No bookings"
          className="w-32 h-32 opacity-50"
        />
        <p className="text-lg font-semibold">You haven't made any venue bookings yet.</p>
        <Link
          to="/venues"
          className="inline-block mt-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Browse Venues
        </Link>
      </div>
    );

  return (
    <div className={`min-h-screen max-w-4xl mx-auto px-4 py-10 ${theme === "dark" ? "text-gray-200" : "text-gray-900"}`}>
      {/* Just Booked Notification */}
      {justBookedVenue && (
        <div className="mb-8 bg-green-100 border border-green-400 text-green-700 px-6 py-4 rounded-lg shadow-md flex items-center justify-between">
          <p className="font-semibold">
            🎉 Booking for venue <span className="underline">{justBookedVenue}</span> completed!
          </p>
          <button
            onClick={() => {
              setJustBookedVenue(null);
              localStorage.removeItem("justBookedVenue");
            }}
            className="text-green-700 font-bold hover:text-green-900"
            aria-label="Close notification"
          >
            &times;
          </button>
        </div>
      )}

      <h1 className="text-3xl font-extrabold mb-8 text-center">My Bookings</h1>

      <ul className="space-y-6">
        {bookings.map((booking) => {
          const timeSlot =
            booking.startTime && booking.endTime
              ? `${booking.startTime} - ${booking.endTime}`
              : "N/A";

          return (
            <li
              key={booking._id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold tracking-wide">
                  Booking ID:{" "}
                  <span className="text-blue-600 dark:text-blue-400">
                    {booking._id ? booking._id.slice(-8).toUpperCase() : "N/A"}
                  </span>
                </h3>
                {getStatusBadge(booking)}
              </div>

              <p className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                <FaMapMarkerAlt /> <span>Venue: {booking.court?.venue?.name || "N/A"}</span>
              </p>
              <p className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                <FaCalendarAlt /> <span>Date: {formatDate(booking.date)}</span>
              </p>
              <p className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 mb-4">
                <FaClock /> <span>Time Slot: {timeSlot}</span>
              </p>

              {booking.approvalStatus === "approved" &&
                booking.paymentStatus === "pending" && (
                  <button
                    onClick={() => handlePayment(booking._id)}
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition"
                  >
                    <FaCreditCard />
                    Pay Now
                  </button>
                )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
