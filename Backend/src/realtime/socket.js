import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let ioInstance = null;

// userId -> Set<socketId>
const userIdToSockets = new Map();

function addSocket(userId, socketId) {
  const set = userIdToSockets.get(userId) || new Set();
  set.add(socketId);
  userIdToSockets.set(userId, set);
}

function removeSocket(userId, socketId) {
  const set = userIdToSockets.get(userId);
  if (!set) return;
  set.delete(socketId);
  if (set.size === 0) userIdToSockets.delete(userId);
}

export function initSocket(server, { corsOrigin }) {
  ioInstance = new Server(server, {
    cors: {
      origin: corsOrigin,
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace("Bearer ", "");
      if (!token) return next(); // allow anonymous, but won't join rooms
      const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
      socket.user = { _id: decoded._id, role: decoded.role };
      next();
    } catch (err) {
      // Allow connection without auth, but no rooms
      next();
    }
  });

  ioInstance.on("connection", (socket) => {
    const user = socket.user;
    if (user?._id) {
      // Join user room
      socket.join(`user:${user._id}`);
      addSocket(user._id, socket.id);
      // If owner, also join owner room
      if (user.role === "owner") {
        socket.join(`owner:${user._id}`);
      }
    }

    socket.on("disconnect", () => {
      if (user?._id) removeSocket(user._id, socket.id);
    });
  });

  return ioInstance;
}

export function getIO() {
  if (!ioInstance) {
    throw new Error("Socket.io not initialized. Call initSocket(server) first.");
  }
  return ioInstance;
}

export function emitToOwner(ownerId, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`owner:${ownerId}`).emit(event, payload);
}

export function emitToUser(userId, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
}
