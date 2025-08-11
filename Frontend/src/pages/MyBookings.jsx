import React, { useState, useEffect } from "react";

import { useAuth } from "../context/AuthContex";
import { useTheme } from "../context/ThemeContext";

import { Link } from "react-router-dom";

import axios from "../axios";

import {
  FaArrowLeft,
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaCreditCard,
} from "react-icons/fa";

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
      fetchBookings();
    } catch (err) {
      console.error("Payment error:", err);
      alert(err.response?.data?.message || "Payment failed. Please try again.");
    }
  };

  const getStatusBadge = (booking) => {
    const { status, approvalStatus, paymentStatus } = booking;
    if (status === "cancelled")
      return <span className="badge cancelled">Cancelled</span>;
    if (status === "completed")
      return <span className="badge completed">Completed</span>;
    if (approvalStatus === "rejected")
      return <span className="badge rejected">Rejected</span>;
    if (approvalStatus === "pending")
      return <span className="badge pending">Pending Approval</span>;
    if (approvalStatus === "queued")
      return <span className="badge queued">Queued</span>;
    if (approvalStatus === "approved" && paymentStatus === "pending")
      return (
        <span className="badge payment-pending">
          Approved - Payment Pending
        </span>
      );
    if (approvalStatus === "approved" && paymentStatus === "paid")
      return <span className="badge confirmed">Confirmed</span>;

    return <span className="badge unknown">Unknown</span>;
  };

  if (loading) return <p>Loading your bookings...</p>;
  if (error) return <p>{error}</p>;
  if (bookings.length === 0)
    return (
      <div>
        <p>You haven't made any venue bookings yet.</p>
        <Link to="/venues">Browse Venues</Link>
      </div>
    );

  return (
    <div className={`my-bookings-container ${theme}`}>
      <h2>My Bookings</h2>
      <ul className="booking-list">
        {bookings.map((booking) => (
          <li key={booking._id} className="booking-item">
            <h3>
              Booking ID:{" "}
              {booking._id ? booking._id.slice(-8).toUpperCase() : "N/A"}
            </h3>
            <p>
              <FaMapMarkerAlt /> Venue: {booking.venueName || "N/A"}
            </p>
            <p>
              <FaCalendarAlt /> Date: {booking.date || "N/A"}
            </p>
            <p>
              <FaClock /> Time Slot: {booking.timeSlot || "N/A"}
            </p>
            {getStatusBadge(booking)}
            {booking.approvalStatus === "approved" &&
              booking.paymentStatus === "pending" && (
                <button onClick={() => handlePayment(booking._id)}>
                  <FaCreditCard /> Pay Now
                </button>
              )}
          </li>
        ))}
      </ul>
    </div>
  );
}
