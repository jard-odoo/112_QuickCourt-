import { Router } from "express";
import {
  createBooking,
  getUserBookings,
  cancelBooking,
  getVenueBookings,
  getAllBookings
} from "../controllers/booking.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { requireOwnerOrAdmin, requireAdmin } from "../middleware/roleAuth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// =================== USER ROUTES ===================
// Create booking
router.post("/", createBooking);

// Get user's own bookings
router.get("/my-bookings", getUserBookings);

// Cancel booking
router.patch("/:bookingId/cancel", cancelBooking);

// =================== OWNER ROUTES ===================
// Get venue bookings (Owner/Admin only)
router.get("/venues/:venueId", requireOwnerOrAdmin, getVenueBookings);

// =================== ADMIN ROUTES ===================
// Get all bookings (Admin only)
router.get("/admin/all", requireAdmin, getAllBookings);

export default router; 