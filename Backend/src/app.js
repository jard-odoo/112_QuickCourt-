import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { errorMiddleware } from "./middleware/erored.js"

import userRoutes from "./routes/user.routes.js";
import venueRoutes from "./routes/venue.routes.js";
import courtRoutes from "./routes/court.routes.js";
import availabilityRoutes from "./routes/availability.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import ownerRoutes from "./routes/owner.routes.js";
import otpRoutes from "./routes/otp.routes.js";

dotenv.config();

const app = express();

// Middlewares
app.use(cors({
  origin: process.env.CORS_ORIGIN?.trim() || process.env.FRONTEND_URL?.trim() || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());
app.use(morgan("dev"));

// Routes
app.use("/api/v1/auth", userRoutes); // Handles: register, login, guest-login, refresh-token, me, logout
app.use("/api/v1/venues", venueRoutes); // Handles: venue CRUD, images, admin actions
app.use("/api/v1/courts", courtRoutes); // Handles: court CRUD operations
app.use("/api/v1", availabilityRoutes); // Handles: court availability management
app.use("/api/v1/bookings", bookingRoutes); // Handles: booking operations
app.use("/api/v1/reviews", reviewRoutes); // Handles: review operations
app.use("/api/v1/admin", adminRoutes); // Handles: admin dashboard and management
app.use("/api/v1/owner", ownerRoutes); // Handles: facility owner dashboard and management
app.use("/api/v1/otp", otpRoutes); // Handles: OTP verification

// Root route
app.get("/", (req, res) => {
  res.send("Welcome to Odoo API!");
});

// Error middleware (must be last)
app.use(errorMiddleware);

export default app;
