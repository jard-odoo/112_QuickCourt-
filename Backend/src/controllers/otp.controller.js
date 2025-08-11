import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { OTP, User } from "../models/index.js";
import nodemailer from "nodemailer";

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Email transporter setup
const transporter = nodemailer.createTransporter({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// =================== SEND OTP ===================
export const sendOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "User with this email already exists");
  }

  // Generate OTP
  const otp = generateOTP();

  // Save OTP to database
  await OTP.create({
    email,
    otp,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
  });

  // Email content
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "QuickCourt - Email Verification OTP",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">QuickCourt Email Verification</h2>
        <p>Your verification code is:</p>
        <h1 style="color: #007bff; font-size: 48px; text-align: center; margin: 20px 0;">${otp}</h1>
        <p>This code will expire in 5 minutes.</p>
        <p>If you didn't request this code, please ignore this email.</p>
        <hr>
        <p style="color: #666; font-size: 12px;">QuickCourt - Local Sports Booking Platform</p>
      </div>
    `,
  };

  // Send email
  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Email sending failed:", error);
    throw new ApiError(500, "Failed to send OTP email");
  }

  return res.status(200).json(
    new ApiResponse(200, { email }, "OTP sent successfully")
  );
});

// =================== VERIFY OTP ===================
export const verifyOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    throw new ApiError(400, "Email and OTP are required");
  }

  // Find OTP record
  const otpRecord = await OTP.findOne({
    email,
    otp,
    isUsed: false,
    expiresAt: { $gt: new Date() },
  });

  if (!otpRecord) {
    throw new ApiError(400, "Invalid or expired OTP");
  }

  // Mark OTP as used
  otpRecord.isUsed = true;
  await otpRecord.save();

  return res.status(200).json(
    new ApiResponse(200, { email }, "OTP verified successfully")
  );
});

// =================== RESEND OTP ===================
export const resendOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "User with this email already exists");
  }

  // Delete existing OTP records for this email
  await OTP.deleteMany({ email });

  // Generate new OTP
  const otp = generateOTP();

  // Save new OTP to database
  await OTP.create({
    email,
    otp,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
  });

  // Email content
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "QuickCourt - New Email Verification OTP",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">QuickCourt Email Verification</h2>
        <p>Your new verification code is:</p>
        <h1 style="color: #007bff; font-size: 48px; text-align: center; margin: 20px 0;">${otp}</h1>
        <p>This code will expire in 5 minutes.</p>
        <p>If you didn't request this code, please ignore this email.</p>
        <hr>
        <p style="color: #666; font-size: 12px;">QuickCourt - Local Sports Booking Platform</p>
      </div>
    `,
  };

  // Send email
  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Email sending failed:", error);
    throw new ApiError(500, "Failed to send OTP email");
  }

  return res.status(200).json(
    new ApiResponse(200, { email }, "New OTP sent successfully")
  );
}); 