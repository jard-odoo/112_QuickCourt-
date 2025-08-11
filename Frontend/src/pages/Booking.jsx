import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "../axios";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function Booking() {
  const query = useQuery();
  const courtId = query.get("courtId");
  const venueId = query.get("venueId");
  const navigate = useNavigate();

  const [court, setCourt] = useState(null);
  const [venue, setVenue] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStartTime, setSelectedStartTime] = useState("");
  const [selectedEndTime, setSelectedEndTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Generate time slots from 6 AM to 10 PM
  const timeSlots = [];
  for (let hour = 6; hour <= 22; hour++) {
    timeSlots.push(`${hour.toString().padStart(2, '0')}:00`);
  }

  useEffect(() => {
    const fetchCourtAndVenue = async () => {
      if (!courtId || !venueId) {
        setError("Missing court or venue information");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      try {
        // Fetch venue details
        const venueRes = await axios.get(`/api/v1/venue/${venueId}`);
        setVenue(venueRes.data.data);
        
        // Find the specific court
        const foundCourt = venueRes.data.data.courts.find((c) => c._id === courtId);
        if (!foundCourt) {
          setError("Court not found");
          setLoading(false);
          return;
        }
        setCourt(foundCourt);
        
        // Set default date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setSelectedDate(tomorrow.toISOString().split('T')[0]);
        
        // Set default time to 1 hour slot
        setSelectedStartTime("18:00");
        setSelectedEndTime("19:00");
      } catch (err) {
        console.error("Error fetching venue:", err);
        setError(err.response?.data?.message || "Failed to load booking info");
      } finally {
        setLoading(false);
      }
    };
    
    fetchCourtAndVenue();
  }, [courtId, venueId]);

  const handleBook = async () => {
    if (!selectedDate || !selectedStartTime || !selectedEndTime) {
      setError("Please select date and time slots");
      return;
    }

    if (selectedStartTime >= selectedEndTime) {
      setError("End time must be after start time");
      return;
    }

    setBooking(true);
    setError("");
    setSuccess("");
    
    try {
      const response = await axios.post("/api/v1/bookings", {
        courtId,
        date: selectedDate,
        startTime: selectedStartTime,
        endTime: selectedEndTime,
      });
      
      setSuccess("Booking request submitted successfully! Waiting for owner approval. Redirecting to My Bookings...");
      setTimeout(() => navigate("/mybookings"), 2000);
    } catch (err) {
      console.error("Booking error:", err);
      setError(err.response?.data?.message || "Booking failed. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  const calculateTotalPrice = () => {
    if (!court || !selectedStartTime || !selectedEndTime) return 0;
    
    const startHour = parseInt(selectedStartTime.split(':')[0]);
    const startMinute = parseInt(selectedStartTime.split(':')[1]);
    const endHour = parseInt(selectedEndTime.split(':')[0]);
    const endMinute = parseInt(selectedEndTime.split(':')[1]);
    
    const totalMinutes = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
    const totalHours = totalMinutes / 60;
    
    return Math.round(totalHours * court.pricePerHour * 100) / 100;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading booking info...</p>
        </div>
      </div>
    );
  }

  if (error && !court) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-4">Error Loading Booking</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={() => window.history.back()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!court) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Court Not Found</h1>
          <p className="text-gray-600 mb-6">The requested court could not be found.</p>
          <button 
            onClick={() => window.history.back()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold mb-6">Book Court</h1>
          
          {/* Venue and Court Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h2 className="text-xl font-semibold mb-3">Venue & Court Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600">Venue:</p>
                <p className="font-semibold">{venue?.name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-600">Court:</p>
                <p className="font-semibold">{court.name}</p>
              </div>
              <div>
                <p className="text-gray-600">Sport Type:</p>
                <p className="font-semibold">{court.sportType}</p>
              </div>
              <div>
                <p className="text-gray-600">Price per Hour:</p>
                <p className="font-semibold">₹{court.pricePerHour}</p>
              </div>
            </div>
          </div>

          {/* Date Selection */}
          <div className="mb-6">
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
              Select Date
            </label>
            <input
              type="date"
              id="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Time Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-2">
                Start Time
              </label>
              <select
                id="startTime"
                value={selectedStartTime}
                onChange={(e) => setSelectedStartTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                {timeSlots.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-2">
                End Time
              </label>
              <select
                id="endTime"
                value={selectedEndTime}
                onChange={(e) => setSelectedEndTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                {timeSlots.map((time) => (
                  <option key={time} value={time} disabled={time <= selectedStartTime}>
                    {time}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold mb-3">Booking Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600">Date:</p>
                <p className="font-semibold">{selectedDate ? new Date(selectedDate).toLocaleDateString() : 'Not selected'}</p>
              </div>
              <div>
                <p className="text-gray-600">Time:</p>
                <p className="font-semibold">
                  {selectedStartTime && selectedEndTime ? `${selectedStartTime} - ${selectedEndTime}` : 'Not selected'}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Duration:</p>
                <p className="font-semibold">
                  {selectedStartTime && selectedEndTime ? 
                    `${Math.round(((parseInt(selectedEndTime.split(':')[0]) * 60 + parseInt(selectedEndTime.split(':')[1])) - 
                     (parseInt(selectedStartTime.split(':')[0]) * 60 + parseInt(selectedStartTime.split(':')[1]))) / 60)} hours` : 
                    'Not selected'
                  }
                </p>
              </div>
              <div>
                <p className="text-gray-600">Total Price:</p>
                <p className="font-semibold text-green-600">₹{calculateTotalPrice()}</p>
              </div>
            </div>
          </div>

          {/* Important Notice */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  <strong>Important:</strong> Your booking request will be sent to the venue owner for approval. 
                  You will be notified once it's reviewed. Payment will be required after approval.
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="text-center">
            <button
              className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              disabled={!selectedDate || !selectedStartTime || !selectedEndTime || booking}
              onClick={handleBook}
            >
              {booking ? "Submitting Request..." : "Submit Booking Request"}
            </button>
          </div>

          {/* Messages */}
          {success && (
            <div className="mt-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
              {success}
            </div>
          )}
          {error && (
            <div className="mt-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
