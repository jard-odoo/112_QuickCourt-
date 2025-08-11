import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../axios";

export default function SingleVenue() {
  const { venueId } = useParams();
  const navigate = useNavigate();
  const [venue, setVenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchVenue = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(`/api/v1/venue/${venueId}`);
        setVenue(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load venue");
      } finally {
        setLoading(false);
      }
    };
    fetchVenue();
  }, [venueId]);

  if (loading) return <div className="p-8 text-center">Loading venue...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
  if (!venue) return <div className="p-8 text-center">Venue not found.</div>;

  return (
    <div className="max-w-5xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-4">{venue.name}</h1>
      <div className="mb-4 text-gray-600">{venue.address}</div>
      <div className="mb-6">{venue.description}</div>
      {/* Gallery */}
      {venue.images && venue.images.length > 0 && (
        <div className="flex gap-4 mb-6 overflow-x-auto">
          {venue.images.map((img, idx) => (
            <img key={idx} src={img} alt="Venue" className="h-40 rounded-lg shadow" />
          ))}
        </div>
      )}
      {/* Amenities */}
      {venue.amenities && venue.amenities.length > 0 && (
        <div className="mb-6">
          <strong>Amenities:</strong> {venue.amenities.join(", ")}
        </div>
      )}
      {/* Courts */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Courts</h2>
        {venue.courts && venue.courts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {venue.courts.map((court) => (
              <div key={court._id} className="border rounded-lg p-4 shadow flex flex-col">
                <div className="font-bold">{court.name}</div>
                <div>Sport: {court.sportType}</div>
                <div>Price: ₹{court.pricePerHour}</div>
                <div>Operating Hours: {court.operatingHours}</div>
                <button
                  className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  onClick={() => navigate(`/booking?courtId=${court._id}&venueId=${venue._id}`)}
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div>No courts available.</div>
        )}
      </div>
      {/* Reviews */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Reviews</h2>
        {venue.reviews && venue.reviews.length > 0 ? (
          <div className="space-y-4">
            {venue.reviews.map((review) => (
              <div key={review._id} className="border rounded-lg p-3">
                <div className="font-semibold">{review.userName || "User"}</div>
                <div className="text-yellow-500">Rating: {review.rating}★</div>
                <div>{review.comment}</div>
              </div>
            ))}
          </div>
        ) : (
          <div>No reviews yet.</div>
        )}
      </div>
    </div>
  );
}
