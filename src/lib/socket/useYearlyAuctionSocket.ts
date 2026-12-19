import { useEffect, useRef, useState } from "react";
import { Socket } from "socket.io-client";
import { getYearlySocket } from "./yearlySocketClient";

/** Enable debug logs for auction switching. Set in console: localStorage.setItem("DEBUG_SOCKET","1") */
const DEBUG_SOCKET = typeof window !== "undefined" && localStorage.getItem("DEBUG_SOCKET") === "1";
import {
  YearlyAuctionGroupClosedPayload,
  YearlyAuctionGroupPausedSocketPayload,
  YearlyAuctionGroupResumedSocketPayload,
  YearlyAuctionGroupReserveTriggeredPayload,
  YearlyAuctionGroupStartedPayload,
  YearlyAuctionGroupStatePayload,
  YearlyBidCreatedPayload,
  YearlyBidRejectedPayload,
  YearlyClientToServerEvents,
  YearlyServerToClientEvents,
  YearlySocketErrorPayload,
} from "./yearlyTypes";
import { parseMoneyValue } from "@/utils/money";

interface UseYearlyAuctionSocketProps {
  groupAuctionId: string;
  token?: string;
  userRole?: string; // User role for admin actions
  onGroupStarted?: (payload: YearlyAuctionGroupStartedPayload) => void;
  onState?: (payload: YearlyAuctionGroupStatePayload) => void;
  onBidCreated?: (payload: YearlyBidCreatedPayload) => void;
  onBidRejected?: (payload: YearlyBidRejectedPayload) => void;
  onReserveTriggered?: (
    payload: YearlyAuctionGroupReserveTriggeredPayload,
  ) => void;
  onClosed?: (payload: YearlyAuctionGroupClosedPayload) => void;
  onError?: (payload: YearlySocketErrorPayload) => void;
  onConnect?: () => void;
  onConnectError?: (error: Error) => void;
  onAnnouncement?: (payload: {
    groupAuctionId?: string;
    message: string | null;
    title?: string | null;
    level?: "info" | "warning" | "danger" | "error" | "success";
    timestamp?: string;
    fromAdminId?: string | null;
    clear?: boolean;
  }) => void;
  /** Called when withdraw, closeAsUnsold, closeAsSold, or skip is emitted - parent can clear state immediately */
  onWithdrawOrClose?: (auctionGroupId: string) => void;
  /** Called when auction_group:rebid_requested response is received */
  onRebidRequested?: (payload: {
    auctionGroupId?: string;
    success?: boolean;
    message?: string;
  }) => void;
  /** Called when stale-recovery triggers (visibility/focus/online/watchdog or manual). */
  onResync?: (reason: ResyncReason) => void;
  /** Called when N consecutive recovery attempts received no realtime event in time. */
  onStaleRecoveryFailure?: (count: number) => void;
}

export type ResyncReason =
  | "visibility"
  | "focus"
  | "online"
  | "watchdog"
  | "manual";

/** Stale-recovery tunables. */
const STALE_THRESHOLD_MS = 45_000;
const STALE_CHECK_INTERVAL_MS = 15_000;
const FORCE_RESYNC_THROTTLE_MS = 5_000;
const RECOVERY_FAILURE_TIMEOUT_MS = 10_000;
const FAILURE_TOAST_THRESHOLD = 3;

const extractAuctionGroupId = (payload: {
  auctionGroupId?: string;
  auction_group_id?: string;
  auctionGroup?: { id?: string };
}) =>
  payload?.auctionGroupId ||
  payload?.auction_group_id ||
  payload?.auctionGroup?.id ||
  "";

const extractNextAuctionGroupId = (payload: {
  nextAuctionGroupId?: string;
  next_auction_group_id?: string;
}) => payload?.nextAuctionGroupId || payload?.next_auction_group_id || "";

export const useYearlyAuctionSocket = ({
  groupAuctionId,
  token,
  userRole,
  onGroupStarted,
  onState,
  onBidCreated,
  onBidRejected,
  onReserveTriggered,
  onClosed,
  onError,
  onConnect,
  onConnectError,
  onAnnouncement,
  onWithdrawOrClose,
  onRebidRequested,
  onResync,
  onStaleRecoveryFailure,
}: UseYearlyAuctionSocketProps) => {
  const socketRef = useRef<Socket<
    YearlyServerToClientEvents,
    YearlyClientToServerEvents
  > | null>(null);
  const [auctionGroupId, setAuctionGroupId] = useState<string>("");

  const onGroupStartedRef =
    useRef<UseYearlyAuctionSocketProps["onGroupStarted"]>(onGroupStarted);
  const onStateRef = useRef<UseYearlyAuctionSocketProps["onState"]>(onState);
  const onBidCreatedRef =
    useRef<UseYearlyAuctionSocketProps["onBidCreated"]>(onBidCreated);
  const onBidRejectedRef =
    useRef<UseYearlyAuctionSocketProps["onBidRejected"]>(onBidRejected);
  const onReserveTriggeredRef =
    useRef<UseYearlyAuctionSocketProps["onReserveTriggered"]>(
      onReserveTriggered,
    );
  const onClosedRef = useRef<UseYearlyAuctionSocketProps["onClosed"]>(onClosed);
  const onErrorRef = useRef<UseYearlyAuctionSocketProps["onError"]>(onError);
  const onConnectRef =
    useRef<UseYearlyAuctionSocketProps["onConnect"]>(onConnect);
  const onConnectErrorRef =
    useRef<UseYearlyAuctionSocketProps["onConnectError"]>(onConnectError);
  const onAnnouncementRef =
    useRef<UseYearlyAuctionSocketProps["onAnnouncement"]>(onAnnouncement);
  const onWithdrawOrCloseRef =
    useRef<UseYearlyAuctionSocketProps["onWithdrawOrClose"]>(onWithdrawOrClose);
  const onRebidRequestedRef =
    useRef<UseYearlyAuctionSocketProps["onRebidRequested"]>(onRebidRequested);
  const onResyncRef =
    useRef<UseYearlyAuctionSocketProps["onResync"]>(onResync);
  const onStaleRecoveryFailureRef =
    useRef<UseYearlyAuctionSocketProps["onStaleRecoveryFailure"]>(
      onStaleRecoveryFailure,
    );

  useEffect(() => {
    onGroupStartedRef.current = onGroupStarted;
    onStateRef.current = onState;
    if (DEBUG_SOCKET) {
      console.log("[Yearly Socket DEBUG] onState ref updated:", {
        hasCallback: !!onState,
        groupAuctionId,
      });
    }
    onBidCreatedRef.current = onBidCreated;
    onBidRejectedRef.current = onBidRejected;
    onReserveTriggeredRef.current = onReserveTriggered;
    onClosedRef.current = onClosed;
    onErrorRef.current = onError;
    onConnectRef.current = onConnect;
    onConnectErrorRef.current = onConnectError;
    onAnnouncementRef.current = onAnnouncement;
    onWithdrawOrCloseRef.current = onWithdrawOrClose;
    onRebidRequestedRef.current = onRebidRequested;
    onResyncRef.current = onResync;
    onStaleRecoveryFailureRef.current = onStaleRecoveryFailure;
  }, [
    onGroupStarted,
    onState,
    onBidCreated,
    onBidRejected,
    onReserveTriggered,
    onClosed,
    onError,
    onConnect,
    onConnectError,
    onAnnouncement,
    onWithdrawOrClose,
    onRebidRequested,
    onResync,
    onStaleRecoveryFailure,
  ]);

  const currentGroupAuctionIdRef = useRef<string>("");
  const currentAuctionGroupIdRef = useRef<string>("");
  const lastJoinedGroupAuctionIdRef = useRef<string>("");
  const lastJoinedAuctionGroupIdRef = useRef<string>("");
  const lastJoinAtRef = useRef<number>(0);
  const hasReceivedStateRef = useRef<boolean>(false);
  const stateRequestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  /** When set, ignore state updates for this auction (withdraw/close was initiated) */
  const closingAuctionGroupIdRef = useRef<string | null>(null);
  /** Last closed auction group ID - ignore stale state events for it */
  const lastClosedAuctionGroupIdRef = useRef<string | null>(null);
  /** Last realtime event timestamp for stale-recovery watchdog. */
  const lastEventAtRef = useRef<number>(Date.now());
  const lastForceResyncAtRef = useRef<number>(0);
  const recoveryFailureCountRef = useRef<number>(0);
  const recoveryFailureTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  /** Forwards forceResync to imperative callers (returned from hook). */
  const forceResyncRef = useRef<(reason?: ResyncReason) => void>(() => {});

  // Note: We rely ENTIRELY on socket events from NestJS yearly-auctions namespace
  // NestJS is the source of truth for real-time bidding state
  // Laravel is only used for static data (user lists, auction details, etc.)
  // Socket events:
  // - auction_group:started (when a new auction group starts)
  // - auction_group:state (state updates including current price, bids, timer)
  // - auction_group:closed (when an auction closes, with nextAuctionGroupId if available)

  useEffect(() => {
    currentGroupAuctionIdRef.current = groupAuctionId;
    setAuctionGroupId("");
    hasReceivedStateRef.current = false;
    // Clear any existing state request timer when groupAuctionId changes
    if (stateRequestTimerRef.current) {
      clearTimeout(stateRequestTimerRef.current);
      stateRequestTimerRef.current = null;
    }
  }, [groupAuctionId]);

  // Note: We don't reset the socket here because React Strict Mode
  // causes components to mount/unmount/remount, which would disconnect
  // the socket multiple times. The socket is a singleton and will persist
  // across component remounts, which is what we want.
  useEffect(() => {
    socketRef.current = getYearlySocket(token);
  }, [token]);

  useEffect(() => {
    const socket = getYearlySocket(token);
    socketRef.current = socket;

    const joinGroupAuctionIfNeeded = (id: string) => {
      if (!id) return;
      const now = Date.now();
      if (
        lastJoinedGroupAuctionIdRef.current === id &&
        now - lastJoinAtRef.current < 500
      ) {
        return;
      }
      console.log("[Yearly Socket] Joining group_auction room:", id);
      socket.emit("group_auction:join", { groupAuctionId: id });
      lastJoinedGroupAuctionIdRef.current = id;
      lastJoinAtRef.current = now;
    };

    const joinAuctionGroupIfNeeded = (id: string) => {
      if (!id) return;
      if (DEBUG_SOCKET) {
        console.log("[Yearly Socket DEBUG] joinAuctionGroupIfNeeded called:", {
          id,
          currentRef: currentAuctionGroupIdRef.current,
        });
      }
      const now = Date.now();
      // Allow join if it's a different ID or if enough time has passed (prevent rapid duplicate joins)
      if (
        lastJoinedAuctionGroupIdRef.current === id &&
        now - lastJoinAtRef.current < 500
      ) {
        console.log(
          "[Yearly Socket] Skipping duplicate join for auction_group:",
          id,
        );
        return;
      }
      console.log("[Yearly Socket] Joining auction_group room:", id);
      if (socket.connected) {
        socket.emit("auction_group:join", { auctionGroupId: id });
        lastJoinedAuctionGroupIdRef.current = id;
        lastJoinAtRef.current = now;
      } else {
        console.warn(
          "[Yearly Socket] Cannot join auction_group: socket not connected",
        );
      }
    };

    /** Bump activity marker and reset stale-recovery failure tracking. */
    const markEventReceived = () => {
      lastEventAtRef.current = Date.now();
      recoveryFailureCountRef.current = 0;
      if (recoveryFailureTimerRef.current) {
        clearTimeout(recoveryFailureTimerRef.current);
        recoveryFailureTimerRef.current = null;
      }
    };

    /**
     * Force a stale-recovery resync:
     * - reconnect socket if disconnected (handleConnect rejoins)
     * - otherwise re-emit group_auction:join + auction_group:join so NestJS
     *   re-broadcasts auction_group:state for the current room
     * Throttled so visibility/focus/online/watchdog don't spam joins.
     */
    const forceResync = (reason: ResyncReason = "manual") => {
      const now = Date.now();
      if (now - lastForceResyncAtRef.current < FORCE_RESYNC_THROTTLE_MS) {
        return;
      }
      lastForceResyncAtRef.current = now;

      // Reset throttle state on the join helpers so re-joins actually emit.
      lastJoinedGroupAuctionIdRef.current = "";
      lastJoinedAuctionGroupIdRef.current = "";
      lastJoinAtRef.current = 0;

      const targetGroupAuctionId =
        currentGroupAuctionIdRef.current || groupAuctionId;

      console.log("[Yearly Socket Recovery] forceResync triggered:", {
        reason,
        connected: socket.connected,
        groupAuctionId: targetGroupAuctionId,
        auctionGroupId: currentAuctionGroupIdRef.current || null,
        msSinceLastEvent: now - lastEventAtRef.current,
      });

      onResyncRef.current?.(reason);

      if (!socket.connected) {
        // socket.io will fire 'connect' which runs handleConnect → rejoins rooms.
        socket.connect();
      } else {
        if (targetGroupAuctionId) {
          joinGroupAuctionIfNeeded(targetGroupAuctionId);
        }
        if (currentAuctionGroupIdRef.current) {
          joinAuctionGroupIfNeeded(currentAuctionGroupIdRef.current);
        }
      }

      // Failure tracker: if no realtime event arrives soon after the resync,
      // count this as a failed attempt. Threshold of consecutive failures
      // surfaces a non-intrusive warning to the UI.
      if (recoveryFailureTimerRef.current) {
        clearTimeout(recoveryFailureTimerRef.current);
      }
      recoveryFailureTimerRef.current = setTimeout(() => {
        recoveryFailureCountRef.current += 1;
        console.warn(
          "[Yearly Socket Recovery] Resync produced no event in window; consecutive failures:",
          recoveryFailureCountRef.current,
        );
        if (recoveryFailureCountRef.current >= FAILURE_TOAST_THRESHOLD) {
          onStaleRecoveryFailureRef.current?.(recoveryFailureCountRef.current);
        }
      }, RECOVERY_FAILURE_TIMEOUT_MS);
    };
    forceResyncRef.current = forceResync;

    const handleConnect = () => {
      console.log(
        "[Yearly Socket] Connected to NestJS yearly-auctions namespace",
      );
      // Treat a successful (re)connect as activity so we don't immediately
      // surface a "stale" warning while waiting for the first state event.
      markEventReceived();
      hasReceivedStateRef.current = false;

      // Join group_auction room first
      console.log(
        "[Yearly Socket] Joining group_auction room:",
        groupAuctionId,
      );
      joinGroupAuctionIfNeeded(groupAuctionId);

      // Rejoin active auction group if we already know about it
      if (currentAuctionGroupIdRef.current) {
        console.log(
          "[Yearly Socket] Rejoining known auction_group:",
          currentAuctionGroupIdRef.current,
        );
        joinAuctionGroupIfNeeded(currentAuctionGroupIdRef.current);
        // NestJS will send auction_group:state after we join
      } else {
        // If we don't have an auction group ID yet, wait for NestJS to send events
        // After joining group_auction:join, NestJS will send:
        // - auction_group:started (if there's an active auction)
        // - OR we wait for auction_group:started when next auction becomes active
        console.log(
          "[Yearly Socket] Waiting for NestJS to send auction_group:started or auction_group:state",
        );
      }
      onConnectRef.current?.();
    };
    const handleReconnect = () => {
      console.log("[Yearly Socket] Reconnected to NestJS, rejoining rooms");
      markEventReceived();
      hasReceivedStateRef.current = false;
      // Reset throttle on join helpers so the rejoin actually emits.
      lastJoinedGroupAuctionIdRef.current = "";
      lastJoinedAuctionGroupIdRef.current = "";
      lastJoinAtRef.current = 0;
      joinGroupAuctionIfNeeded(groupAuctionId);

      // Rejoin active auction group if exists
      if (currentAuctionGroupIdRef.current) {
        console.log(
          "[Yearly Socket] Rejoining auction_group after reconnect:",
          currentAuctionGroupIdRef.current,
        );
        joinAuctionGroupIfNeeded(currentAuctionGroupIdRef.current);
        // NestJS will send auction_group:state after we rejoin
      } else {
        console.log(
          "[Yearly Socket] No active auction_group, waiting for NestJS events",
        );
      }
    };
    const handleConnectError = (error: Error) => {
      console.error("[Yearly Socket] Connect error:", error.message);
      onConnectErrorRef.current?.(error);

      // Socket.io has built-in reconnection logic, but we can add custom handling
      // The socket will automatically try to reconnect based on reconnection settings
      // We just need to make sure we rejoin rooms after successful reconnect (handled in handleReconnect)
    };

    const handleGroupStarted = (payload: YearlyAuctionGroupStartedPayload) => {
      const nextAuctionGroupId = extractAuctionGroupId(payload);
      console.log("[Yearly Socket] Received auction_group:started event:", {
        nextAuctionGroupId,
        snapshot: payload.snapshot,
      });

      // Mark that we've received state from socket
      hasReceivedStateRef.current = true;

      if (nextAuctionGroupId) {
        // Leave old room if switching to a new one
        if (
          currentAuctionGroupIdRef.current &&
          currentAuctionGroupIdRef.current !== nextAuctionGroupId
        ) {
          console.log(
            "[Yearly Socket] Leaving old auction_group room:",
            currentAuctionGroupIdRef.current,
          );
          socket.emit("auction_group:leave", {
            auctionGroupId: currentAuctionGroupIdRef.current,
          });
        }

        currentAuctionGroupIdRef.current = nextAuctionGroupId;
        setAuctionGroupId(nextAuctionGroupId);
        joinAuctionGroupIfNeeded(nextAuctionGroupId);

        // A brand-new live room must never be blocked by close-tracking refs
        // left over from the previous skipped/withdrawn/sold room. This is the
        // critical guard that fixes the post-skip "frozen page" deadlock.
        if (
          lastClosedAuctionGroupIdRef.current &&
          lastClosedAuctionGroupIdRef.current === nextAuctionGroupId
        ) {
          console.log(
            "[Yearly Socket] Clearing lastClosed ref that matched the started room:",
            nextAuctionGroupId,
          );
          lastClosedAuctionGroupIdRef.current = null;
        }
        if (
          closingAuctionGroupIdRef.current &&
          closingAuctionGroupIdRef.current !== nextAuctionGroupId
        ) {
          // The previous "closing" room is no longer relevant; do not let it
          // suppress state for the room we're now in.
          console.log(
            "[Yearly Socket] Clearing stale closing ref now that next room started:",
            {
              stale: closingAuctionGroupIdRef.current,
              next: nextAuctionGroupId,
            },
          );
          closingAuctionGroupIdRef.current = null;
        }
        if (closingAuctionGroupIdRef.current === nextAuctionGroupId) {
          // The room we believed was "closing" turned out to be the new live
          // room (e.g., a rebid reopened it). Drop the closing flag.
          closingAuctionGroupIdRef.current = null;
        }

        // The snapshot in the payload contains the full state
        // Trigger state callback if snapshot is provided
        if (payload.snapshot && onStateRef.current) {
          console.log(
            "[Yearly Socket] Processing auction_group:started snapshot, calling onState callback",
          );
          onStateRef.current(
            payload.snapshot as YearlyAuctionGroupStatePayload,
          );
        }
      }

      // Always call the onGroupStarted callback
      if (onGroupStartedRef.current) {
        console.log("[Yearly Socket] Calling onGroupStarted callback");
        onGroupStartedRef.current(payload);
      } else {
        console.warn(
          "[Yearly Socket] ⚠️ onGroupStarted callback is not defined!",
        );
      }
    };

    const handleState = (payload: YearlyAuctionGroupStatePayload) => {
      // Normalize payload: backend may send array
      const raw = Array.isArray(payload) ? payload[0] : payload;
      const incomingId = extractAuctionGroupId(raw);
      const incomingStatus = raw?.status || raw?.state;

      // Ignore state updates for auction we're closing (withdraw/closeAsUnsold/closeAsSold)
      if (
        closingAuctionGroupIdRef.current &&
        incomingId === closingAuctionGroupIdRef.current
      ) {
        console.log(
          "[Yearly Socket] Ignoring state for closing auction:",
          incomingId,
        );
        return;
      }

      // Filter: ignore stale state for the closed auction (we already switched)
      if (
        lastClosedAuctionGroupIdRef.current &&
        incomingId === lastClosedAuctionGroupIdRef.current
      ) {
        if (DEBUG_SOCKET) {
          console.log(
            "[Yearly Socket DEBUG] Ignoring stale state for closed auction:",
            incomingId,
          );
        }
        return;
      }

      // Filter: ignore state for wrong auction (we only care about current room)
      if (
        currentAuctionGroupIdRef.current &&
        incomingId !== currentAuctionGroupIdRef.current
      ) {
        if (DEBUG_SOCKET) {
          console.log("[Yearly Socket DEBUG] Ignoring state for wrong auction:", {
            current: currentAuctionGroupIdRef.current,
            incoming: incomingId,
          });
        }
        return;
      }

      if (DEBUG_SOCKET) {
        console.log("[Yearly Socket DEBUG] handleState current vs incoming:", {
          currentRef: currentAuctionGroupIdRef.current,
          incomingId,
          payloadStatus: incomingStatus,
          onStateDefined: !!onStateRef.current,
        });
      }
      console.log("[Yearly Socket] Received auction_group:state event:", {
        auctionGroupId: incomingId,
        status: incomingStatus,
        currentPrice: raw?.currentPrice || raw?.current_price,
        highestBidder: raw?.highestBidder || raw?.highest_bidder,
        bidsCount: raw?.bids?.length || 0,
      });

      hasReceivedStateRef.current = true;

      // Clear lastClosed when we receive state for the new current auction.
      // We accept any non-closing status to avoid deadlocks where a room is
      // marked closed but only emits market/upcoming state on reopen/rebid.
      if (
        incomingId &&
        incomingId === currentAuctionGroupIdRef.current &&
        incomingStatus !== "closed" &&
        incomingStatus !== "skipped"
      ) {
        if (lastClosedAuctionGroupIdRef.current === incomingId) {
          lastClosedAuctionGroupIdRef.current = null;
        }
        // If we have a stale closing flag from a skip whose close event never
        // arrived, clear it the moment a different live room is delivering
        // state — otherwise it would silently block that new room forever.
        if (
          closingAuctionGroupIdRef.current &&
          closingAuctionGroupIdRef.current !== incomingId
        ) {
          closingAuctionGroupIdRef.current = null;
        }
      }

      // Only call onState for current auction - no room switching in handleState
      if (onStateRef.current) {
        console.log("[Yearly Socket] Calling onState callback");
        onStateRef.current(raw);
      } else {
        console.warn("[Yearly Socket] ⚠️ onState callback is not defined!");
      }
    };

    const handleBidCreated = (payload: YearlyBidCreatedPayload) => {
      console.log("[Yearly Socket] Bid created:", {
        amount: payload.amount,
        bidder: payload.bidder,
        auctionGroupId: extractAuctionGroupId(payload),
      });
      const nextAuctionGroupId = extractAuctionGroupId(payload);
      if (nextAuctionGroupId) {
        hasReceivedStateRef.current = true;
        currentAuctionGroupIdRef.current = nextAuctionGroupId;
        setAuctionGroupId(nextAuctionGroupId);
        joinAuctionGroupIfNeeded(nextAuctionGroupId);
      }
      onBidCreatedRef.current?.(payload);
    };

    const handleReserveTriggered = (
      payload: YearlyAuctionGroupReserveTriggeredPayload,
    ) => {
      console.log("[Yearly Socket] Reserve triggered:", {
        auctionGroupId: extractAuctionGroupId(payload),
        closeAtMs: payload.closeAtMs || payload.close_at_ms,
      });
      const nextAuctionGroupId = extractAuctionGroupId(payload);
      if (nextAuctionGroupId) {
        hasReceivedStateRef.current = true;
        currentAuctionGroupIdRef.current = nextAuctionGroupId;
        setAuctionGroupId(nextAuctionGroupId);
        joinAuctionGroupIfNeeded(nextAuctionGroupId);
      }
      onReserveTriggeredRef.current?.(payload);
    };

    // Polling function to check for next active auction_group
    // Removed API polling - we rely entirely on socket events from the group auction channel

    const handleClosed = (payload: YearlyAuctionGroupClosedPayload) => {
      // Source of truth for the closed room is the payload itself; only fall
      // back to the current ref if the payload carries no id. Skipping is the
      // most race-prone path: backend may emit `auction_group:started` for the
      // next room before `auction_group:closed` for the skipped room, in which
      // case `currentAuctionGroupIdRef.current` already points at the new room
      // and using it here would mistakenly mark the live room as closed.
      const payloadClosedId = extractAuctionGroupId(
        payload as unknown as Parameters<typeof extractAuctionGroupId>[0],
      );
      const closedId = payloadClosedId || currentAuctionGroupIdRef.current;
      const nextId = extractNextAuctionGroupId(payload);
      console.log("[CLOSE_AS_SOLD_DEBUG] listener: auction_group:closed received", {
        payload,
        payloadClosedId,
        closedIdFromRef: currentAuctionGroupIdRef.current,
        resolvedClosedId: closedId,
        nextAuctionGroupId: nextId,
        reason: payload?.reason,
        closingAuctionGroupIdRefBeforeClear: closingAuctionGroupIdRef.current,
      });
      console.log("[Yearly Socket] Auction closed:", {
        closedAuctionGroupId: closedId,
        nextAuctionGroupId: nextId,
        reason: payload.reason,
        winnerId: payload.winnerId,
      });

      // Mark this auction as closed - ignore any late state events for it.
      // Only do this when we are confident `closedId` is actually closing
      // (matches the resolved payload/current room). Never block a live room
      // that we have already moved to.
      if (
        closedId &&
        closedId !== currentAuctionGroupIdRef.current &&
        closedId === payloadClosedId
      ) {
        // We've already advanced past this room; safe to mark it as closed.
        lastClosedAuctionGroupIdRef.current = closedId;
      } else if (closedId === currentAuctionGroupIdRef.current) {
        lastClosedAuctionGroupIdRef.current = closedId;
      } else {
        // Out-of-order close for a room we never tracked — don't poison filters.
        lastClosedAuctionGroupIdRef.current = null;
      }

      // Clear closing flag - we've received the closed event
      if (
        !closingAuctionGroupIdRef.current ||
        closingAuctionGroupIdRef.current === closedId
      ) {
        closingAuctionGroupIdRef.current = null;
      }

      // Leave closed auction room once (best effort) - never leave the room
      // that is currently live (handles the start-before-close race).
      if (closedId && closedId !== nextId && closedId !== currentAuctionGroupIdRef.current) {
        console.log(
          "[Yearly Socket] Leaving closed auction_group room:",
          closedId,
        );
        socket.emit("auction_group:leave", {
          auctionGroupId: closedId,
        });
      } else if (closedId && closedId === currentAuctionGroupIdRef.current) {
        console.log(
          "[Yearly Socket] Leaving closed auction_group room (matches current):",
          closedId,
        );
        socket.emit("auction_group:leave", {
          auctionGroupId: closedId,
        });
      }

      hasReceivedStateRef.current = false;

      // Switch directly - no intermediate clear.
      if (nextId) {
        console.log(
          "[Yearly Socket] Next auction_group provided, joining:",
          nextId,
        );
        currentAuctionGroupIdRef.current = nextId;
        setAuctionGroupId(nextId);
        joinAuctionGroupIfNeeded(nextId);
        // The new room must never be blocked by stale close filters.
        if (lastClosedAuctionGroupIdRef.current === nextId) {
          lastClosedAuctionGroupIdRef.current = null;
        }
      } else if (
        // Only blank the current room ref when we actually closed the live one.
        closedId === currentAuctionGroupIdRef.current
      ) {
        currentAuctionGroupIdRef.current = "";
        setAuctionGroupId("");
        console.log("[Yearly Socket] No next auction_group in payload.");
        console.log(
          "[Yearly Socket] Will receive auction_group:started when next auction is ready.",
        );
      } else {
        console.log(
          "[Yearly Socket] Closed event for non-current room and no nextId; keeping current room:",
          currentAuctionGroupIdRef.current,
        );
      }

      onClosedRef.current?.({ ...payload, closedAuctionGroupId: closedId });
    };

    const handleBidRejected = (payload: YearlyBidRejectedPayload) => {
      onBidRejectedRef.current?.(payload);
    };

    const handleAuctionPaused = (
      payload: YearlyAuctionGroupPausedSocketPayload | YearlyAuctionGroupPausedSocketPayload[],
    ) => {
      const raw = Array.isArray(payload) ? payload[0] : payload;
      const incomingId = extractAuctionGroupId(raw);
      if (
        currentAuctionGroupIdRef.current &&
        incomingId &&
        incomingId !== currentAuctionGroupIdRef.current
      ) {
        if (DEBUG_SOCKET) {
          console.log("[Yearly Socket DEBUG] Ignoring paused for other auction:", {
            current: currentAuctionGroupIdRef.current,
            incoming: incomingId,
          });
        }
        return;
      }
      const reason =
        raw.pauseReason ??
        raw.pause_reason ??
        raw.reason ??
        raw.message ??
        null;
      onStateRef.current?.({
        ...(raw as YearlyAuctionGroupStatePayload),
        auctionGroupId: incomingId || raw.auctionGroupId,
        auction_group_id: incomingId || raw.auction_group_id,
        paused: true,
        pauseReason: reason,
        status: "paused",
        state: "paused",
      });
    };

    const handleAuctionResumed = (
      payload: YearlyAuctionGroupResumedSocketPayload | YearlyAuctionGroupResumedSocketPayload[],
    ) => {
      const raw = Array.isArray(payload) ? payload[0] : payload;
      const incomingId = extractAuctionGroupId(raw);
      if (
        currentAuctionGroupIdRef.current &&
        incomingId &&
        incomingId !== currentAuctionGroupIdRef.current
      ) {
        return;
      }
      const nextStatus = raw.status ?? "active";
      const nextState = raw.state ?? raw.status ?? "active";
      onStateRef.current?.({
        ...(raw as YearlyAuctionGroupStatePayload),
        auctionGroupId: incomingId || raw.auctionGroupId,
        auction_group_id: incomingId || raw.auction_group_id,
        paused: false,
        pauseReason: null,
        status: nextStatus,
        state: nextState,
      });
    };

    const handleError = (payload: YearlySocketErrorPayload) => {
      console.warn("[CLOSE_AS_SOLD_DEBUG] listener: socket error event", {
        code: payload?.code,
        message: payload?.message,
        fullPayload: payload,
      });
      console.error("[Yearly Socket] Error received:", payload);
      onErrorRef.current?.(payload);

      // If error is related to not being in a room, try rejoining
      if (
        payload?.message?.includes("not in room") ||
        payload?.message?.includes("not found")
      ) {
        console.log(
          "[Yearly Socket] Attempting to rejoin rooms after error...",
        );
        setTimeout(() => {
          if (socket.connected) {
            joinGroupAuctionIfNeeded(groupAuctionId);
            if (currentAuctionGroupIdRef.current) {
              joinAuctionGroupIfNeeded(currentAuctionGroupIdRef.current);
            }
          }
        }, 1000);
      }
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    (
      socket.io as unknown as {
        on: (event: string, handler: () => void) => void;
      }
    )?.on?.("reconnect", handleReconnect);

    const handleAnnouncement: YearlyServerToClientEvents["group_auction:announcement"] =
      (payload) => {
        onAnnouncementRef.current?.(payload);
      };

    if (DEBUG_SOCKET) {
      console.log("[Yearly Socket DEBUG] Registering socket listeners for groupAuctionId:", groupAuctionId);
    }
    socket.on("auction_group:started", handleGroupStarted);
    socket.on("auction_group:state", handleState);
    socket.on("bid:created", handleBidCreated);
    socket.on("bid:rejected", handleBidRejected);
    socket.on("auction_group:reserveTriggered", handleReserveTriggered);
    socket.on("auction_group:closed", handleClosed);
    socket.on("auction_group:paused", handleAuctionPaused);
    socket.on("auction_group:resumed", handleAuctionResumed);
    const handleRebidRequested = (payload: {
      auctionGroupId?: string;
      auction_group_id?: string;
      success?: boolean;
      message?: string;
    }) => {
      const id = payload.auctionGroupId || payload.auction_group_id;
      onRebidRequestedRef.current?.({
        auctionGroupId: id,
        success: payload.success,
        message: payload.message,
      });
    };
    socket.on("auction_group:rebid_requested", handleRebidRequested);
    socket.on("group_auction:announcement", handleAnnouncement);
    socket.on("error", handleError);

    // Debug logger + stale-recovery activity tracker.
    // Any auction-relevant event resets the watchdog and recovery failure count.
    const handleAnyEvent = (eventName: string, ...args: unknown[]) => {
      const isLiveEvent =
        eventName.startsWith("auction_group:") ||
        eventName.startsWith("bid:") ||
        eventName.startsWith("group_auction:") ||
        eventName === "auction_group:state" ||
        eventName === "auction_group:started" ||
        eventName === "auction_group:closed" ||
        eventName === "auction_group:reserveTriggered" ||
        eventName === "auction_group:paused" ||
        eventName === "auction_group:resumed";
      if (isLiveEvent) {
        markEventReceived();
      }
      if (
        eventName.includes("auction_group") ||
        eventName.includes("state") ||
        eventName.includes("started") ||
        eventName.includes("bid") ||
        eventName.includes("announcement") ||
        eventName.includes("paused") ||
        eventName.includes("resumed")
      ) {
        console.log("[Yearly Socket] Received event:", eventName, args);
      }
    };
    socket.onAny(handleAnyEvent);

    // ------------------------------------------------------------------
    // Stale-connection recovery: visibility/focus/online listeners + watchdog
    // ------------------------------------------------------------------
    const handleVisibilityChange = () => {
      if (typeof document === "undefined") return;
      if (document.visibilityState === "visible") {
        forceResync("visibility");
      }
    };
    const handleWindowFocus = () => forceResync("focus");
    const handleOnline = () => forceResync("online");
    const handleOffline = () => {
      console.warn("[Yearly Socket Recovery] Browser reports offline");
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }
    if (typeof window !== "undefined") {
      window.addEventListener("focus", handleWindowFocus);
      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);
    }

    const watchdogTimer = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      if (!currentGroupAuctionIdRef.current) return;
      const now = Date.now();
      if (now - lastEventAtRef.current < STALE_THRESHOLD_MS) return;
      console.warn(
        "[Yearly Socket Recovery] Stale watchdog: no event for",
        now - lastEventAtRef.current,
        "ms — forcing resync",
      );
      forceResync("watchdog");
    }, STALE_CHECK_INTERVAL_MS);

    // Rely on socket events only - no REST API polling
    // The socket will send auction_group:started or auction_group:state events
    // which will automatically update the active auction group

    // Ensure we're connected and joined
    let joinTimer: ReturnType<typeof setTimeout> | null = null;
    if (!socket.connected) {
      console.log(
        "[Yearly Socket] Socket not connected, connecting to NestJS...",
      );
      socket.connect();
    } else {
      console.log(
        "[Yearly Socket] Socket already connected, joining group_auction room",
      );
      joinTimer = setTimeout(() => {
        joinGroupAuctionIfNeeded(groupAuctionId);
        console.log(
          "[Yearly Socket] Joined group_auction room, NestJS will send events",
        );
        // After joining group_auction room, NestJS will automatically send:
        // - auction_group:started (with snapshot) if there's an active auction
        // - OR auction_group:state when an auction becomes active
        // We don't need REST fallback - we rely entirely on NestJS real-time events
      }, 0);
    }

    return () => {
      if (DEBUG_SOCKET) {
        console.log("[Yearly Socket DEBUG] Cleanup: removing listeners for groupAuctionId:", groupAuctionId);
      }
      if (joinTimer) clearTimeout(joinTimer);
      if (stateRequestTimerRef.current) {
        clearTimeout(stateRequestTimerRef.current);
        stateRequestTimerRef.current = null;
      }
      clearInterval(watchdogTimer);
      if (recoveryFailureTimerRef.current) {
        clearTimeout(recoveryFailureTimerRef.current);
        recoveryFailureTimerRef.current = null;
      }
      socket.offAny(handleAnyEvent);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("focus", handleWindowFocus);
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      }
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      (
        socket.io as unknown as {
          off: (event: string, handler: () => void) => void;
        }
      )?.off?.("reconnect", handleReconnect);

      socket.off("auction_group:started", handleGroupStarted);
      socket.off("auction_group:state", handleState);
      socket.off("bid:created", handleBidCreated);
      socket.off("bid:rejected", handleBidRejected);
      socket.off("auction_group:reserveTriggered", handleReserveTriggered);
      socket.off("auction_group:closed", handleClosed);
      socket.off("auction_group:paused", handleAuctionPaused);
      socket.off("auction_group:resumed", handleAuctionResumed);
      socket.off("auction_group:rebid_requested", handleRebidRequested);
      socket.off("group_auction:announcement", handleAnnouncement);
      socket.off("error", handleError);

      // Leave rooms but DON'T disconnect the socket
      // The socket is a singleton and should stay connected across component remounts
      // Only disconnect when user logs out or app closes (handled elsewhere)
      if (currentAuctionGroupIdRef.current && socket.connected) {
        socket.emit("auction_group:leave", {
          auctionGroupId: currentAuctionGroupIdRef.current,
        });
      }
      if (currentGroupAuctionIdRef.current && socket.connected) {
        socket.emit("group_auction:leave", {
          groupAuctionId: currentGroupAuctionIdRef.current,
        });
      }

      // Don't disconnect - let the socket persist across component remounts
      // socket.disconnect();
    };
     
  }, [groupAuctionId, token]);

  const placeBidAsUser = ({
    auctionGroupId: targetAuctionGroupId,
    amount,
    onBehalfOfUserId,
  }: {
    auctionGroupId: string;
    amount: number;
    onBehalfOfUserId?: string;
  }) => {
    const parsedAmount = parseMoneyValue(amount);
    if (
      !socketRef.current ||
      !targetAuctionGroupId ||
      parsedAmount === undefined ||
      parsedAmount <= 0
    ) {
      console.error(
        "[Yearly Socket] Cannot place bid: missing required fields or invalid amount",
        {
          hasSocket: !!socketRef.current,
          auctionGroupId: targetAuctionGroupId,
          amount,
          parsedAmount,
          onBehalfOfUserId,
        },
      );
      return;
    }

    // Validate that onBehalfOfUserId is provided for admin bidding
    if (!onBehalfOfUserId) {
      console.warn(
        "[Yearly Socket] Warning: onBehalfOfUserId is missing. This may cause backend errors.",
      );
      return;
    }

    // Clean and validate onBehalfOfUserId - ensure it's a single UUID, not concatenated
    const cleanUserId = String(onBehalfOfUserId).split(/[,|&]/)[0].trim();
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(cleanUserId)) {
      console.error(
        "[Yearly Socket] Invalid onBehalfOfUserId format (possibly concatenated paddle numbers):",
        {
          original: onBehalfOfUserId,
          cleaned: cleanUserId,
        },
      );
      return;
    }

    const bidPayload = {
      auctionGroupId: targetAuctionGroupId,
      amount: parsedAmount,
      onBehalfOfUserId: cleanUserId, // Use cleaned, validated user ID
    };

    console.log("[Yearly Socket] Emitting bid:place with payload:", {
      ...bidPayload,
      originalOnBehalfOfUserId: onBehalfOfUserId, // Log original for debugging
    });

    socketRef.current.emit("bid:place", bidPayload);
  };

  const connect = () => {
    if (socketRef.current && !socketRef.current.connected) {
      socketRef.current.connect();
    }
  };

  const disconnect = () => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.disconnect();
    }
  };

  const joinGroupAuction = (id: string) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit("group_auction:join", { groupAuctionId: id });
    }
  };

  const joinAuctionGroup = (id: string) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit("auction_group:join", { auctionGroupId: id });
      currentAuctionGroupIdRef.current = id;
      setAuctionGroupId(id);
    }
  };

  const leaveAuctionGroup = (id: string) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit("auction_group:leave", { auctionGroupId: id });
      if (currentAuctionGroupIdRef.current === id) {
        currentAuctionGroupIdRef.current = "";
        setAuctionGroupId("");
      }
    }
  };

  const enterMarket = (auctionGroupId: string) => {
    if (socketRef.current && socketRef.current.connected) {
      console.log(
        "[Yearly Socket] Emitting auction_group:enterMarket (NO BID PLACED):",
        { auctionGroupId },
      );
      // IMPORTANT: This ONLY emits the enterMarket event - it does NOT place a bid
      // The backend (NestJS) should handle entering market without creating a bid record
      socketRef.current.emit("auction_group:enterMarket", {
        auctionGroupId,
        // Note: userRole is handled by socket auth token, not in payload
      });
      // No bid placement logic here - just the event emission
    } else {
      console.warn("[Yearly Socket] Cannot enter market: socket not connected");
    }
  };

  const withdraw = (auctionGroupId: string) => {
    if (socketRef.current && socketRef.current.connected) {
      closingAuctionGroupIdRef.current = auctionGroupId;
      onWithdrawOrCloseRef.current?.(auctionGroupId);
      socketRef.current.emit("auction_group:withdraw", {
        auctionGroupId,
        userRole: userRole || "admin", // Include user role
      });
    }
  };

  const closeAsUnsold = (auctionGroupId: string) => {
    if (socketRef.current && socketRef.current.connected) {
      closingAuctionGroupIdRef.current = auctionGroupId;
      onWithdrawOrCloseRef.current?.(auctionGroupId);
      socketRef.current.emit("auction_group:closeAsUnsold", {
        auctionGroupId,
        userRole: userRole || "admin", // Include user role
      });
    }
  };

  const skipGroup = (auctionGroupId: string) => {
    if (socketRef.current && socketRef.current.connected) {
      closingAuctionGroupIdRef.current = auctionGroupId;
      onWithdrawOrCloseRef.current?.(auctionGroupId);
      socketRef.current.emit("auction_group:closeAsSkipped", {
        auctionGroupId,
        userRole: userRole || "admin",
      });

      // Defensive recovery: skipped rooms can transition without a normal
      // `auction_group:closed` event. Ask the existing recovery layer to
      // re-emit room joins and refetch REST snapshots; throttling inside
      // forceResync prevents this from spamming when a real close event
      // arrives in time.
      setTimeout(() => {
        forceResyncRef.current?.("manual");
      }, 800);

      // Hard safety net: if no close-style event arrived after several
      // seconds, drop the closing flag so it can never permanently suppress
      // future `auction_group:state` events for the (possibly reopened) room.
      setTimeout(() => {
        if (closingAuctionGroupIdRef.current === auctionGroupId) {
          console.warn(
            "[Yearly Socket] Skip safety: clearing stale closingAuctionGroupIdRef",
            auctionGroupId,
          );
          closingAuctionGroupIdRef.current = null;
          forceResyncRef.current?.("manual");
        }
      }, 8000);
    }
  };

  /** @returns true if the emit was sent; false if socket missing or disconnected */
  const closeAsSold = (auctionGroupId: string): boolean => {
    const sock = socketRef.current;
    console.log("[CLOSE_AS_SOLD_DEBUG] closeAsSold: entered", {
      auctionGroupIdReceived: auctionGroupId,
    });

    if (!auctionGroupId) {
      console.warn(
        "[CLOSE_AS_SOLD_DEBUG] closeAsSold: early-return missing auctionGroupId",
      );
      console.warn("[Yearly Socket] Cannot close as sold: missing auctionGroupId");
      return false;
    }

    const hasSocket = !!sock;
    const connected = !!sock?.connected;
    console.log("[CLOSE_AS_SOLD_DEBUG] closeAsSold: socket state", {
      socketRefExists: hasSocket,
      connected,
      socketId: sock?.id ?? null,
      nsp:
        (sock as unknown as { nsp?: { name?: string } })?.nsp?.name ?? null,
      transport: sock?.io?.engine?.transport?.name ?? null,
    });

    if (!sock || !connected) {
      console.warn(
        "[CLOSE_AS_SOLD_DEBUG] closeAsSold: early-return disconnect or no socket",
        { socketRefExists: hasSocket, connected },
      );
      console.warn(
        "[Yearly Socket] Cannot close as sold: socket not connected",
      );
      return false;
    }

    const emitPayload = {
      auctionGroupId,
      userRole: userRole || "admin",
    };
    const eventName = "auction_group:closeAsSold";
    console.log("[CLOSE_AS_SOLD_DEBUG] closeAsSold: emitting", {
      eventName,
      payload: emitPayload,
    });

    closingAuctionGroupIdRef.current = auctionGroupId;
    onWithdrawOrCloseRef.current?.(auctionGroupId);
    sock.emit(eventName, emitPayload);

    console.log("[CLOSE_AS_SOLD_DEBUG] closeAsSold: emit returned (packet queued)", {
      eventName,
      payload: emitPayload,
    });
    return true;
  };

  const cancelLastBid = (auctionGroupId: string) => {
    if (socketRef.current && socketRef.current.connected) {
      console.log("[Yearly Socket] Canceling last bid:", { auctionGroupId });
      socketRef.current.emit("auction_group:cancelLastBid", {
        auctionGroupId,
      });
    } else {
      console.warn(
        "[Yearly Socket] Cannot cancel last bid: socket not connected",
      );
    }
  };

  /** @returns true if the emit was sent; false if socket missing or disconnected */
  const editFirstBid = (
    auctionGroupId: string,
    amount: number,
  ): boolean => {
    const sock = socketRef.current;
    if (!auctionGroupId) {
      console.warn(
        "[Yearly Socket] Cannot edit first bid: missing auctionGroupId",
      );
      return false;
    }
    if (!sock?.connected) {
      console.warn(
        "[Yearly Socket] Cannot edit first bid: socket not connected",
      );
      onErrorRef.current?.({
        message:
          "Socket not connected. Please wait for connection or refresh the page.",
      });
      return false;
    }
    sock.emit("auction_group:editFirstBid", { auctionGroupId, amount });
    return true;
  };

  const requestRebid = (auctionGroupId: string) => {
    if (socketRef.current && socketRef.current.connected) {
      console.log("[Yearly Socket] Emitting auction_group:request_rebid:", {
        auctionGroupId,
      });
      socketRef.current.emit("auction_group:request_rebid", {
        auctionGroupId,
      });
    } else {
      console.warn(
        "[Yearly Socket] Cannot request rebid: socket not connected",
      );
    }
  };

  const restartHaraj3 = (auctionGroupId: string) => {
    if (socketRef.current && socketRef.current.connected) {
      console.log("[Yearly Socket] Restarting Haraj3:", { auctionGroupId });
      socketRef.current.emit("auction_group:restartHaraj3", {
        auctionGroupId,
      });
    } else {
      console.warn(
        "[Yearly Socket] Cannot restart Haraj3: socket not connected",
      );
    }
  };

  /** @returns true if pause was emitted (connected); UI should wait for server state */
  const pauseAuction = (auctionGroupId: string, reason: string): boolean => {
    const sock = socketRef.current;
    const trimmed = String(reason ?? "").trim();
    if (!auctionGroupId || !trimmed) {
      console.warn("[Yearly Socket] Cannot pause: missing auctionGroupId or reason");
      return false;
    }
    if (!sock?.connected) {
      console.warn("[Yearly Socket] Cannot pause: socket not connected");
      return false;
    }
    sock.emit("auction_group:pause", {
      auctionGroupId,
      reason: trimmed,
      userRole: userRole || "admin",
    });
    return true;
  };

  /** @returns true if resume was emitted (connected) */
  const resumeAuction = (auctionGroupId: string): boolean => {
    const sock = socketRef.current;
    if (!auctionGroupId) {
      console.warn("[Yearly Socket] Cannot resume: missing auctionGroupId");
      return false;
    }
    if (!sock?.connected) {
      console.warn("[Yearly Socket] Cannot resume: socket not connected");
      return false;
    }
    sock.emit("auction_group:resume", {
      auctionGroupId,
      userRole: userRole || "admin",
    });
    return true;
  };

  const sendAnnouncement = (payload: {
    groupAuctionId: string;
    message: string;
    level?: string;
    title?: string;
  }): boolean => {
    if (!socketRef.current) {
      console.error(
        "[Yearly Socket] Cannot send announcement: socket not initialized",
      );
      onErrorRef.current?.({
        message: "Socket not initialized. Please refresh the page.",
      });
      return false;
    }

    if (!socketRef.current.connected) {
      console.error(
        "[Yearly Socket] Cannot send announcement: socket not connected",
        {
          connected: socketRef.current.connected,
          socketId: socketRef.current.id,
          transport: socketRef.current.io?.engine?.transport?.name || "unknown",
        },
      );
      onErrorRef.current?.({
        message:
          "Socket not connected. Please wait for connection or refresh the page.",
      });
      return false;
    }

    console.log("[Yearly Socket] Sending announcement:", {
      groupAuctionId: payload.groupAuctionId,
      message: payload.message,
      level: payload.level,
      title: payload.title,
      userRole: userRole || "admin",
      socketId: socketRef.current.id,
      transport: socketRef.current.io?.engine?.transport?.name || "unknown",
    });

    try {
      socketRef.current.emit("group_auction:admin_announcement", {
        ...payload,
        userRole: userRole || "admin", // Include user role
      });
      console.log("[Yearly Socket] Announcement sent successfully");
      return true;
    } catch (error) {
      console.error("[Yearly Socket] Error sending announcement:", error);
      onErrorRef.current?.({
        message: `Failed to send announcement: ${error instanceof Error ? error.message : "Unknown error"}`,
      });
      return false;
    }
  };

  /** Imperatively trigger stale-recovery (reconnect + rejoin + resync). */
  const forceResync = (reason: ResyncReason = "manual") => {
    forceResyncRef.current?.(reason);
  };

  return {
    socket: socketRef.current,
    placeBidAsUser,
    auctionGroupId,
    connect,
    disconnect,
    joinGroupAuction,
    joinAuctionGroup,
    leaveAuctionGroup,
    enterMarket,
    withdraw,
    closeAsUnsold,
    skipGroup,
    closeAsSold,
    pauseAuction,
    resumeAuction,
    sendAnnouncement,
    cancelLastBid,
    editFirstBid,
    restartHaraj3,
    requestRebid,
    forceResync,
  };
};
