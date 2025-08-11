import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function OwnerBookings() {
  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState("");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const res = await axios.get("/api/v1/owner/venues");
        setVenues(res.data.data || []);
      } catch (err) {
        setError("Failed to load venues");
      }
    };
    fetchVenues();
  }, []);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!selectedVenue) return;
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(`/api/v1/owner/venues/${selectedVenue}/bookings`);
        setBookings(res.data.data || []);
      } catch (err) {
        setError("Failed to load bookings");
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [selectedVenue]);

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Owner Bookings</h1>
      <div className="mb-4">
        <label>Select Venue: </label>
        <select value={selectedVenue} onChange={e => setSelectedVenue(e.target.value)} className="border p-2 rounded">
          <option value="">-- Select --</option>
          {venues.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
        </select>
      </div>
      {loading ? <div>Loading bookings...</div> : error ? <div className="text-red-500">{error}</div> : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="border rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <div className="font-bold">User: {b.userName || b.user?.fullName}</div>
                <div>Court: {b.courtName || b.court?.name}</div>
                <div>Time: {b.time || b.slot}</div>
                <div>Status: <span className={b.status === "Cancelled" ? "text-red-500" : "text-green-600"}>{b.status}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
