import { Router } from "express";
import {
  getVenues,
  getVenueById,
  createVenue,
  updateVenue,
  uploadVenueImages,
  approveVenue,
  rejectVenue,
  getPendingVenues,
  uploadVenueImagesMiddleware,
  getHomeVenues
} from "../controllers/venue.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { requireAdmin, requireOwnerOrAdmin, requireVenueOwnership } from "../middleware/roleAuth.middleware.js";

const router = Router();

// =================== PUBLIC ROUTES ===================
// Debug route to test if server is working
router.get("/test", (req, res) => {
  res.json({ message: "Venue API is working!", timestamp: new Date().toISOString() });
});

// Home route - Get approved venues for home page
router.get("/home", getHomeVenues);

// Get all venues (with search, filter, pagination)
router.get("/", getVenues);

// Get venue by ID (with courts & reviews)
router.get("/:venueId", getVenueById);

// =================== PROTECTED ROUTES ===================
// All routes below require authentication
router.use(verifyJWT);

// Create venue (Facility Owner/Admin only) - with photo upload
router.post("/", requireOwnerOrAdmin, uploadVenueImagesMiddleware, createVenue);

// Update venue (Owner/Admin only)
router.put("/:venueId", requireVenueOwnership, updateVenue);

// Upload venue images (Owner/Admin only)
router.post("/:venueId/images", requireVenueOwnership, uploadVenueImagesMiddleware, uploadVenueImages);

// =================== ADMIN ONLY ROUTES ===================
// Approve venue
router.patch("/:venueId/approve", requireAdmin, approveVenue);

// Reject venue
router.patch("/:venueId/reject", requireAdmin, rejectVenue);

// Get pending venues
router.get("/admin/pending", requireAdmin, getPendingVenues);

export default router; 