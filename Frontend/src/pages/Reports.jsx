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

  if (loading) return <p>Loading reports...</p>;
  if (error) return <p className="error-msg">{error}</p>;

  return (
    <div className="reports-container">
      <h2>Admin Reports</h2>
      {reports.length === 0 ? (
        <p>No reports found.</p>
      ) : (
        <ul className="reports-list">
          {reports.map((report) => (
            <li key={report._id} className="report-item">
              <h3>{report.title || "Untitled Report"}</h3>
              <p>{report.description || "No description available."}</p>
              <p>Status: {report.status || "Unknown"}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
