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
  const [venue, setVenue] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStartTime, setSelectedStartTime] = useState("");
  const [selectedEndTime, setSelectedEndTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const timeSlots = [];
  for (let hour = 6; hour <= 22; hour++) {
    timeSlots.push(`${hour.toString().padStart(2, "0")}:00`);
  }

  useEffect(() => {
    const fetchCourtAndVenue = async () => {
      if (!courtId || !venueId) {
        setError("Missing court or venue information");
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const venueRes = await axios.get(`/api/v1/venue/${venueId}`);
        setVenue(venueRes.data.data);
        const foundCourt = venueRes.data.data.courts.find(
          (c) => c._id === courtId
        );
        if (!foundCourt) {
          setError("Court not found");
          setLoading(false);
          return;
        }
        setCourt(foundCourt);
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setSelectedDate(tomorrow.toISOString().split("T")[0]);
        setSelectedStartTime("18:00");
        setSelectedEndTime("19:00");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load booking info");
      } finally {
        setLoading(false);
      }
    };
    fetchCourtAndVenue();
  }, [courtId, venueId]);

  const calculateTotalPrice = () => {
    if (!court || !selectedStartTime || !selectedEndTime) return 0;
    const startHour = parseInt(selectedStartTime.split(":")[0]);
    const endHour = parseInt(selectedEndTime.split(":")[0]);
    return (endHour - startHour) * court.pricePerHour;
  };

  const handleBook = async () => {
    if (!selectedDate || !selectedStartTime || !selectedEndTime) {
      setError("Please select date and time slots");
      return;
    }
    if (selectedStartTime >= selectedEndTime) {
      setError("End time must be after start time");
      return;
    }
    setBooking(true);
    try {
      await axios.post("/api/v1/bookings", {
        courtId,
        date: selectedDate,
        startTime: selectedStartTime,
        endTime: selectedEndTime,
      });
      setSuccess("Booking confirmed! Redirecting…");
      setTimeout(() => navigate("/mybookings"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="bg-black min-h-screen flex flex-col text-white font-sans">
      {/* HEADER */}
      <header className="w-full px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-4xl mx-auto text-2xl font-bold">
          📅 Book Court
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-grow px-6 md:px-10 py-10 max-w-4xl mx-auto w-full">
        {loading ? (
          <div className="text-gray-300">Loading booking info...</div>
        ) : error ? (
          <div className="text-red-400">{error}</div>
        ) : court && venue ? (
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg space-y-6">
            <h2 className="text-xl font-semibold">
              {venue.name} — {court.name}
            </h2>
            <p className="text-gray-300">{court.sportType}</p>
            <p className="text-gray-300">₹{court.pricePerHour} / hour</p>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
            />

            <div className="grid grid-cols-2 gap-4">
              <select
                value={selectedStartTime}
                onChange={(e) => setSelectedStartTime(e.target.value)}
                className="bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              >
                {timeSlots.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={selectedEndTime}
                onChange={(e) => setSelectedEndTime(e.target.value)}
                className="bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              >
                {timeSlots.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <p className="font-bold">Total: ₹{calculateTotalPrice()}</p>

            {success && <div className="text-green-400">{success}</div>}
            {error && <div className="text-red-400">{error}</div>}

            <button
              onClick={handleBook}
              disabled={booking}
              className="bg-white/10 border border-white/30 hover:bg-white/20 transition px-6 py-2 rounded-lg w-full md:w-auto disabled:opacity-50"
            >
              {booking ? "Booking..." : "Confirm Booking"}
            </button>
          </div>
        ) : null}
      </main>

      {/* FOOTER */}
      <footer className="w-full px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} QuickCourt. All rights reserved.
      </footer>
    </div>
  );
}
