import express from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
  guestLogin,
  updateUser,
  changePassword,
  uploadAvatar,
  uploadAvatarMiddleware,
  uploadAvatarTemp,
  uploadAvatarTempMiddleware,
  verifyEmailAndCompleteRegistration,
} from "../controllers/user.controller.js";

import { verifyJWT } from "../middleware/auth.middleware.js"; // ✅ consistent

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/guest-login", guestLogin);
router.post("/refresh-token", refreshAccessToken);
router.post("/verify-email", verifyEmailAndCompleteRegistration);
router.put("/users/avatar-upload-temp", uploadAvatarTempMiddleware, uploadAvatarTemp);

// Protected routes
router.get("/me", verifyJWT, getCurrentUser);
router.post("/logout", verifyJWT, logoutUser);
router.put("/users/:id", verifyJWT, updateUser);
router.put("/users/change-password", verifyJWT, changePassword);
router.put("/users/:id/avatar", verifyJWT, uploadAvatarMiddleware, uploadAvatar);

export default router;
