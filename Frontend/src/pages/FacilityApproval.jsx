import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function FacilityApproval() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  useEffect(() => {
    const fetchPending = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get("/api/v1/venue/admin/pending");
        setPending(res.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load pending venues");
      } finally {
        setLoading(false);
      }
    };
    fetchPending();
  }, []);

  const handleAction = async (venueId, action) => {
    setActionLoading(venueId + action);
    try {
      await axios.patch(`/api/v1/venue/${venueId}/${action}`);
      setPending((prev) => prev.filter((v) => v._id !== venueId));
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action} venue`);
    } finally {
      setActionLoading("");
    }
  };

  if (loading) return <div className="p-8 text-center">Loading pending venues...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Facility Approval</h1>
      {pending.length === 0 ? (
        <div>No pending venues.</div>
      ) : (
        <div className="space-y-4">
          {pending.map((venue) => (
            <div key={venue._id} className="border rounded-lg p-4">
              <div className="font-bold">{venue.name}</div>
              <div>{venue.address}</div>
              <div>{venue.description}</div>
              <div className="flex gap-2 mt-2">
                <button className="bg-green-600 text-white px-3 py-1 rounded" onClick={() => handleAction(venue._id, "approve")}
                  disabled={actionLoading === venue._id + "approve"}>{actionLoading === venue._id + "approve" ? "Approving..." : "Approve"}</button>
                <button className="bg-red-600 text-white px-3 py-1 rounded" onClick={() => handleAction(venue._id, "reject")}
                  disabled={actionLoading === venue._id + "reject"}>{actionLoading === venue._id + "reject" ? "Rejecting..." : "Reject"}</button>
              </div>
              {venue.images && venue.images.length > 0 && (
                <div className="flex gap-2 mt-2">
                  {venue.images.map((img, idx) => (
                    <img key={idx} src={img} alt="Venue" className="h-16 rounded" />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
