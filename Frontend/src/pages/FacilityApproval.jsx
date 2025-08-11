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
        setError(
          err.response?.data?.message || "Failed to load pending venues"
        );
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
    } catch {
      alert(`Failed to ${action} venue`);
    } finally {
      setActionLoading("");
    }
  };

  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      <header className="px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-6xl mx-auto text-2xl font-bold">
          🏟 Facility Approval
        </div>
      </header>

      <main className="flex-grow px-6 md:px-10 py-10 max-w-6xl mx-auto w-full space-y-6">
        {loading ? (
          <p className="text-gray-300">Loading pending facilities...</p>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : pending.length === 0 ? (
          <p className="text-gray-400">No pending facilities found.</p>
        ) : (
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg space-y-4">
            {pending.map((venue) => (
              <div
                key={venue._id}
                className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-3 last:border-none"
              >
                <div>
                  <h3 className="text-lg font-semibold">{venue.name}</h3>
                  <p className="text-gray-300">{venue.address}</p>
                </div>
                <div className="mt-3 md:mt-0 space-x-3">
                  <button
                    onClick={() => handleAction(venue._id, "approve")}
                    disabled={actionLoading === venue._id + "approve"}
                    className="bg-green-500 hover:bg-green-600 px-4 py-1 rounded"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleAction(venue._id, "reject")}
                    disabled={actionLoading === venue._id + "reject"}
                    className="bg-red-500 hover:bg-red-600 px-4 py-1 rounded"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} QuickCourt. All rights reserved.
      </footer>
    </div>
  );
}
