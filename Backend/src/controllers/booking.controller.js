import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Booking, Court, CourtAvailability, Venue } from "../models/index.js";
import { emitToOwner, emitToUser } from "../realtime/socket.js";

// =================== CREATE BOOKING (User) ===================
export const createBooking = asyncHandler(async (req, res) => {
  const { courtId, date, startTime, endTime } = req.body;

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

  // Check if date is in the future
  const bookingDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (bookingDate < today) {
    throw new ApiError(400, "Cannot book for past dates");
  }

  // Find court and check if it's active
  const court = await Court.findById(courtId).populate("venue");
  if (!court) {
    throw new ApiError(404, "Court not found");
  }

  if (!court.isActive) {
    throw new ApiError(400, "Court is not available for booking");
  }

  // Check if venue is approved
  if (!court.venue.isApproved) {
    throw new ApiError(400, "Venue is not yet approved");
  }

  // Check for overlapping bookings (only approved/completed ones)
  const overlappingBooking = await Booking.findOne({
    court: courtId,
    date: bookingDate,
    status: { $in: ["approved", "booked", "completed"] },
    $or: [
      {
        startTime: { $lt: endTime },
        endTime: { $gt: startTime }
      }
    ]
  });

  if (overlappingBooking) {
    throw new ApiError(409, "This time slot is already booked");
  }

  // Check if slot is blocked in availability
  const blockedSlot = await CourtAvailability.findOne({
    court: courtId,
    date: bookingDate,
    startTime: { $lte: startTime },
    endTime: { $gte: endTime },
    isBlocked: true
  });

  if (blockedSlot) {
    throw new ApiError(400, "This time slot is blocked and unavailable");
  }

  // Calculate total price
  const hours = (parseInt(endTime.split(':')[0]) + parseInt(endTime.split(':')[1]) / 60) - 
                (parseInt(startTime.split(':')[0]) + parseInt(startTime.split(':')[1]) / 60);
  const priceTotal = hours * court.pricePerHour;

  // Create booking with pending approval
  const booking = await Booking.create({
    user: req.user._id,
    court: courtId,
    date: bookingDate,
    startTime,
    endTime,
    priceTotal: Math.round(priceTotal * 100) / 100,
    paymentStatus: "pending",
    status: "pending_approval",
    approvalStatus: "pending"
  });

  const populatedBooking = await Booking.findById(booking._id)
    .populate("user", "fullName email")
    .populate({
      path: "court",
      populate: { path: "venue", select: "name owner" }
    });

  // Emit to owner in realtime
  const ownerId = populatedBooking.court?.venue?.owner?.toString?.() || populatedBooking.court?.venue?.owner;
  if (ownerId) {
    emitToOwner(ownerId, "booking:pending", {
      booking: populatedBooking,
      message: "New booking request received",
    });
  }

  return res.status(201).json(
    new ApiResponse(201, populatedBooking, "Booking request submitted successfully. Waiting for owner approval.")
  );
});

// =================== GET USER BOOKINGS (User) ===================
export const getUserBookings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status = "" } = req.query;

  // Build filter
  const filter = { user: req.user._id };
  if (status) {
    filter.status = status;
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get user's bookings
  const bookings = await Booking.find(filter)
    .populate("court", "name pricePerHour")
    .populate({
      path: "court",
      populate: { path: "venue", select: "name address city state" }
    })
    .sort({ date: -1, startTime: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count
  const total = await Booking.countDocuments(filter);

  // Calculate total pages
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
    }, "User bookings fetched successfully")
  );
});

// =================== CANCEL BOOKING (User) ===================
export const cancelBooking = asyncHandler(async (req, res) => {
  const { bookingId } = req.params;

  if (!bookingId) {
    throw new ApiError(400, "Booking ID is required");
  }

  // Find booking and check ownership
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (booking.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You can only cancel your own bookings");
  }

  // Check if booking can be cancelled (not completed and not in the past)
  if (booking.status === "completed") {
    throw new ApiError(400, "Cannot cancel completed bookings");
  }

  const now = new Date();
  const bookingDateTime = new Date(booking.date);
  const [hours, minutes] = booking.startTime.split(':');
  bookingDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

  if (bookingDateTime <= now) {
    throw new ApiError(400, "Cannot cancel past or ongoing bookings");
  }

  // Cancel booking
  booking.status = "cancelled";
  await booking.save();

  const populatedBooking = await Booking.findById(bookingId)
    .populate("user", "fullName email")
    .populate({
      path: "court",
      populate: { path: "venue", select: "name" }
    });

  return res.status(200).json(
    new ApiResponse(200, populatedBooking, "Booking cancelled successfully")
  );
});

// =================== GET VENUE BOOKINGS (Owner) ===================
export const getVenueBookings = asyncHandler(async (req, res) => {
  const { venueId } = req.params;
  const { page = 1, limit = 10, status = "", date = "" } = req.query;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  // Check if venue exists and user owns it
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  if (venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only view bookings for your own venues");
  }

  // Get all courts for the venue
  const courts = await Court.find({ venue: venueId }).select("_id");
  const courtIds = courts.map(court => court._id);

  // Build filter
  const filter = { court: { $in: courtIds } };
  if (status) {
    filter.status = status;
  }
  if (date) {
    filter.date = new Date(date);
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get bookings for the venue
  const bookings = await Booking.find(filter)
    .populate("user", "fullName email")
    .populate("court", "name pricePerHour")
    .sort({ date: -1, startTime: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count
  const total = await Booking.countDocuments(filter);

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  return res.status(200).json(
    new ApiResponse(200, {
      venue: {
        _id: venue._id,
        name: venue.name
      },
      bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "Venue bookings fetched successfully")
  );
});

// =================== GET ALL BOOKINGS (Admin) ===================
export const getAllBookings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status = "", paymentStatus = "", date = "" } = req.query;

  // Check if user is admin
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Only admins can view all bookings");
  }

  // Build filter
  const filter = {};
  if (status) {
    filter.status = status;
  }
  if (paymentStatus) {
    filter.paymentStatus = paymentStatus;
  }
  if (date) {
    filter.date = new Date(date);
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get all bookings
  const bookings = await Booking.find(filter)
    .populate("user", "fullName email")
    .populate("court", "name pricePerHour")
    .populate({
      path: "court",
      populate: { path: "venue", select: "name address city state" }
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count
  const total = await Booking.countDocuments(filter);

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  // Get summary statistics
  const totalBookings = await Booking.countDocuments();
  const pendingBookings = await Booking.countDocuments({ status: "booked" });
  const completedBookings = await Booking.countDocuments({ status: "completed" });
  const cancelledBookings = await Booking.countDocuments({ status: "cancelled" });
  const pendingPayments = await Booking.countDocuments({ paymentStatus: "pending" });

  return res.status(200).json(
    new ApiResponse(200, {
      bookings,
      statistics: {
        total: totalBookings,
        pending: pendingBookings,
        completed: completedBookings,
        cancelled: cancelledBookings,
        pendingPayments
      },
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "All bookings fetched successfully")
  );
});

// =================== APPROVE/REJECT BOOKING (Owner) ===================
export const updateBookingApproval = asyncHandler(async (req, res) => {
  const { bookingId } = req.params;
  const { action, notes, rejectionReason } = req.body;

  if (!bookingId || !action) {
    throw new ApiError(400, "Booking ID and action are required");
  }

  if (["approve", "reject", "queue"].includes(action) === false) {
    throw new ApiError(400, "Action must be 'approve', 'reject', or 'queue'");
  }

  const booking = await Booking.findById(bookingId)
    .populate({ path: "court", populate: { path: "venue", select: "owner name" } })
    .populate("user", "fullName email");

  if (!booking) throw new ApiError(404, "Booking not found");

  if (booking.court.venue.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You can only manage bookings for your own venues");
  }

  if (booking.approvalStatus !== "pending") {
    throw new ApiError(400, "This booking has already been processed");
  }

  let updateData = {};
  switch (action) {
    case "approve":
      updateData = { approvalStatus: "approved", status: "approved", ownerNotes: notes || "", approvedAt: new Date(), approvedBy: req.user._id };
      break;
    case "reject":
      updateData = { approvalStatus: "rejected", status: "rejected", ownerNotes: notes || "", rejectionReason: rejectionReason || "No reason provided", approvedAt: new Date(), approvedBy: req.user._id };
      break;
    case "queue":
      updateData = { approvalStatus: "queued", status: "pending_approval", ownerNotes: notes || "Added to queue for later review", approvedAt: new Date(), approvedBy: req.user._id };
      break;
  }

  const updatedBooking = await Booking.findByIdAndUpdate(bookingId, updateData, { new: true, runValidators: true })
    .populate("user", "fullName email")
    .populate({ path: "court", populate: { path: "venue", select: "name owner" } });

  // Emit to user and owner
  const ownerId = updatedBooking.court?.venue?.owner?.toString?.() || updatedBooking.court?.venue?.owner;
  if (ownerId) emitToOwner(ownerId, "booking:updated", { booking: updatedBooking });
  emitToUser(updatedBooking.user._id.toString(), "booking:updated", { booking: updatedBooking });

  return res.status(200).json(new ApiResponse(200, updatedBooking, `Booking ${action}d successfully`));
});

// =================== CONFIRM PAYMENT (Owner) ===================
export const confirmPayment = asyncHandler(async (req, res) => {
  const { bookingId } = req.params;
  if (!bookingId) throw new ApiError(400, "Booking ID is required");

  const booking = await Booking.findById(bookingId).populate({ path: "court", populate: { path: "venue", select: "owner name" } }).populate("user", "fullName email");
  if (!booking) throw new ApiError(404, "Booking not found");
  if (booking.court.venue.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You can only manage bookings for your own venues");
  }
  if (booking.approvalStatus !== "approved") throw new ApiError(400, "Only approved bookings can have payments confirmed");
  if (booking.paymentStatus === "paid") throw new ApiError(400, "Payment has already been confirmed");

  const updatedBooking = await Booking.findByIdAndUpdate(bookingId, { paymentStatus: "paid", status: "booked" }, { new: true, runValidators: true })
    .populate("user", "fullName email")
    .populate({ path: "court", populate: { path: "venue", select: "name owner" } });

  const ownerId = updatedBooking.court?.venue?.owner?.toString?.() || updatedBooking.court?.venue?.owner;
  if (ownerId) emitToOwner(ownerId, "booking:updated", { booking: updatedBooking });
  emitToUser(updatedBooking.user._id.toString(), "booking:updated", { booking: updatedBooking });

  return res.status(200).json(new ApiResponse(200, updatedBooking, "Payment confirmed successfully"));
});

// =================== GET PENDING APPROVALS (Owner) ===================
export const getPendingApprovals = asyncHandler(async (req, res) => {
  const { venueId } = req.params;
  const { page = 1, limit = 10, approvalStatus = "pending" } = req.query;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  // Check if venue exists and user owns it
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  if (venue.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You can only view bookings for your own venues");
  }

  // Get all courts for the venue
  const courts = await Court.find({ venue: venueId }).select("_id");
  const courtIds = courts.map(court => court._id);

  // Build filter for pending approvals
  const filter = { 
    court: { $in: courtIds },
    approvalStatus: approvalStatus
  };

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get pending approvals
  const bookings = await Booking.find(filter)
    .populate("user", "fullName email phone")
    .populate("court", "name pricePerHour")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count
  const total = await Booking.countDocuments(filter);

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  // Get counts for different approval statuses
  const pendingCount = await Booking.countDocuments({
    court: { $in: courtIds },
    approvalStatus: "pending"
  });

  const queuedCount = await Booking.countDocuments({
    court: { $in: courtIds },
    approvalStatus: "queued"
  });

  const approvedCount = await Booking.countDocuments({
    court: { $in: courtIds },
    approvalStatus: "approved",
    paymentStatus: "pending"
  });

  return res.status(200).json(
    new ApiResponse(200, {
      venue: {
        _id: venue._id,
        name: venue.name
      },
      bookings,
      counts: {
        pending: pendingCount,
        queued: queuedCount,
        approved: approvedCount
      },
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "Pending approvals fetched successfully")
  );
}); 