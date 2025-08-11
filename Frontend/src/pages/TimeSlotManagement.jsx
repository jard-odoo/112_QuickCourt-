import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function TimeSlotManagement() {
  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState("");
  const [courts, setCourts] = useState([]);
  const [selectedCourt, setSelectedCourt] = useState("");
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [slot, setSlot] = useState("");
  const [blockLoading, setBlockLoading] = useState("");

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
    const fetchCourts = async () => {
      if (!selectedVenue) return;
      try {
        const res = await axios.get(`/api/v1/court/venues/${selectedVenue}/courts`);
        setCourts(res.data.data || []);
      } catch (err) {
        setError("Failed to load courts");
      }
    };
    fetchCourts();
  }, [selectedVenue]);

  useEffect(() => {
    const fetchAvailability = async () => {
      if (!selectedCourt) return;
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(`/api/v1/availability/courts/${selectedCourt}/availability`);
        setAvailability(res.data.data || []);
      } catch (err) {
        setError("Failed to load availability");
      } finally {
        setLoading(false);
      }
    };
    fetchAvailability();
  }, [selectedCourt]);

  const handleSetAvailability = async (e) => {
    e.preventDefault();
    if (!slot) return;
    setLoading(true);
    try {
      await axios.post(`/api/v1/availability/courts/${selectedCourt}/availability`, { slot });
      window.location.reload();
    } catch (err) {
      alert("Failed to set availability");
    } finally {
      setLoading(false);
    }
  };

  const handleBlock = async (availabilityId) => {
    setBlockLoading(availabilityId);
    try {
      await axios.patch(`/api/v1/availability/${availabilityId}/block`);
      window.location.reload();
    } catch (err) {
      alert("Failed to block slot");
    } finally {
      setBlockLoading("");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Time Slot Management</h1>
      <div className="mb-4">
        <label>Select Venue: </label>
        <select value={selectedVenue} onChange={e => setSelectedVenue(e.target.value)} className="border p-2 rounded">
          <option value="">-- Select --</option>
          {venues.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
        </select>
      </div>
      {selectedVenue && (
        <div className="mb-4">
          <label>Select Court: </label>
          <select value={selectedCourt} onChange={e => setSelectedCourt(e.target.value)} className="border p-2 rounded">
            <option value="">-- Select --</option>
            {courts.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
      )}
      {selectedCourt && (
        <>
          <form onSubmit={handleSetAvailability} className="mb-6 flex gap-2">
            <input value={slot} onChange={e => setSlot(e.target.value)} placeholder="Time Slot (e.g. 10:00-11:00)" className="border p-2 rounded" required />
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Set Availability</button>
          </form>
          <h2 className="text-lg font-semibold mb-2">Availability</h2>
          {loading ? <div>Loading...</div> : error ? <div className="text-red-500">{error}</div> : (
            <div className="space-y-2">
              {availability.map((a) => (
                <div key={a._id} className="border rounded p-2 flex items-center gap-4">
                  <div>{a.time} {a.isBooked ? "(Booked)" : a.isBlocked ? "(Blocked)" : "(Available)"}</div>
                  {!a.isBlocked && !a.isBooked && (
                    <button className="bg-red-600 text-white px-3 py-1 rounded" onClick={() => handleBlock(a._id)} disabled={blockLoading === a._id}>{blockLoading === a._id ? "Blocking..." : "Block"}</button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
