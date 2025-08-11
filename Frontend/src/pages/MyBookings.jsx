import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get("/api/v1/booking/my-bookings");
        setBookings(res.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load bookings");
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    setCancelling(bookingId);
    try {
      await axios.patch(`/api/v1/booking/${bookingId}/cancel`);
      setBookings((prev) => prev.map((b) => b._id === bookingId ? { ...b, status: "Cancelled" } : b));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to cancel booking");
    } finally {
      setCancelling("");
    }
  };

  if (loading) return <div className="p-8 text-center">Loading bookings...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">My Bookings</h1>
      {bookings.length === 0 ? (
        <div>No bookings found.</div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="border rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <div className="font-bold">{b.venueName || b.venue?.name}</div>
                <div>Court: {b.courtName || b.court?.name}</div>
                <div>Date: {b.date}</div>
                <div>Time: {b.time || b.slot}</div>
                <div>Status: <span className={b.status === "Cancelled" ? "text-red-500" : "text-green-600"}>{b.status}</span></div>
              </div>
              {b.status === "Confirmed" && (
                <button
                  className="mt-4 md:mt-0 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                  disabled={cancelling === b._id}
                  onClick={() => handleCancel(b._id)}
                >
                  {cancelling === b._id ? "Cancelling..." : "Cancel"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
