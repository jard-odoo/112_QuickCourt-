import React, { useEffect, useState } from "react";
import axios from "../axios";
import { useLocation } from "react-router-dom";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function CourtManagement() {
  const query = useQuery();
  const venueIdFromQuery = query.get("venueId");
  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState(venueIdFromQuery || "");
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", sportType: "", pricePerHour: "", operatingHours: "" });
  const [editingCourt, setEditingCourt] = useState(null);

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
    if (venueIdFromQuery && venues.length > 0) {
      setSelectedVenue(venueIdFromQuery);
    }
  }, [venueIdFromQuery, venues]);

  useEffect(() => {
    const fetchCourts = async () => {
      if (!selectedVenue) return;
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(`/api/v1/court/venues/${selectedVenue}/courts`);
        setCourts(res.data.data || []);
      } catch (err) {
        setError("Failed to load courts");
      } finally {
        setLoading(false);
      }
    };
    fetchCourts();
  }, [selectedVenue]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourt) {
        await axios.put(`/api/v1/court/${editingCourt._id}`, form);
      } else {
        await axios.post(`/api/v1/court/venues/${selectedVenue}/courts`, form);
      }
      window.location.reload();
    } catch (err) {
      alert("Failed to save court");
    }
  };

  const handleEdit = (court) => {
    setEditingCourt(court);
    setForm({
      name: court.name,
      sportType: court.sportType,
      pricePerHour: court.pricePerHour,
      operatingHours: court.operatingHours,
    });
  };

  const handleDelete = async (courtId) => {
    if (!window.confirm("Delete this court?")) return;
    try {
      await axios.delete(`/api/v1/court/${courtId}`);
      window.location.reload();
    } catch (err) {
      alert("Failed to delete court");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Court Management</h1>
      <div className="mb-4">
        <label>Select Venue: </label>
        <select value={selectedVenue} onChange={e => setSelectedVenue(e.target.value)} className="border p-2 rounded">
          <option value="">-- Select --</option>
          {venues.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
        </select>
      </div>
      {selectedVenue && (
        <>
          <form onSubmit={handleSubmit} className="mb-8 space-y-3">
            <input name="name" value={form.name} onChange={handleChange} placeholder="Court Name" className="w-full border p-2 rounded" required />
            <input name="sportType" value={form.sportType} onChange={handleChange} placeholder="Sport Type" className="w-full border p-2 rounded" required />
            <input name="pricePerHour" value={form.pricePerHour} onChange={handleChange} placeholder="Price Per Hour" className="w-full border p-2 rounded" required />
            <input name="operatingHours" value={form.operatingHours} onChange={handleChange} placeholder="Operating Hours" className="w-full border p-2 rounded" />
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">{editingCourt ? "Update Court" : "Add Court"}</button>
          </form>
          <h2 className="text-lg font-semibold mb-2">Courts</h2>
          {loading ? <div>Loading courts...</div> : error ? <div className="text-red-500">{error}</div> : (
            <div className="space-y-4">
              {courts.map((court) => (
                <div key={court._id} className="border rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="font-bold">{court.name}</div>
                    <div>Sport: {court.sportType}</div>
                    <div>Price: ₹{court.pricePerHour}</div>
                    <div>Hours: {court.operatingHours}</div>
                  </div>
                  <div className="flex gap-2 mt-2 md:mt-0">
                    <button className="bg-yellow-500 text-white px-3 py-1 rounded" onClick={() => handleEdit(court)}>Edit</button>
                    <button className="bg-red-600 text-white px-3 py-1 rounded" onClick={() => handleDelete(court._id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
