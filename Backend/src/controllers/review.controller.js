import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Review, Venue, User } from "../models/index.js";

// =================== ADD REVIEW (User) ===================
export const addReview = asyncHandler(async (req, res) => {
  const { venueId } = req.params;
  const { rating, comment } = req.body;

  if (!venueId || !rating) {
    throw new ApiError(400, "Venue ID and rating are required");
  }

  // Validate rating (1-5)
  if (rating < 1 || rating > 5 || !Number.isInteger(rating)) {
    throw new ApiError(400, "Rating must be a whole number between 1 and 5");
  }

  // Check if venue exists and is approved
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  if (!venue.isApproved) {
    throw new ApiError(400, "Cannot review unapproved venues");
  }

  // Check if user has already reviewed this venue
  const existingReview = await Review.findOne({
    user: req.user._id,
    venue: venueId
  });

  if (existingReview) {
    throw new ApiError(409, "You have already reviewed this venue");
  }

  // Check if user has actually booked this venue (optional validation)
  // You can uncomment this if you want to enforce that only customers can review
  /*
  const hasBooked = await Booking.findOne({
    user: req.user._id,
    court: { $in: await Court.find({ venue: venueId }).select('_id') },
    status: { $in: ['completed', 'booked'] }
  });

  if (!hasBooked) {
    throw new ApiError(400, "You can only review venues you have booked");
  }
  */

  // Create review
  const review = await Review.create({
    user: req.user._id,
    venue: venueId,
    rating,
    comment: comment || ""
  });

  const populatedReview = await Review.findById(review._id)
    .populate("user", "fullName")
    .populate("venue", "name");

  return res.status(201).json(
    new ApiResponse(201, populatedReview, "Review submitted successfully")
  );
});

// =================== GET VENUE REVIEWS (User) ===================
export const getVenueReviews = asyncHandler(async (req, res) => {
  const { venueId } = req.params;
  const { page = 1, limit = 10, rating = "" } = req.query;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  // Check if venue exists
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  // Build filter
  const filter = { venue: venueId };
  if (rating) {
    filter.rating = parseInt(rating);
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get reviews for the venue
  const reviews = await Review.find(filter)
    .populate("user", "fullName")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count
  const total = await Review.countDocuments(filter);

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  // Calculate average rating and rating distribution
  const allReviews = await Review.find({ venue: venueId });
  const avgRating = allReviews.length > 0 
    ? allReviews.reduce((sum, review) => sum + review.rating, 0) / allReviews.length 
    : 0;

  const ratingDistribution = {
    5: allReviews.filter(review => review.rating === 5).length,
    4: allReviews.filter(review => review.rating === 4).length,
    3: allReviews.filter(review => review.rating === 3).length,
    2: allReviews.filter(review => review.rating === 2).length,
    1: allReviews.filter(review => review.rating === 1).length
  };

  return res.status(200).json(
    new ApiResponse(200, {
      venue: {
        _id: venue._id,
        name: venue.name
      },
      reviews,
      statistics: {
        totalReviews: total,
        averageRating: Math.round(avgRating * 10) / 10,
        ratingDistribution
      },
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "Venue reviews fetched successfully")
  );
}); 