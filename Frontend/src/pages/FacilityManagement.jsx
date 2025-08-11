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
      setError("");
      try {
        const res = await axios.get("/api/v1/owner/venues");
        setVenues(res.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load venues");
      } finally {
        setLoading(false);
      }
    };
    fetchVenues();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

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
      alert(err.response?.data?.message || "Failed to save venue");
    }
  };

  const handleEdit = (venue) => {
    setSelectedVenue(venue);
    setForm({ name: venue.name, address: venue.address, description: venue.description });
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
    } catch (err) {
      alert(err.response?.data?.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading venues...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Facility Management</h1>
      <form onSubmit={handleSubmit} className="mb-8 space-y-3">
        <input name="name" value={form.name} onChange={handleChange} placeholder="Venue Name" className="w-full border p-2 rounded" required />
        <input name="address" value={form.address} onChange={handleChange} placeholder="Address" className="w-full border p-2 rounded" required />
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="w-full border p-2 rounded" />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">{selectedVenue ? "Update Venue" : "Add Venue"}</button>
      </form>
      <h2 className="text-lg font-semibold mb-2">Your Venues</h2>
      <div className="space-y-4">
        {venues.map((venue) => (
          <div key={venue._id} className="border rounded-lg p-4">
            <div className="font-bold">{venue.name}</div>
            <div>{venue.address}</div>
            <div>{venue.description}</div>
            <div className="mt-1">
              <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${venue.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                {venue.status === 'approved' ? 'Approved' : 'Pending Approval'}
              </span>
              {venue.status !== 'approved' && (
                <span className="ml-2 text-yellow-600 text-xs">Waiting for admin approval.</span>
              )}
            </div>
            <button className="mt-2 bg-yellow-500 text-white px-3 py-1 rounded" onClick={() => handleEdit(venue)}>Edit</button>
            <div className="mt-2">
              <input type="file" onChange={e => setImageFile(e.target.files[0])} />
              <button className="bg-green-600 text-white px-3 py-1 rounded ml-2" onClick={() => handleImageUpload(venue._id)} disabled={uploading}>{uploading ? "Uploading..." : "Upload Image"}</button>
            </div>
            {venue.images && venue.images.length > 0 && (
              <div className="flex gap-2 mt-2">
                {venue.images.map((img, idx) => (
                  <img key={idx} src={img} alt="Venue" className="h-16 rounded" />
                ))}
              </div>
            )}
            <div className="mt-2">
              <a href={`/owner/court-management?venueId=${venue._id}`} className="text-blue-600 underline text-sm">Manage Courts</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
