import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { CourtAvailability, Court, Venue } from "../models/index.js";

// =================== SET COURT AVAILABILITY (Owner) ===================
export const setCourtAvailability = asyncHandler(async (req, res) => {
  const { courtId } = req.params;
  const { date, startTime, endTime, isBlocked = false, note } = req.body;

  if (!courtId || !date || !startTime || !endTime) {
    throw new ApiError(400, "Court ID, date, start time, and end time are required");
  }

  // Validate time format (HH:MM)
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
    throw new ApiError(400, "Time must be in HH:MM format");
  }

  // Check if end time is after start time
  if (startTime >= endTime) {
    throw new ApiError(400, "End time must be after start time");
  }

  // Find court and check ownership
  const court = await Court.findById(courtId).populate("venue");
  if (!court) {
    throw new ApiError(404, "Court not found");
  }

  if (court.venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only set availability for courts in your own venues");
  }

  // Check if slot already exists
  const existingSlot = await CourtAvailability.findOne({
    court: courtId,
    date: new Date(date),
    startTime,
    endTime
  });

  if (existingSlot) {
    throw new ApiError(409, "Availability slot already exists for this time");
  }

  // Create availability slot
  const availability = await CourtAvailability.create({
    court: courtId,
    date: new Date(date),
    startTime,
    endTime,
    isBlocked,
    note: note || ""
  });

  const populatedAvailability = await CourtAvailability.findById(availability._id)
    .populate("court", "name venue")
    .populate({
      path: "court",
      populate: { path: "venue", select: "name" }
    });

  return res.status(201).json(
    new ApiResponse(201, populatedAvailability, "Court availability set successfully")
  );
});

// =================== BLOCK COURT SLOT (Owner) ===================
export const blockCourtSlot = asyncHandler(async (req, res) => {
  const { availabilityId } = req.params;
  const { note } = req.body;

  if (!availabilityId) {
    throw new ApiError(400, "Availability ID is required");
  }

  // Find availability slot and check ownership
  const availability = await CourtAvailability.findById(availabilityId)
    .populate({
      path: "court",
      populate: { path: "venue", select: "owner" }
    });

  if (!availability) {
    throw new ApiError(404, "Availability slot not found");
  }

  if (availability.court.venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only block slots for courts in your own venues");
  }

  // Block the slot
  availability.isBlocked = true;
  availability.note = note || "Slot blocked for maintenance";
  await availability.save();

  const populatedAvailability = await CourtAvailability.findById(availabilityId)
    .populate("court", "name venue")
    .populate({
      path: "court",
      populate: { path: "venue", select: "name" }
    });

  return res.status(200).json(
    new ApiResponse(200, populatedAvailability, "Court slot blocked successfully")
  );
});

// =================== GET COURT AVAILABILITY (Owner) ===================
export const getCourtAvailability = asyncHandler(async (req, res) => {
  const { courtId } = req.params;
  const { date, page = 1, limit = 20 } = req.query;

  if (!courtId) {
    throw new ApiError(400, "Court ID is required");
  }

  // Find court and check ownership
  const court = await Court.findById(courtId).populate("venue");
  if (!court) {
    throw new ApiError(404, "Court not found");
  }

  if (court.venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only view availability for courts in your own venues");
  }

  // Build filter
  const filter = { court: courtId };
  if (date) {
    filter.date = new Date(date);
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get availability slots
  const availability = await CourtAvailability.find(filter)
    .sort({ date: 1, startTime: 1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count
  const total = await CourtAvailability.countDocuments(filter);

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  // Group by date for better organization
  const groupedAvailability = availability.reduce((acc, slot) => {
    const dateKey = slot.date.toISOString().split('T')[0];
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(slot);
    return acc;
  }, {});

  return res.status(200).json(
    new ApiResponse(200, {
      court: {
        _id: court._id,
        name: court.name,
        venue: court.venue.name
      },
      availability: groupedAvailability,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "Court availability fetched successfully")
  );
}); 