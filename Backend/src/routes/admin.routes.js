import { Router } from "express";
import {
  getDashboardStats,
  getUserList,
  getOwnerList,
  getReports,
  getMostActiveSports
} from "../controllers/admin.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/roleAuth.middleware.js";

const router = Router();

// All routes require authentication and admin role
router.use(verifyJWT);
router.use(requireAdmin);

// =================== DASHBOARD ===================
// Get dashboard statistics
router.get("/dashboard/stats", getDashboardStats);

// =================== USER MANAGEMENT ===================
// Get user list
router.get("/users", getUserList);

// Get owner list
router.get("/owners", getOwnerList);

// =================== REPORTS & ANALYTICS ===================
// Get reports
router.get("/reports", getReports);

// Get sports analytics
router.get("/analytics/sports", getMostActiveSports);

export default router; 