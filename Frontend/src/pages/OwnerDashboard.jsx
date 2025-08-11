import React, { useEffect, useState } from "react";
import axios from "../axios";
import { getSocket } from "../utils/socket";

export default function OwnerDashboard() {
  const [stats, setStats] = useState(null);
  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState("");
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approvalsLoading, setApprovalsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const [statsRes, venuesRes] = await Promise.all([
          axios.get("/api/v1/owner/dashboard"),
          axios.get("/api/v1/owner/venues")
        ]);
        setStats(statsRes.data.data);
        setVenues(venuesRes.data.data.venues);
        if (venuesRes.data.data.venues.length > 0) {
          setSelectedVenue(venuesRes.data.data.venues[0]._id);
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedVenue) {
      fetchPendingApprovals();
    }
  }, [selectedVenue]);

  useEffect(() => {
    const socket = getSocket();
    const handlePending = (payload) => {
      // Only prepend if for same venue
      const venueName = payload?.booking?.court?.venue?.name;
      // We cannot match by id easily because name only populated; refresh list instead
      fetchPendingApprovals();
    };
    const handleUpdated = () => fetchPendingApprovals();

    socket.on("booking:pending", handlePending);
    socket.on("booking:updated", handleUpdated);

    return () => {
      socket.off("booking:pending", handlePending);
      socket.off("booking:updated", handleUpdated);
    };
  }, [selectedVenue]);

  const fetchPendingApprovals = async () => {
    if (!selectedVenue) return;
    
    setApprovalsLoading(true);
    try {
      const res = await axios.get(`/api/v1/owner/venues/${selectedVenue}/pending-approvals`);
      setPendingApprovals(res.data.data.bookings || []);
    } catch (err) {
      console.error("Failed to fetch pending approvals:", err);
      setPendingApprovals([]);
    } finally {
      setApprovalsLoading(false);
    }
  };

  const handleApprovalAction = async (bookingId, action, notes = "", rejectionReason = "") => {
    try {
      await axios.put(`/api/v1/owner/bookings/${bookingId}/approval`, {
        action,
        notes,
        rejectionReason
      });
      
      // Refresh the approvals list
      fetchPendingApprovals();
      
      // Show success message
      alert(`Booking ${action}d successfully!`);
    } catch (err) {
      console.error("Approval action error:", err);
      alert(err.response?.data?.message || `Failed to ${action} booking`);
    }
  };

  const handleConfirmPayment = async (bookingId) => {
    try {
      await axios.put(`/api/v1/owner/bookings/${bookingId}/confirm-payment`);
      
      // Refresh the approvals list
      fetchPendingApprovals();
      
      alert("Payment confirmed successfully!");
    } catch (err) {
      console.error("Payment confirmation error:", err);
      alert(err.response?.data?.message || "Failed to confirm payment");
    }
  };

  if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Owner Dashboard</h1>
      
      {stats ? (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-blue-100 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold">{stats.venueStats?.total || 0}</div>
              <div>Total Venues</div>
            </div>
            <div className="bg-green-100 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold">{stats.courtStats?.total || 0}</div>
              <div>Total Courts</div>
            </div>
            <div className="bg-yellow-100 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold">{stats.bookingStats?.total || 0}</div>
              <div>Total Bookings</div>
            </div>
            <div className="bg-purple-100 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold">₹{stats.earningsStats?.total || 0}</div>
              <div>Total Earnings</div>
            </div>
          </div>

          {/* Venue Selection */}
          <div className="mb-6">
            <label htmlFor="venue-select" className="block text-sm font-medium text-gray-700 mb-2">
              Select Venue to Manage
            </label>
            <select
              id="venue-select"
              value={selectedVenue}
              onChange={(e) => setSelectedVenue(e.target.value)}
              className="block w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              {venues.map((venue) => (
                <option key={venue._id} value={venue._id}>
                  {venue.name}
                </option>
              ))}
            </select>
          </div>

          {/* Pending Approvals Section */}
          {selectedVenue && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Pending Booking Approvals</h2>
                <button
                  onClick={fetchPendingApprovals}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Refresh
                </button>
              </div>

              {approvalsLoading ? (
                <div className="text-center py-8">Loading approvals...</div>
              ) : pendingApprovals.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No pending approvals found</div>
              ) : (
                <div className="bg-white border rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            User
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Court
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date & Time
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {pendingApprovals.map((booking) => (
                          <tr key={booking._id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {booking.user?.fullName || 'N/A'}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {booking.user?.email || 'N/A'}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {booking.court?.name || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {booking.date ? new Date(booking.date).toLocaleDateString() : 'N/A'}
                              </div>
                              <div className="text-sm text-gray-500">
                                {booking.startTime && booking.endTime ? `${booking.startTime} - ${booking.endTime}` : 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                ₹{booking.priceTotal || 0}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                booking.approvalStatus === 'pending' 
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : booking.approvalStatus === 'approved'
                                  ? 'bg-green-100 text-green-800'
                                  : booking.approvalStatus === 'rejected'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}>
                                {booking.approvalStatus ? (booking.approvalStatus.charAt(0).toUpperCase() + booking.approvalStatus.slice(1)) : 'Unknown'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              {booking.approvalStatus === 'pending' && (
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleApprovalAction(booking._id, 'approve')}
                                    className="text-green-600 hover:text-green-900 bg-green-100 px-3 py-1 rounded-md hover:bg-green-200"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => {
                                      const notes = prompt("Add notes (optional):");
                                      if (notes !== null) {
                                        handleApprovalAction(booking._id, 'approve', notes);
                                      }
                                    }}
                                    className="text-blue-600 hover:text-blue-900 bg-blue-100 px-3 py-1 rounded-md hover:bg-blue-200"
                                  >
                                    Approve with Notes
                                  </button>
                                  <button
                                    onClick={() => {
                                      const reason = prompt("Rejection reason:");
                                      if (reason !== null) {
                                        handleApprovalAction(booking._id, 'reject', '', reason);
                                      }
                                    }}
                                    className="text-red-600 hover:text-red-900 bg-red-100 px-3 py-1 rounded-md hover:bg-red-200"
                                  >
                                    Reject
                                  </button>
                                  <button
                                    onClick={() => {
                                      const notes = prompt("Add notes (optional):");
                                      if (notes !== null) {
                                        handleApprovalAction(booking._id, 'queue', notes);
                                      }
                                    }}
                                    className="text-purple-600 hover:text-purple-900 bg-purple-100 px-3 py-1 rounded-md hover:bg-purple-200"
                                  >
                                    Queue
                                  </button>
                                </div>
                              )}
                              
                              {booking.approvalStatus === 'approved' && booking.paymentStatus === 'pending' && (
                                <button
                                  onClick={() => handleConfirmPayment(booking._id)}
                                  className="text-green-600 hover:text-green-900 bg-green-100 px-3 py-1 rounded-md hover:bg-green-200"
                                >
                                  Confirm Payment
                                </button>
                              )}
                              
                              {booking.approvalStatus === 'approved' && booking.paymentStatus === 'paid' && (
                                <span className="text-green-600 bg-green-100 px-3 py-1 rounded-md">
                                  Confirmed
                                </span>
                              )}
                              
                              {booking.approvalStatus === 'rejected' && (
                                <span className="text-red-600 bg-red-100 px-3 py-1 rounded-md">
                                  Rejected
                                </span>
                              )}
                              
                              {booking.approvalStatus === 'queued' && (
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleApprovalAction(booking._id, 'approve')}
                                    className="text-green-600 hover:text-green-900 bg-green-100 px-3 py-1 rounded-md hover:bg-green-200"
                                  >
                                    Approve Now
                                  </button>
                                  <button
                                    onClick={() => {
                                      const reason = prompt("Rejection reason:");
                                      if (reason !== null) {
                                        handleApprovalAction(booking._id, 'reject', '', reason);
                                      }
                                    }}
                                    className="text-red-600 hover:text-red-900 bg-red-100 px-3 py-1 rounded-md hover:bg-red-200"
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Charts Placeholder */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2">Booking Trends</h2>
            <div className="bg-white border rounded-lg p-4">(Charts Placeholder)</div>
          </div>
        </>
      ) : (
        <div>No dashboard data available.</div>
      )}
    </div>
  );
}
