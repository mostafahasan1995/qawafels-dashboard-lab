import { io, Socket } from "socket.io-client";
import { ServerToClientEvents, ClientToServerEvents } from "./types";

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;


const isDevelopment = import.meta.env.DEV || import.meta.env.MODE === 'development';
const SOCKET_URL = isDevelopment
  ? "https://realtime-staging.qawafels.com/auctions"
  : (import.meta.env.VITE_AUCTIONS_SOCKET_URL || "https://realtime-staging.qawafels.com/auctions");

export const getSocket = (
  token?: string,
): Socket<ServerToClientEvents, ClientToServerEvents> => {
  if (!socket) {
    console.log(
      "🔌 [Admin Socket] Initializing socket connection to:",
      SOCKET_URL,
    );

    // Create socket connection - works with or without token
    socket = io(SOCKET_URL, {
      transports: ["polling"], // Force polling for Passenger compatibility
      upgrade: false, // Disable WebSocket upgrade attempts
      withCredentials: true,
      auth: token ? { token } : {},
      autoConnect: false, // Control connection manually
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    // Add error handling with detailed logging for admin
    socket.on("connect_error", (error) => {
      console.error("❌ [Admin Socket] Connection error:", error.message);
      console.error("❌ [Admin Socket] Attempting to connect to:", SOCKET_URL);
    });

    socket.on("connect", () => {
      console.log("✅ [Admin Socket] Connected successfully (polling mode)");
      console.log("✅ [Admin Socket] Socket ID:", socket?.id);
    });

    socket.on("disconnect", (reason) => {
      console.log("⚠️ [Admin Socket] Disconnected:", reason);
    });

    socket.io.on("reconnect", (attempt) => {
      console.log("🔄 [Admin Socket] Reconnected after", attempt, "attempts");
    });

    socket.io.on("reconnect_attempt", (attempt) => {
      console.log("🔄 [Admin Socket] Reconnection attempt:", attempt);
    });

    socket.io.on("reconnect_error", (error) => {
      console.error("❌ [Admin Socket] Reconnection error:", error.message);
    });
  } else if (token) {
    // Update auth token if provided
    const currentAuth = (socket.auth as Record<string, unknown>) || {};
    if (token !== currentAuth.token) {
      socket.auth = { token };
      if (socket.connected) {
        socket.disconnect();
        socket.connect();
      }
    }
  }

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    console.log("🔌 [Admin Socket] Disconnecting...");
    socket.disconnect();
    socket = null;
  }
};
