import { Router } from "express";
import {
  sendOTP,
  verifyOTP,
  resendOTP
} from "../controllers/otp.controller.js";

const router = Router();

// =================== OTP ROUTES ===================
// Send OTP for email verification
router.post("/send", sendOTP);

// Verify OTP
router.post("/verify", verifyOTP);

// Resend OTP
router.post("/resend", resendOTP);

export default router; 