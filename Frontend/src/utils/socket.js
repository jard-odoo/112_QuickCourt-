import { io } from "socket.io-client";

let socket;

export function getSocket() {
  if (socket) return socket;

  const url = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
  const token = localStorage.getItem("accessToken");

  socket = io(url, {
    autoConnect: true,
    transports: ["websocket"],
    withCredentials: true,
    auth: token ? { token } : undefined,
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
