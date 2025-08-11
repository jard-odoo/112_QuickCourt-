import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { errorMiddleware } from "./middleware/erored.js"

import userRoutes from "./routes/user.routes.js";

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

// Root route
app.get("/", (req, res) => {
  res.send("Welcome to Odoo API!");
});

// Error middleware (must be last)
app.use(errorMiddleware);

export default app;
