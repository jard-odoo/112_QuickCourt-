import { Router } from "express";
import {
  addReview,
  getVenueReviews
} from "../controllers/review.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

// =================== PUBLIC ROUTES ===================
// Get venue reviews (no authentication required)
router.get("/venues/:venueId", getVenueReviews);

// =================== PROTECTED ROUTES ===================
// All routes below require authentication
router.use(verifyJWT);

// Add review (authenticated users only)
router.post("/venues/:venueId", addReview);

export default router; 