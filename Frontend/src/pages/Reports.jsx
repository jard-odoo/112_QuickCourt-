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
        setReports(res.data.data.reports || []); // <-- Make sure to access the reports array
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load reports");
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-700">
        Loading reports...
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600 px-4 text-center">
        {error}
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded shadow-md min-h-screen">
      <h2 className="text-2xl font-semibold mb-6 border-b border-gray-200 pb-3">
        Admin Reports
      </h2>

      {reports.length === 0 ? (
        <p className="text-gray-500 text-center py-10">No reports found.</p>
      ) : (
        <ul className="space-y-6">
          {reports.map((report) => (
            <li
              key={report._id}
              className="border rounded p-4 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-lg font-semibold mb-2">
                {report.title || "Untitled Report"}
              </h3>
              <p className="text-gray-700 mb-2">
                {report.description || "No description available."}
              </p>
              <p className="text-sm text-gray-500">
                Status:{" "}
                <span className="capitalize font-medium">
                  {report.status || "Unknown"}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
