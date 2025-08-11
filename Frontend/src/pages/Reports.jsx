import React, { useEffect, useState } from "react";
import axios from "../axios";

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get("/api/v1/admin/reports");
        setReports(res.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load reports");
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  // Admin actions (e.g., resolve, ban) would require additional backend endpoints

  if (loading) return <div className="p-8 text-center">Loading reports...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Reports & Moderation</h1>
      {reports.length === 0 ? (
        <div>No reports found.</div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r._id} className="border rounded-lg p-4">
              <div className="font-bold">{r.title || "Report"}</div>
              <div>{r.description}</div>
              <div className="text-sm text-gray-500">Status: {r.status}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
