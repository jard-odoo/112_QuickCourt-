import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Court, Venue } from "../models/index.js";

// =================== ADD COURT (Owner) ===================
export const addCourt = asyncHandler(async (req, res) => {
  const { venueId } = req.params;
  const { name, pricePerHour } = req.body;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  if (!name || !pricePerHour) {
    throw new ApiError(400, "Court name and price per hour are required");
  }

  // Check if venue exists and user owns it
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  if (venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only add courts to your own venues");
  }

  // Create court
  const court = await Court.create({
    venue: venueId,
    name,
    pricePerHour: parseFloat(pricePerHour),
    isActive: true
  });

  const populatedCourt = await Court.findById(court._id)
    .populate("venue", "name");

  return res.status(201).json(
    new ApiResponse(201, populatedCourt, "Court added successfully")
  );
});

// =================== UPDATE COURT (Owner) ===================
export const updateCourt = asyncHandler(async (req, res) => {
  const { courtId } = req.params;
  const updateData = req.body;

  if (!courtId) {
    throw new ApiError(400, "Court ID is required");
  }

  // Find court and check ownership
  const court = await Court.findById(courtId).populate("venue");
  if (!court) {
    throw new ApiError(404, "Court not found");
  }

  // Check if user owns the venue
  if (court.venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only edit courts in your own venues");
  }

  // Remove fields that shouldn't be updated
  delete updateData.venue;
  delete updateData.createdAt;
  delete updateData.updatedAt;

  // Update court
  const updatedCourt = await Court.findByIdAndUpdate(
    courtId,
    updateData,
    { new: true, runValidators: true }
  ).populate("venue", "name");

  return res.status(200).json(
    new ApiResponse(200, updatedCourt, "Court updated successfully")
  );
});

// =================== DELETE COURT (Owner) ===================
export const deleteCourt = asyncHandler(async (req, res) => {
  const { courtId } = req.params;

  if (!courtId) {
    throw new ApiError(400, "Court ID is required");
  }

  // Find court and check ownership
  const court = await Court.findById(courtId).populate("venue");
  if (!court) {
    throw new ApiError(404, "Court not found");
  }

  // Check if user owns the venue
  if (court.venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only delete courts in your own venues");
  }

  // Delete court
  await Court.findByIdAndDelete(courtId);

  return res.status(200).json(
    new ApiResponse(200, {}, "Court deleted successfully")
  );
});

// =================== GET COURTS BY VENUE (Owner) ===================
export const getCourtsByVenue = asyncHandler(async (req, res) => {
  const { venueId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  // Check if venue exists and user owns it
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  if (venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only view courts in your own venues");
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get courts for the venue
  const courts = await Court.find({ venue: venueId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count
  const total = await Court.countDocuments({ venue: venueId });

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  return res.status(200).json(
    new ApiResponse(200, {
      courts,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "Courts fetched successfully")
  );
}); 