import { Router } from "express";
import {
  getOwnerDashboardStats,
  getOwnerVenues,
  getOwnerCourts,
  createCourt,
  updateCourt,
  deleteCourt,
  manageCourtAvailability,
  getOwnerBookings
} from "../controllers/owner.controller.js";
import {
  getPendingApprovals,
  updateBookingApproval,
  confirmPayment
} from "../controllers/booking.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { requireOwner } from "../middleware/roleAuth.middleware.js";

const router = Router();

// All routes require authentication and owner role
router.use(verifyJWT);
router.use(requireOwner);

// =================== OWNER DASHBOARD ===================
// Get dashboard stats and KPIs
router.get("/dashboard", getOwnerDashboardStats);

// =================== VENUE MANAGEMENT ===================
// Get owner's venues
router.get("/venues", getOwnerVenues);

// =================== COURT MANAGEMENT ===================
// Get courts for a specific venue
router.get("/venues/:venueId/courts", getOwnerCourts);

// Create new court
router.post("/courts", createCourt);

// Update court
router.put("/courts/:courtId", updateCourt);

// Delete court
router.delete("/courts/:courtId", deleteCourt);

// =================== AVAILABILITY MANAGEMENT ===================
// Manage court availability (block/unblock time slots)
router.post("/courts/:courtId/availability", manageCourtAvailability);

// =================== BOOKING MANAGEMENT ===================
// Get bookings for owner's venues
router.get("/venues/:venueId/bookings", getOwnerBookings);

// =================== BOOKING APPROVAL WORKFLOW ===================
// Get pending approvals for a venue
router.get("/venues/:venueId/pending-approvals", getPendingApprovals);

// Approve/reject/queue a booking
router.put("/bookings/:bookingId/approval", updateBookingApproval);

// Confirm payment for approved booking
router.put("/bookings/:bookingId/confirm-payment", confirmPayment);

export default router; 