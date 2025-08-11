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
  const [loadingVenues, setLoadingVenues] = useState(false);
  const [loadingCourts, setLoadingCourts] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    sportType: "",
    pricePerHour: "",
    operatingHours: "",
  });
  const [editingCourt, setEditingCourt] = useState(null);

  // Fetch venues on mount
  useEffect(() => {
    const fetchVenues = async () => {
      setLoadingVenues(true);
      setError("");
      try {
        const res = await axios.get("/api/v1/owner/venues");
        setVenues(Array.isArray(res.data.data) ? res.data.data : []);
      } catch {
        setError("Failed to load venues");
      } finally {
        setLoadingVenues(false);
      }
    };
    fetchVenues();
  }, []);

  // If venueIdFromQuery exists and venues loaded, select it
  useEffect(() => {
    if (venueIdFromQuery && venues.length > 0) {
      setSelectedVenue(venueIdFromQuery);
    }
  }, [venueIdFromQuery, venues]);

  // Fetch courts when selectedVenue changes
  useEffect(() => {
    const fetchCourts = async () => {
      if (!selectedVenue) {
        setCourts([]);
        return;
      }
      setLoadingCourts(true);
      setError("");
      try {
        const res = await axios.get(
          `/api/v1/court/venues/${selectedVenue}/courts`
        );
        setCourts(Array.isArray(res.data.data) ? res.data.data : []);
      } catch {
        setError("Failed to load courts");
      } finally {
        setLoadingCourts(false);
      }
    };
    fetchCourts();
  }, [selectedVenue]);

  // Handle form field changes
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Submit new or edited court
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedVenue) {
      alert("Please select a venue first.");
      return;
    }
    try {
      if (editingCourt) {
        await axios.put(`/api/v1/court/${editingCourt._id}`, form);
      } else {
        await axios.post(`/api/v1/court/venues/${selectedVenue}/courts`, form);
      }
      // Reset form & editing state
      setForm({ name: "", sportType: "", pricePerHour: "", operatingHours: "" });
      setEditingCourt(null);
      // Reload courts list
      const res = await axios.get(
        `/api/v1/court/venues/${selectedVenue}/courts`
      );
      setCourts(Array.isArray(res.data.data) ? res.data.data : []);
    } catch {
      alert("Failed to save court");
    }
  };

  // Load court info into form for editing
  const handleEdit = (court) => {
    setEditingCourt(court);
    setForm({
      name: court.name,
      sportType: court.sportType,
      pricePerHour: court.pricePerHour,
      operatingHours: court.operatingHours,
    });
  };

  // Delete court and refresh list
  const handleDelete = async (courtId) => {
    if (!window.confirm("Delete this court?")) return;
    try {
      await axios.delete(`/api/v1/court/${courtId}`);
      setCourts((prev) => prev.filter((court) => court._id !== courtId));
      // Clear edit form if deleted court was being edited
      if (editingCourt && editingCourt._id === courtId) {
        setEditingCourt(null);
        setForm({ name: "", sportType: "", pricePerHour: "", operatingHours: "" });
      }
    } catch {
      alert("Failed to delete court");
    }
  };

  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      {/* HEADER */}
      <header className="px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-6xl mx-auto text-2xl font-bold">🎾 Court Management</div>
      </header>

      {/* MAIN */}
      <main className="flex-grow px-6 md:px-10 py-10 max-w-6xl mx-auto w-full space-y-10">
        {/* Venue Selection */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg">
          <label className="text-gray-300 block mb-2">Select Venue</label>
          {loadingVenues ? (
            <p className="text-gray-300">Loading venues...</p>
          ) : (
            <select
              value={selectedVenue}
              onChange={(e) => setSelectedVenue(e.target.value)}
              className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
            >
              <option value="">-- Select Venue --</option>
              {venues.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Courts List */}
        {loadingCourts ? (
          <p className="text-gray-300">Loading courts...</p>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : (
          selectedVenue && (
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-semibold mb-4">Courts</h3>
              {courts.length === 0 ? (
                <p>No courts found.</p>
              ) : (
                <ul className="space-y-3">
                  {courts.map((court) => (
                    <li
                      key={court._id}
                      className="flex justify-between items-center border-b border-white/10 pb-2"
                    >
                      <span>
                        {court.name} — ₹{court.pricePerHour}/hr
                      </span>
                      <div className="space-x-3">
                        <button
                          onClick={() => handleEdit(court)}
                          className="bg-white/10 border border-white/30 px-3 py-1 rounded hover:bg-white/20"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(court._id)}
                          className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        )}

        {/* Add/Edit Form */}
        {selectedVenue && (
          <form
            onSubmit={handleSubmit}
            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg space-y-4"
          >
            <h3 className="text-xl font-semibold mb-2">
              {editingCourt ? "Edit Court" : "Add Court"}
            </h3>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Court Name"
              className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              required
            />
            <input
              name="sportType"
              value={form.sportType}
              onChange={handleChange}
              placeholder="Sport Type"
              className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              required
            />
            <input
              name="pricePerHour"
              type="number"
              value={form.pricePerHour}
              onChange={handleChange}
              placeholder="Price Per Hour"
              className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              required
            />
            <input
              name="operatingHours"
              value={form.operatingHours}
              onChange={handleChange}
              placeholder="Operating Hours"
              className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              required
            />
            <button
              type="submit"
              className="bg-white/10 border border-white/30 hover:bg-white/20 px-6 py-2 rounded-lg"
            >
              Save
            </button>
          </form>
        )}
      </main>

      {/* FOOTER */}
      <footer className="px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} QuickCourt. All rights reserved.
      </footer>
    </div>
  );
}
