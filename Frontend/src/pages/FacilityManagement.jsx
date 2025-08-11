import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function FacilityManagement() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", address: "", description: "" });
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchVenues = async () => {
      setLoading(true);
      try {
        const res = await axios.get("/api/v1/owner/venues");

        // DEBUG: Check what data is coming back from API
        console.log("Venues response data:", res.data.data);

        // Defensive: if res.data.data is an array, set it, else empty array
        if (Array.isArray(res.data.data)) {
          setVenues(res.data.data);
        } else if (res.data.data && Array.isArray(res.data.data.venues)) {
          // In case API sends object with .venues array inside
          setVenues(res.data.data.venues);
        } else {
          setVenues([]);
          setError("Unexpected data format received for venues");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load venues");
      } finally {
        setLoading(false);
      }
    };
    fetchVenues();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedVenue) {
        await axios.put(`/api/v1/venue/${selectedVenue._id}`, form);
      } else {
        await axios.post("/api/v1/venue", form);
      }
      window.location.reload();
    } catch (err) {
      alert("Failed to save venue");
    }
  };

  const handleEdit = (venue) => {
    setSelectedVenue(venue);
    setForm({
      name: venue.name,
      address: venue.address,
      description: venue.description,
    });
  };

  const handleImageUpload = async (venueId) => {
    if (!imageFile) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append("image", imageFile);
      await axios.post(`/api/v1/venue/${venueId}/images`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      window.location.reload();
    } catch {
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      <header className="px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-6xl mx-auto text-2xl font-bold">
          🏢 Facility Management
        </div>
      </header>

      <main className="flex-grow px-6 md:px-10 py-10 max-w-6xl mx-auto w-full space-y-8">
        {loading ? (
          <p className="text-gray-300">Loading facilities...</p>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : Array.isArray(venues) && venues.length > 0 ? (
          <>
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-semibold mb-4">Your Venues</h3>
              {venues.map((v) => (
                <div
                  key={v._id}
                  className="flex justify-between items-center border-b border-white/10 py-2"
                >
                  <span>{v.name}</span>
                  <div className="space-x-2">
                    <button
                      onClick={() => handleEdit(v)}
                      className="bg-white/10 border border-white/30 px-3 py-1 rounded hover:bg-white/20"
                    >
                      Edit
                    </button>
                    <input
                      type="file"
                      onChange={(e) => setImageFile(e.target.files[0])}
                      className="hidden"
                      id={`upload-${v._id}`}
                    />
                    <label
                      htmlFor={`upload-${v._id}`}
                      className="bg-white/10 border border-white/30 px-3 py-1 rounded hover:bg-white/20 cursor-pointer"
                    >
                      Select Image
                    </label>
                    <button
                      onClick={() => handleImageUpload(v._id)}
                      disabled={uploading}
                      className="bg-blue-500 hover:bg-blue-600 px-3 py-1 rounded"
                    >
                      {uploading ? "Uploading..." : "Upload"}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg space-y-4"
            >
              <h3 className="text-xl font-semibold">
                {selectedVenue ? "Edit Venue" : "Add Venue"}
              </h3>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Venue Name"
                className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
                required
              />
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Address"
                className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
                required
              />
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Description"
                className="w-full bg-transparent border border-white/30 rounded-lg px-4 py-2 text-white"
              />
              <button
                type="submit"
                className="bg-white/10 border border-white/30 hover:bg-white/20 px-6 py-2 rounded-lg"
              >
                Save
              </button>
            </form>
          </>
        ) : (
          <p>No venues available.</p>
        )}
      </main>
    </div>
  );
}
