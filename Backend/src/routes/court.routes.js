import { Router } from "express";
import {
  addCourt,
  updateCourt,
  deleteCourt,
  getCourtsByVenue
} from "../controllers/court.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { requireOwnerOrAdmin, requireVenueOwnership } from "../middleware/roleAuth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Add court to venue (Owner/Admin only)
router.post("/venues/:venueId/courts", requireOwnerOrAdmin, addCourt);

// Update court (Owner/Admin only)
router.put("/:courtId", requireOwnerOrAdmin, updateCourt);

// Delete court (Owner/Admin only)
router.delete("/:courtId", requireOwnerOrAdmin, deleteCourt);

// Get courts by venue (Owner/Admin only)
router.get("/venues/:venueId/courts", requireOwnerOrAdmin, getCourtsByVenue);

export default router; 