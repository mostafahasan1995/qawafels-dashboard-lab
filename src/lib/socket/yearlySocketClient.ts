import { io, Socket } from "socket.io-client";
import {
  YearlyClientToServerEvents,
  YearlyServerToClientEvents,
} from "./yearlyTypes";

let yearlySocket: Socket<
  YearlyServerToClientEvents,
  YearlyClientToServerEvents
> | null = null;

// Build yearly socket URL: Read VITE_YEARLY_AUCTIONS_SOCKET_URL first, fallback to https://realtime-staging.qawafels.com/yearly-auctions
// Ensure the final URL always includes /yearly-auctions
const buildYearlySocketUrl = (): string => {
  const envUrl = import.meta.env.VITE_YEARLY_AUCTIONS_SOCKET_URL;

  if (envUrl) {
    // If env var is set, use it as-is (should already include /yearly-auctions)
    // But ensure it ends with /yearly-auctions if it doesn't
    if (envUrl.includes("/yearly-auctions")) {
      return envUrl;
    }
    // If env var doesn't include /yearly-auctions, append it
    return envUrl.endsWith("/")
      ? `${envUrl}yearly-auctions`
      : `${envUrl}/yearly-auctions`;
  }

  // Fallback to default
  return "https://realtime-staging.qawafels.com/yearly-auctions";
};

const YEARLY_SOCKET_URL = buildYearlySocketUrl();

// Export the URL for use in components
export const getYearlySocketUrl = () => YEARLY_SOCKET_URL;

// Debug: Log the URL being used
console.log("[Yearly Socket] Configuration:", {
  VITE_YEARLY_AUCTIONS_SOCKET_URL: import.meta.env.VITE_YEARLY_AUCTIONS_SOCKET_URL,

  finalUrl: YEARLY_SOCKET_URL,
  env: import.meta.env.MODE,
});

export const getYearlySocket = (
  token?: string,
): Socket<YearlyServerToClientEvents, YearlyClientToServerEvents> => {
  if (!yearlySocket) {
    console.log(
      "[Yearly Socket] Creating new socket connection to:",
      YEARLY_SOCKET_URL,
    );
    yearlySocket = io(YEARLY_SOCKET_URL, {
      transports: ["polling"], // Force polling only (works behind Apache/Passenger)
      upgrade: false, // Disable upgrade to websocket
      path: "/socket.io", // Explicit path
      withCredentials: true,
      auth: token ? { token } : {},
      autoConnect: false,
      reconnection: true,
      // Long-running yearly live pages: keep retrying forever so we can recover
      // after laptop sleeps, network drops, or aggressive Chrome tab throttling.
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    // Log socket.io options after creation
    console.log("[Yearly Socket] Socket.io options:", {
      url: YEARLY_SOCKET_URL,
      transports: yearlySocket.io.opts.transports,
      upgrade: yearlySocket.io.opts.upgrade,
      path: yearlySocket.io.opts.path,
      withCredentials: yearlySocket.io.opts.withCredentials,
    });

    yearlySocket.on("connect_error", (error) => {
      console.error("[Yearly Socket] Connection error:", error.message);
      console.error(
        "[Yearly Socket] Attempting to connect to:",
        YEARLY_SOCKET_URL,
      );
    });

    yearlySocket.on("connect", () => {
      console.log("[Yearly Socket] Connected successfully");
      console.log("[Yearly Socket] Socket ID:", yearlySocket?.id);
    });

    yearlySocket.on("disconnect", (reason) => {
      console.log("[Yearly Socket] Disconnected:", reason);
    });

    yearlySocket.io.on("reconnect", (attempt) => {
      console.log("[Yearly Socket] Reconnected after", attempt, "attempts");
    });

    yearlySocket.io.on("reconnect_attempt", (attempt) => {
      console.log("[Yearly Socket] Reconnection attempt:", attempt);
    });

    yearlySocket.io.on("reconnect_error", (error) => {
      console.error("[Yearly Socket] Reconnection error:", error.message);
    });
  } else if (token) {
    const currentAuth = (yearlySocket.auth as Record<string, unknown>) || {};
    if (token !== currentAuth.token) {
      yearlySocket.auth = { token };
      if (yearlySocket.connected) {
        yearlySocket.disconnect();
        yearlySocket.connect();
      }
    }
  }

  return yearlySocket;
};

export const disconnectYearlySocket = () => {
  if (yearlySocket) {
    console.log("[Yearly Socket] Disconnecting...");
    yearlySocket.disconnect();
    yearlySocket = null;
  }
};

export const resetYearlySocket = () => {
  console.log(
    "[Yearly Socket] Resetting socket (will recreate on next getYearlySocket call)",
  );
  disconnectYearlySocket();
};
