import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "../axios";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function Booking() {
  const query = useQuery();
  const courtId = query.get("courtId");
  const venueId = query.get("venueId");
  const navigate = useNavigate();

  const [court, setCourt] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchCourtAndAvailability = async () => {
      setLoading(true);
      setError("");
      try {
        // Fetch court details (from venue API, or you can use a dedicated endpoint if available)
        const venueRes = await axios.get(`/api/v1/venue/${venueId}`);
        const foundCourt = venueRes.data.data.courts.find((c) => c._id === courtId);
        setCourt(foundCourt);
        // Fetch availability
        const availRes = await axios.get(`/api/v1/availability/courts/${courtId}/availability`);
        setAvailability(availRes.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load booking info");
      } finally {
        setLoading(false);
      }
    };
    if (courtId && venueId) fetchCourtAndAvailability();
  }, [courtId, venueId]);

  const handleBook = async () => {
    if (!selectedSlot) return;
    setBooking(true);
    setError("");
    setSuccess("");
    try {
      await axios.post("/api/v1/booking", {
        courtId,
        venueId,
        slot: selectedSlot,
      });
      setSuccess("Booking successful! Redirecting to My Bookings...");
      setTimeout(() => navigate("/mybookings"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading booking info...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
  if (!court) return <div className="p-8 text-center">Court not found.</div>;

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Book: {court.name}</h1>
      <div className="mb-2">Sport: {court.sportType}</div>
      <div className="mb-2">Price: ₹{court.pricePerHour}</div>
      <div className="mb-4">Operating Hours: {court.operatingHours}</div>
      <h2 className="text-lg font-semibold mb-2">Available Time Slots</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        {availability.length > 0 ? (
          availability.map((slot) => (
            <button
              key={slot._id}
              className={`px-4 py-2 rounded border ${selectedSlot === slot.time ? "bg-blue-600 text-white" : "bg-white"}`}
              disabled={slot.isBooked || slot.isBlocked}
              onClick={() => setSelectedSlot(slot.time)}
            >
              {slot.time} {slot.isBooked ? "(Booked)" : slot.isBlocked ? "(Blocked)" : ""}
            </button>
          ))
        ) : (
          <div>No available slots.</div>
        )}
      </div>
      <div className="mb-4 font-bold">Total: ₹{court.pricePerHour}</div>
      <button
        className="bg-green-600 text-white px-6 py-2 rounded"
        disabled={!selectedSlot || booking}
        onClick={handleBook}
      >
        {booking ? "Booking..." : "Confirm Booking"}
      </button>
      {success && <div className="mt-4 text-green-600">{success}</div>}
      {error && <div className="mt-4 text-red-500">{error}</div>}
    </div>
  );
}
