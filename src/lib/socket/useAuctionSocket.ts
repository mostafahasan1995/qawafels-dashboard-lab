import { useEffect, useRef } from "react";
import { Socket } from "socket.io-client";
import { getSocket } from "./socketClient";
import {
  ServerToClientEvents,
  ClientToServerEvents,
  AuctionStatePayload,
  BidCreatedPayload,
  AuctionExtendedPayload,
  AuctionReserveTriggeredPayload,
  AuctionClosedPayload,
  SocketErrorPayload,
} from "./types";

interface UseAuctionSocketProps {
  auctionId: string;
  token?: string;
  onState?: (payload: AuctionStatePayload) => void;
  onBidCreated?: (payload: BidCreatedPayload) => void;
  onExtended?: (payload: AuctionExtendedPayload) => void;
  onReserveTriggered?: (payload: AuctionReserveTriggeredPayload) => void;
  onClosed?: (payload: AuctionClosedPayload) => void;
  onError?: (payload: SocketErrorPayload) => void;
}

export const useAuctionSocket = ({
  auctionId,
  token,
  onState,
  onBidCreated,
  onExtended,
  onReserveTriggered,
  onClosed,
  onError,
}: UseAuctionSocketProps) => {
  const socketRef = useRef<Socket<
    ServerToClientEvents,
    ClientToServerEvents
  > | null>(null);

  // Store handlers in refs so the socket effect doesn't re-run on every render.
  const onStateRef = useRef<UseAuctionSocketProps["onState"]>(onState);
  const onBidCreatedRef =
    useRef<UseAuctionSocketProps["onBidCreated"]>(onBidCreated);
  const onExtendedRef = useRef<UseAuctionSocketProps["onExtended"]>(onExtended);
  const onReserveTriggeredRef =
    useRef<UseAuctionSocketProps["onReserveTriggered"]>(onReserveTriggered);
  const onClosedRef = useRef<UseAuctionSocketProps["onClosed"]>(onClosed);
  const onErrorRef = useRef<UseAuctionSocketProps["onError"]>(onError);

  useEffect(() => {
    onStateRef.current = onState;
    onBidCreatedRef.current = onBidCreated;
    onExtendedRef.current = onExtended;
    onReserveTriggeredRef.current = onReserveTriggered;
    onClosedRef.current = onClosed;
    onErrorRef.current = onError;
  }, [
    onState,
    onBidCreated,
    onExtended,
    onReserveTriggered,
    onClosed,
    onError,
  ]);

  const currentAuctionIdRef = useRef<string>("");
  const lastJoinedAuctionIdRef = useRef<string>("");
  const lastJoinAtRef = useRef<number>(0);
  const lastLeftAuctionIdRef = useRef<string>("");

  useEffect(() => {
    currentAuctionIdRef.current = auctionId;
  }, [auctionId]);

  // Keep socket instance updated when token changes (does not join/leave).
  useEffect(() => {
    socketRef.current = getSocket(token);
  }, [token]);

  useEffect(() => {
    // Initialize socket (works with or without token)
    const socket = getSocket(token);
    socketRef.current = socket;

    const joinIfNeeded = (id: string) => {
      if (!id) return;
      const now = Date.now();
      // Prevent rapid duplicate joins for same auctionId (StrictMode, reconnect churn, etc.).
      if (
        lastJoinedAuctionIdRef.current === id &&
        now - lastJoinAtRef.current < 500
      ) {
        return;
      }
      console.log("📥 [Admin Socket] Joining auction room:", id);
      socket.emit("auction:join", { auctionId: id });
      lastJoinedAuctionIdRef.current = id;
      lastJoinAtRef.current = now;
    };

    const leaveIfNeeded = (id: string) => {
      if (!id) return;
      if (lastLeftAuctionIdRef.current === id) return;
      console.log("📤 [Admin Socket] Leaving auction room:", id);
      socket.emit("auction:leave", { auctionId: id });
      lastLeftAuctionIdRef.current = id;
    };

    const handleConnect = () => joinIfNeeded(currentAuctionIdRef.current);
    const handleReconnect = () => joinIfNeeded(currentAuctionIdRef.current);

    // Socket listeners (use refs to always call latest handlers)
    const handleState = (payload: AuctionStatePayload) => {
      console.log("📊 [Admin Socket] Received auction:state", payload);
      onStateRef.current?.(payload);
    };
    const handleBidCreated = (payload: BidCreatedPayload) => {
      console.log("💰 [Admin Socket] Received bid:created", payload);
      onBidCreatedRef.current?.(payload);
    };
    const handleExtended = (payload: AuctionExtendedPayload) => {
      console.log("⏰ [Admin Socket] Received auction:extended", payload);
      onExtendedRef.current?.(payload);
    };
    const handleReserveTriggered = (
      payload: AuctionReserveTriggeredPayload,
    ) => {
      console.log(
        "🎯 [Admin Socket] Received auction:reserveTriggered",
        payload,
      );
      onReserveTriggeredRef.current?.(payload);
    };
    const handleClosed = (payload: AuctionClosedPayload) => {
      console.log("🔒 [Admin Socket] Received auction:closed", payload);
      onClosedRef.current?.(payload);
    };
    const handleError = (payload: SocketErrorPayload) => {
      console.error("❌ [Admin Socket] Received error", payload);
      onErrorRef.current?.(payload);
    };

    // Register listeners BEFORE connect/join
    socket.on("connect", handleConnect);
    // socket.io-client v4 reconnect event lives on the Manager
    (
      socket.io as unknown as {
        on: (event: string, handler: () => void) => void;
      }
    )?.on?.("reconnect", handleReconnect);

    socket.on("auction:state", handleState);
    socket.on("bid:created", handleBidCreated);
    socket.on("auction:extended", handleExtended);
    socket.on("auction:reserveTriggered", handleReserveTriggered);
    socket.on("auction:closed", handleClosed);
    socket.on("error", handleError);

    // StrictMode fix: if socket is already connected, delay the initial join to the next tick.
    let joinTimer: ReturnType<typeof setTimeout> | null = null;

    if (!socket.connected) {
      socket.connect();
    } else {
      joinTimer = setTimeout(() => joinIfNeeded(auctionId), 0);
    }

    return () => {
      if (joinTimer) clearTimeout(joinTimer);
      socket.off("connect", handleConnect);
      (
        socket.io as unknown as {
          off: (event: string, handler: () => void) => void;
        }
      )?.off?.("reconnect", handleReconnect);

      socket.off("auction:state", handleState);
      socket.off("bid:created", handleBidCreated);
      socket.off("auction:extended", handleExtended);
      socket.off("auction:reserveTriggered", handleReserveTriggered);
      socket.off("auction:closed", handleClosed);
      socket.off("error", handleError);

      // Only leave the current room once on unmount.
      leaveIfNeeded(currentAuctionIdRef.current);
    };
    // Intentionally exclude callbacks from deps; they are stored in refs above.
     
  }, [auctionId, token]);

  // Helper to emit bid - only authenticated users can place bids
  const placeBid = (amount: number) => {
    if (socketRef.current && auctionId) {
      console.log("💸 [Admin Socket] Placing bid:", { auctionId, amount });
      socketRef.current.emit("bid:place", { auctionId, amount });
    }
  };

  return { socket: socketRef.current, placeBid };
};
