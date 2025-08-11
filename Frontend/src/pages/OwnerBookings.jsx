import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContex.jsx";
import { useTheme } from "../context/ThemeContext";
import axios from "../axios";
import { FaCalendarAlt, FaClock, FaUser, FaMapMarkerAlt, FaCheckCircle, FaTimesCircle, FaClock as FaClockIcon, FaCreditCard, FaFilter, FaSync } from "react-icons/fa";
import { getSocket } from "../utils/socket";

export default function OwnerBookings() {
  const { currentUser } = useAuth();
  const { theme } = useTheme();
  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState("");
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  useEffect(() => {
    fetchVenues();
  }, []);

  useEffect(() => {
    if (selectedVenue) {
      fetchBookings();
    }
  }, [selectedVenue]);

  useEffect(() => {
    applyFilters();
  }, [bookings, statusFilter, approvalFilter, paymentFilter, dateFilter]);

  useEffect(() => {
    const socket = getSocket();
    const refresh = () => fetchBookings();
    socket.on("booking:pending", refresh);
    socket.on("booking:updated", refresh);
    return () => {
      socket.off("booking:pending", refresh);
      socket.off("booking:updated", refresh);
    };
  }, [selectedVenue]);

  const fetchVenues = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/v1/owner/venues");
      setVenues(response.data.data.venues || []);
      if (response.data.data.venues.length > 0) {
        setSelectedVenue(response.data.data.venues[0]._id);
      }
    } catch (err) {
      console.error("Error fetching venues:", err);
      setError(err.response?.data?.message || "Failed to load venues");
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    if (!selectedVenue) return;
    
    setBookingsLoading(true);
    try {
      const response = await axios.get(`/api/v1/owner/venues/${selectedVenue}/bookings`);
      setBookings(response.data.data.bookings || []);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
      setBookings([]);
    } finally {
      setBookingsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...bookings];

    if (statusFilter) {
      filtered = filtered.filter(booking => booking.status === statusFilter);
    }

    if (approvalFilter) {
      filtered = filtered.filter(booking => booking.approvalStatus === approvalFilter);
    }

    if (paymentFilter) {
      filtered = filtered.filter(booking => booking.paymentStatus === paymentFilter);
    }

    if (dateFilter) {
      const filterDate = new Date(dateFilter);
      filtered = filtered.filter(booking => {
        const bookingDate = new Date(booking.date);
        return bookingDate.toDateString() === filterDate.toDateString();
      });
    }

    setFilteredBookings(filtered);
  };

  const handleApprovalAction = async (bookingId, action, notes = "", rejectionReason = "") => {
    try {
      await axios.put(`/api/v1/owner/bookings/${bookingId}/approval`, {
        action,
        notes,
        rejectionReason
      });
      
      // Refresh the bookings list
      fetchBookings();
      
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
      
      // Refresh the bookings list
      fetchBookings();
      
      alert("Payment confirmed successfully!");
    } catch (err) {
      console.error("Payment confirmation error:", err);
      alert(err.response?.data?.message || "Failed to confirm payment");
    }
  };

  const getStatusBadge = (booking) => {
    const { status, approvalStatus, paymentStatus } = booking;
    
    if (status === "cancelled") {
      return (
        <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
          Cancelled
        </span>
      );
    }
    
    if (status === "completed") {
      return (
        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
          Completed
        </span>
      );
    }
    
    if (approvalStatus === "rejected") {
      return (
        <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
          Rejected
        </span>
      );
    }
    
    if (approvalStatus === "pending") {
      return (
        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
          Pending Approval
        </span>
      );
    }
    
    if (approvalStatus === "queued") {
      return (
        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
          Queued
        </span>
      );
    }
    
    if (approvalStatus === "approved" && paymentStatus === "pending") {
      return (
        <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
          Approved - Payment Pending
        </span>
      );
    }
    
    if (approvalStatus === "approved" && paymentStatus === "paid") {
      return (
        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
          Confirmed
        </span>
      );
    }
    
    return (
      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">
        Unknown
      </span>
    );
  };

  const getStatusIcon = (booking) => {
    const { status, approvalStatus, paymentStatus } = booking;
    
    if (status === "cancelled" || approvalStatus === "rejected") {
      return <FaTimesCircle className="text-red-500" />;
    }
    
    if (status === "completed" || (approvalStatus === "approved" && paymentStatus === "paid")) {
      return <FaCheckCircle className="text-green-500" />;
    }
    
    if (approvalStatus === "pending") {
      return <FaClockIcon className="text-yellow-500" />;
    }
    
    if (approvalStatus === "queued") {
      return <FaClockIcon className="text-blue-500" />;
    }
    
    if (approvalStatus === "approved" && paymentStatus === "pending") {
      return <FaCreditCard className="text-orange-500" />;
    }
    
    return <FaClockIcon className="text-gray-500" />;
  };

  if (loading) {
    return (
      <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="max-w-7xl mx-auto text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading venues...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
        <div className="max-w-7xl mx-auto text-center">
          <div className="text-red-500 mb-4">
            <FaTimesCircle className="w-12 h-12 mx-auto" />
          </div>
          <h1 className="text-2xl font-bold mb-4">Error Loading Venues</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button 
            onClick={fetchVenues}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen py-8 px-4 ${theme === 'dark' ? 'bg-black text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold pt-10 mb-6">Manage Venue Bookings</h1>
        
        {/* Venue Selection */}
        <div className="mb-6">
          <label htmlFor="venue-select" className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">
            Select Venue
          </label>
          <select
            id="venue-select"
            value={selectedVenue}
            onChange={(e) => setSelectedVenue(e.target.value)}
            className="block w-full max-w-xs px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
          >
            {venues.map((venue) => (
              <option key={venue._id} value={venue._id}>
                {venue.name}
              </option>
            ))}
          </select>
        </div>

        {/* Filters */}
        {selectedVenue && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
            <div className="flex items-center space-x-2 mb-4">
              <FaFilter className="text-gray-500" />
              <h2 className="text-lg font-semibold">Filters</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                >
                  <option value="">All Statuses</option>
                  <option value="pending_approval">Pending Approval</option>
                  <option value="approved">Approved</option>
                  <option value="booked">Booked</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Approval Status
                </label>
                <select
                  value={approvalFilter}
                  onChange={(e) => setApprovalFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                >
                  <option value="">All Approval Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="queued">Queued</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Payment Status
                </label>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                >
                  <option value="">All Payment Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            
            <div className="mt-4 flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Showing {filteredBookings.length} of {bookings.length} bookings
              </span>
              <button
                onClick={() => {
                  setStatusFilter("");
                  setApprovalFilter("");
                  setPaymentFilter("");
                  setDateFilter("");
                }}
                className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}

        {/* Bookings List */}
        {selectedVenue && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Bookings</h2>
              <button
                onClick={fetchBookings}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <FaSync />
                <span>Refresh</span>
              </button>
            </div>

            {bookingsLoading ? (
              <div className="text-center py-8">Loading bookings...</div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {bookings.length === 0 ? "No bookings found for this venue" : "No bookings match the current filters"}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Court
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Date & Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredBookings.map((booking) => (
                      <tr key={booking._id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getStatusIcon(booking)}
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                {booking.user?.fullName || 'N/A'}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                {booking.user?.email || 'N/A'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {booking.court?.name || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {booking.date ? new Date(booking.date).toLocaleDateString() : 'N/A'}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {booking.startTime && booking.endTime ? `${booking.startTime} - ${booking.endTime}` : 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            ₹{booking.priceTotal || 0}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(booking)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {booking.approvalStatus === 'pending' && (
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => handleApprovalAction(booking._id, 'approve')}
                                className="text-green-600 hover:text-green-900 bg-green-100 px-2 py-1 rounded text-xs hover:bg-green-200"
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
                                className="text-blue-600 hover:text-blue-900 bg-green-100 px-2 py-1 rounded text-xs hover:bg-green-200"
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
                                className="text-red-600 hover:text-red-900 bg-red-100 px-2 py-1 rounded text-xs hover:bg-red-200"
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
                                className="text-purple-600 hover:text-purple-900 bg-purple-100 px-2 py-1 rounded text-xs hover:bg-purple-200"
                              >
                                Queue
                              </button>
                            </div>
                          )}
                          
                          {booking.approvalStatus === 'approved' && booking.paymentStatus === 'pending' && (
                            <button
                              onClick={() => handleConfirmPayment(booking._id)}
                              className="text-green-600 hover:text-green-900 bg-green-100 px-3 py-1 rounded text-xs hover:bg-green-200"
                            >
                              Confirm Payment
                            </button>
                          )}
                          
                          {booking.approvalStatus === 'approved' && booking.paymentStatus === 'paid' && (
                            <span className="text-green-600 bg-green-100 px-3 py-1 rounded text-xs">
                              Confirmed
                            </span>
                          )}
                          
                          {booking.approvalStatus === 'rejected' && (
                            <span className="text-red-600 bg-red-100 px-3 py-1 rounded text-xs">
                              Rejected
                            </span>
                          )}
                          
                          {booking.approvalStatus === 'queued' && (
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => handleApprovalAction(booking._id, 'approve')}
                                className="text-green-600 hover:text-green-900 bg-green-100 px-2 py-1 rounded text-xs hover:bg-green-200"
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
                                className="text-red-600 hover:text-red-900 bg-red-100 px-2 py-1 rounded text-xs hover:bg-red-200"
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
            )}
          </div>
        )}
      </div>
    </div>
  );
}
