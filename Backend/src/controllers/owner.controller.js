import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User, Venue, Court, Booking, CourtAvailability } from "../models/index.js";

// =================== GET OWNER DASHBOARD STATS ===================
export const getOwnerDashboardStats = asyncHandler(async (req, res) => {
  // Check if user is owner
  if (req.user.role !== "owner") {
    throw new ApiError(403, "Only facility owners can access dashboard stats");
  }

  const ownerId = req.user._id;

  // Get owner's venues
  const venues = await Venue.find({ owner: ownerId });
  const venueIds = venues.map(venue => venue._id);

  // Get total counts
  const totalVenues = venues.length;
  const totalCourts = await Court.countDocuments({ venue: { $in: venueIds } });
  const totalActiveCourts = await Court.countDocuments({ 
    venue: { $in: venueIds }, 
    isActive: true 
  });

  // Get booking statistics
  const totalBookings = await Booking.countDocuments({ 
    court: { $in: await Court.find({ venue: { $in: venueIds } }).distinct('_id') }
  });

  const pendingBookings = await Booking.countDocuments({ 
    court: { $in: await Court.find({ venue: { $in: venueIds } }).distinct('_id') },
    status: "booked" 
  });

  const completedBookings = await Booking.countDocuments({ 
    court: { $in: await Court.find({ venue: { $in: venueIds } }).distinct('_id') },
    status: "completed" 
  });

  // Get earnings (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentBookings = await Booking.find({
    court: { $in: await Court.find({ venue: { $in: venueIds } }).distinct('_id') },
    createdAt: { $gte: thirtyDaysAgo },
    status: { $in: ["booked", "completed"] },
    paymentStatus: "paid"
  });

  const recentEarnings = recentBookings.reduce((total, booking) => total + booking.priceTotal, 0);

  // Get total earnings
  const allPaidBookings = await Booking.find({
    court: { $in: await Court.find({ venue: { $in: venueIds } }).distinct('_id') },
    status: { $in: ["booked", "completed"] },
    paymentStatus: "paid"
  });

  const totalEarnings = allPaidBookings.reduce((total, booking) => total + booking.priceTotal, 0);

  // Get daily booking trends (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const dailyBookings = await Booking.aggregate([
    {
      $match: {
        court: { $in: await Court.find({ venue: { $in: venueIds } }).distinct('_id') },
        createdAt: { $gte: sevenDaysAgo }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        count: { $sum: 1 },
        earnings: { $sum: "$priceTotal" }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Get peak booking hours
  const peakHours = await Booking.aggregate([
    {
      $match: {
        court: { $in: await Court.find({ venue: { $in: venueIds } }).distinct('_id') }
      }
    },
    {
      $group: {
        _id: { $substr: ["$startTime", 0, 2] },
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 5 }
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      venueStats: {
        total: totalVenues,
        active: venues.filter(v => v.isApproved).length,
        pending: venues.filter(v => !v.isApproved).length
      },
      courtStats: {
        total: totalCourts,
        active: totalActiveCourts
      },
      bookingStats: {
        total: totalBookings,
        pending: pendingBookings,
        completed: completedBookings
      },
      earningsStats: {
        total: totalEarnings,
        recent: recentEarnings,
        period: "30 days"
      },
      trends: {
        dailyBookings,
        peakHours
      }
    }, "Owner dashboard stats fetched successfully")
  );
});

// =================== GET OWNER VENUES ===================
export const getOwnerVenues = asyncHandler(async (req, res) => {
  if (req.user.role !== "owner") {
    throw new ApiError(403, "Only facility owners can access venue list");
  }

  const venues = await Venue.find({ owner: req.user._id })
    .populate("owner", "fullName email")
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, { venues }, "Owner venues fetched successfully")
  );
});

// =================== GET OWNER COURTS ===================
export const getOwnerCourts = asyncHandler(async (req, res) => {
  if (req.user.role !== "owner") {
    throw new ApiError(403, "Only facility owners can access court list");
  }

  const { venueId } = req.params;

  // Verify venue ownership
  const venue = await Venue.findOne({ _id: venueId, owner: req.user._id });
  if (!venue) {
    throw new ApiError(404, "Venue not found or access denied");
  }

  const courts = await Court.find({ venue: venueId })
    .populate("venue", "name")
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, { courts }, "Owner courts fetched successfully")
  );
});

// =================== CREATE COURT ===================
export const createCourt = asyncHandler(async (req, res) => {
  if (req.user.role !== "owner") {
    throw new ApiError(403, "Only facility owners can create courts");
  }

  const { venueId, name, sportType, pricePerHour, operatingHours } = req.body;

  // Verify venue ownership
  const venue = await Venue.findOne({ _id: venueId, owner: req.user._id });
  if (!venue) {
    throw new ApiError(404, "Venue not found or access denied");
  }

  const court = await Court.create({
    venue: venueId,
    name,
    sportType,
    pricePerHour,
    operatingHours
  });

  const populatedCourt = await Court.findById(court._id)
    .populate("venue", "name");

  return res.status(201).json(
    new ApiResponse(201, { court: populatedCourt }, "Court created successfully")
  );
});

// =================== UPDATE COURT ===================
export const updateCourt = asyncHandler(async (req, res) => {
  if (req.user.role !== "owner") {
    throw new ApiError(403, "Only facility owners can update courts");
  }

  const { courtId } = req.params;
  const updateData = req.body;

  // Find court and verify ownership
  const court = await Court.findById(courtId).populate("venue");
  if (!court) {
    throw new ApiError(404, "Court not found");
  }

  const venue = await Venue.findOne({ _id: court.venue._id, owner: req.user._id });
  if (!venue) {
    throw new ApiError(403, "Access denied to this court");
  }

  const updatedCourt = await Court.findByIdAndUpdate(
    courtId,
    updateData,
    { new: true, runValidators: true }
  ).populate("venue", "name");

  return res.status(200).json(
    new ApiResponse(200, { court: updatedCourt }, "Court updated successfully")
  );
});

// =================== DELETE COURT ===================
export const deleteCourt = asyncHandler(async (req, res) => {
  if (req.user.role !== "owner") {
    throw new ApiError(403, "Only facility owners can delete courts");
  }

  const { courtId } = req.params;

  // Find court and verify ownership
  const court = await Court.findById(courtId).populate("venue");
  if (!court) {
    throw new ApiError(404, "Court not found");
  }

  const venue = await Venue.findOne({ _id: court.venue._id, owner: req.user._id });
  if (!venue) {
    throw new ApiError(403, "Access denied to this court");
  }

  // Check if court has active bookings
  const activeBookings = await Booking.countDocuments({
    court: courtId,
    status: { $in: ["booked", "completed"] },
    date: { $gte: new Date() }
  });

  if (activeBookings > 0) {
    throw new ApiError(400, "Cannot delete court with active bookings");
  }

  await Court.findByIdAndDelete(courtId);

  return res.status(200).json(
    new ApiResponse(200, {}, "Court deleted successfully")
  );
});

// =================== MANAGE COURT AVAILABILITY ===================
export const manageCourtAvailability = asyncHandler(async (req, res) => {
  if (req.user.role !== "owner") {
    throw new ApiError(403, "Only facility owners can manage court availability");
  }

  const { courtId } = req.params;
  const { date, startTime, endTime, isBlocked, note } = req.body;

  // Find court and verify ownership
  const court = await Court.findById(courtId).populate("venue");
  if (!court) {
    throw new ApiError(404, "Court not found");
  }

  const venue = await Venue.findOne({ _id: court.venue._id, owner: req.user._id });
  if (!venue) {
    throw new ApiError(403, "Access denied to this court");
  }

  // Check for existing availability record
  let availability = await CourtAvailability.findOne({
    court: courtId,
    date,
    startTime,
    endTime
  });

  if (availability) {
    // Update existing record
    availability.isBlocked = isBlocked;
    availability.note = note;
    await availability.save();
  } else {
    // Create new record
    availability = await CourtAvailability.create({
      court: courtId,
      date,
      startTime,
      endTime,
      isBlocked,
      note
    });
  }

  return res.status(200).json(
    new ApiResponse(200, { availability }, "Court availability updated successfully")
  );
});

// =================== GET OWNER BOOKINGS ===================
export const getOwnerBookings = asyncHandler(async (req, res) => {
  if (req.user.role !== "owner") {
    throw new ApiError(403, "Only facility owners can access booking list");
  }

  const { venueId } = req.params;
  const { status, date, page = 1, limit = 10 } = req.query;

  // Verify venue ownership
  const venue = await Venue.findOne({ _id: venueId, owner: req.user._id });
  if (!venue) {
    throw new ApiError(404, "Venue not found or access denied");
  }

  // Build filter
  const filter = {
    court: { $in: await Court.find({ venue: venueId }).distinct('_id') }
  };

  if (status) filter.status = status;
  if (date) filter.date = new Date(date);

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const bookings = await Booking.find(filter)
    .populate("user", "fullName email")
    .populate({
      path: "court",
      populate: { path: "venue", select: "name" }
    })
    .sort({ date: -1, startTime: 1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Booking.countDocuments(filter);
  const totalPages = Math.ceil(total / parseInt(limit));

  return res.status(200).json(
    new ApiResponse(200, {
      bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "Owner bookings fetched successfully")
  );
}); 