import { Router } from "express";
import {
  setCourtAvailability,
  blockCourtSlot,
  getCourtAvailability
} from "../controllers/availability.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { requireOwnerOrAdmin } from "../middleware/roleAuth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Set court availability (Owner/Admin only)
router.post("/courts/:courtId/availability", requireOwnerOrAdmin, setCourtAvailability);

// Block court slot (Owner/Admin only)
router.patch("/availability/:availabilityId/block", requireOwnerOrAdmin, blockCourtSlot);

// Get court availability (Owner/Admin only)
router.get("/courts/:courtId/availability", requireOwnerOrAdmin, getCourtAvailability);

export default router; 