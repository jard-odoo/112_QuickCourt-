import app from "./app.js";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { DB_NAME } from "./constants.js";
import http from "http";
import { initSocket } from "./realtime/socket.js";

dotenv.config();

const PORT = process.env.PORT || 8000;
const MONGO_URI = `${process.env.MONGO_URI}/${DB_NAME}?retryWrites=true&w=majority`;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");

    const server = http.createServer(app);

    // Initialize socket.io
    initSocket(server, { corsOrigin: process.env.CORS_ORIGIN?.trim() || process.env.FRONTEND_URL?.trim() || "http://localhost:5173" });

    server.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });
