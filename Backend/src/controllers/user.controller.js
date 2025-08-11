import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import fs from "fs";

const generateAccessAndRefreshTokens = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

// ✅ Handle cookies differently in dev vs prod
const cookieOptions = {

  httpOnly: true,
  secure: process.env.NODE_ENV === "production", // only secure in prod (HTTPS)
  sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days


};

// =================== REGISTER ===================
export const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, password, profilePic, role = "user" } = req.body;
  if (!fullName || !email || !password) {
    throw new ApiError(400, "Full name, email, and password are required");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "User with this email already exists");
  }

  const user = await User.create({
    fullName,
    email,
    password,
    profilePic: profilePic || "",
    role,
    isVerified: false, // User must verify email with OTP first
  });

  const registeredUser = await User.findById(user._id).select("-password -refreshToken");

  return res
    .status(201)
    .json({
      success: true,
      user: registeredUser,
      message: "User registered successfully. Please verify your email with OTP to complete registration."
    });
});

// =================== VERIFY EMAIL AND COMPLETE REGISTRATION ===================
export const verifyEmailAndCompleteRegistration = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    throw new ApiError(400, "Email and OTP are required");
  }

  // Find user
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.isVerified) {
    throw new ApiError(400, "Email is already verified");
  }

  // Import OTP model to verify
  const { OTP } = await import("../models/index.js");
  
  // Verify OTP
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

  // Mark user as verified
  user.isVerified = true;
  await user.save();

  // Generate tokens and log user in
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

  const verifiedUser = await User.findById(user._id).select("-password -refreshToken");

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json({
      success: true,
      user: verifiedUser,
      accessToken,
      refreshToken,
      message: "Email verified successfully and user logged in"
    });
});

// =================== LOGIN ===================
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email)
    throw new ApiError(400, "Email is required");

  const user = await User.findOne({ email: email?.toLowerCase() }).select("+password");

  if (!user) throw new ApiError(404, "User not found");

  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) throw new ApiError(401, "Invalid credentials");

  if (user.role !== "guest" && !user.isVerified)
    throw new ApiError(401, "Please verify your email");

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id
  );

  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json({
      success: true,
      user: loggedInUser,
      accessToken,
      refreshToken,
      message: "Login successful"
    });
});

// =================== GUEST LOGIN ===================
export const guestLogin = asyncHandler(async (req, res) => {
  const guestEmail = `guest_${Date.now()}@guest.com`;
  const guestPassword = Math.random().toString(36).slice(-8);

  const guestUser = await User.create({
    fullName: "Guest User",
    email: guestEmail,
    password: guestPassword,
    role: "guest",
    isVerified: true,
  });

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    guestUser._id
  );

  const loggedInUser = await User.findById(guestUser._id).select(
    "-password -refreshToken"
  );

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken, refreshToken },
        "Guest login successful"
      )
    );
});

// =================== LOGOUT ===================
export const logoutUser = asyncHandler(async (req, res) => {
  if (!req.user?._id) throw new ApiError(401, "Unauthorized");

  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: { refreshToken: 1 },
      $set: { lastActive: Date.now() },
    },
    { new: true }
  );

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "Logout successful"));
});

// =================== REFRESH TOKEN ===================
export const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken)
    throw new ApiError(401, "No refresh token provided");

  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decodedToken?._id);
    if (!user) throw new ApiError(401, "Invalid refresh token");

    if (incomingRefreshToken !== user.refreshToken) {
      user.refreshToken = undefined;
      await user.save({ validateBeforeSave: false });
      throw new ApiError(401, "Token expired or used. Please log in again.");
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshTokens(user._id);

    return res
      .status(200)
      .cookie("accessToken", accessToken, cookieOptions)
      .cookie("refreshToken", newRefreshToken, cookieOptions)
      .json(
        new ApiResponse(
          200,
          { accessToken, refreshToken: newRefreshToken },
          "Token refreshed"
        )
      );
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid or expired token");
  }
});

// =================== GET CURRENT USER ===================
export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  if (!user) throw new ApiError(404, "User not found");

  return res
    .status(200)
    .json(new ApiResponse(200, user, "User fetched successfully"));
});

// =================== UPDATE USER ===================
export const updateUser = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  if (!userId) throw new ApiError(400, "User ID is required");
  if (userId !== req.user._id.toString()) throw new ApiError(403, "Unauthorized");

  const { fullName, email, profilePic } = req.body;
  if (!fullName && !email && !profilePic) throw new ApiError(400, "No fields to update");

  const updateFields = {};
  if (fullName) updateFields.fullName = fullName;
  if (email) updateFields.email = email;
  if (profilePic) updateFields.profilePic = profilePic;

  // Prevent email duplication
  if (email) {
    const existing = await User.findOne({ email, _id: { $ne: userId } });
    if (existing) throw new ApiError(409, "Email already in use");
  }

  const updatedUser = await User.findByIdAndUpdate(userId, updateFields, { new: true, runValidators: true }).select("-password");
  if (!updatedUser) throw new ApiError(404, "User not found");

  res.status(200).json(new ApiResponse(200, updatedUser, "User updated successfully"));
});

// =================== CHANGE PASSWORD ===================
export const changePassword = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) throw new ApiError(400, "Old and new password are required");
  if (newPassword.length < 6) throw new ApiError(400, "New password must be at least 6 characters");

  const user = await User.findById(userId).select("+password");
  if (!user) throw new ApiError(404, "User not found");

  const isMatch = await user.isPasswordCorrect(oldPassword);
  if (!isMatch) throw new ApiError(401, "Old password is incorrect");

  user.password = newPassword;
  await user.save();

  res.status(200).json(new ApiResponse(200, {}, "Password changed successfully"));
});

// Multer setup for avatar upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Ensure uploads directory exists
    const uploadDir = "uploads/";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check file type
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

export const uploadAvatarMiddleware = upload.single("avatar");

export const uploadAvatar = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  if (!userId) throw new ApiError(400, "User ID is required");
  if (userId !== req.user._id.toString()) throw new ApiError(403, "Unauthorized");
  if (!req.file) throw new ApiError(400, "No file uploaded");

  const result = await uploadOnCloudinary(req.file.path, { folder: "avatars" });
  if (!result || !result.secure_url) throw new ApiError(500, "Cloudinary upload failed");

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { profilePic: result.secure_url },
    { new: true, runValidators: true }
  ).select("-password");
  if (!updatedUser) throw new ApiError(404, "User not found");

  res.status(200).json(new ApiResponse(200, updatedUser, "Avatar updated successfully"));
});

export const uploadAvatarTempMiddleware = upload.single("avatar");

export const uploadAvatarTemp = asyncHandler(async (req, res) => {
  console.log('[Upload] Starting avatar upload temp');

  if (!req.file) {
    console.log('[Upload] No file uploaded');
    return res.status(400).json({ message: "No file uploaded" });
  }

  console.log('[Upload] File received:', req.file.originalname, 'Size:', req.file.size);

  try {
    const result = await uploadOnCloudinary(req.file.path, { folder: "avatars" });

    if (!result || !result.secure_url) {
      console.error('[Upload] Cloudinary upload failed');
      return res.status(500).json({ message: "Cloudinary upload failed" });
    }

    console.log('[Upload] Successfully uploaded to Cloudinary:', result.secure_url);
    res.status(200).json({ url: result.secure_url });
  } catch (err) {
    console.error('[Upload] Error during upload:', err);
    res.status(500).json({ message: err.message || "Upload failed" });
  }
});
