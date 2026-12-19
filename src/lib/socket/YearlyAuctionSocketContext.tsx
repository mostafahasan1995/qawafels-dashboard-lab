import {
  createContext,
  useCallback,
  useContext,
  useRef,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import {
  useYearlyAuctionSocket,
  type ResyncReason,
} from "./useYearlyAuctionSocket";
import type {
  YearlyAuctionGroupClosedPayload,
  YearlyAuctionGroupReserveTriggeredPayload,
  YearlyAuctionGroupStartedPayload,
  YearlyAuctionGroupStatePayload,
  YearlyBidCreatedPayload,
  YearlyBidRejectedPayload,
  YearlySocketErrorPayload,
} from "./yearlyTypes";
import type { YearlyBidder } from "./yearlyTypes";

/** Derive groups-table status from auction_group:closed payload (keeps skipped distinct from unsold). */
export function resolveClosedAuctionGroupStatus(
  payload: YearlyAuctionGroupClosedPayload,
  finalPrice: number,
): "sold" | "withdrawn" | "unsold" | "skipped" {
  const serverStatus = String(
    payload.status ?? payload.auction_group_status ?? "",
  ).toLowerCase();
  if (serverStatus === "skipped") return "skipped";

  const reason = (payload.reason ?? "").toLowerCase();
  const adminSoldImmediate =
    reason === "admin_sold_immediate" ||
    reason.includes("admin_sold_immediate");
  if (
    (payload.winnerId && finalPrice > 0) ||
    (adminSoldImmediate && finalPrice > 0)
  ) {
    return "sold";
  }
  if (reason.includes("withdraw")) return "withdrawn";
  if (
    reason.includes("skip") ||
    reason.includes("skipped") ||
    reason === "admin_skip"
  ) {
    return "skipped";
  }
  return "unsold";
}

type OnState = (payload: YearlyAuctionGroupStatePayload) => void;
type OnGroupStarted = (payload: YearlyAuctionGroupStartedPayload) => void;
type OnClosed = (payload: YearlyAuctionGroupClosedPayload) => void;
type OnBidCreated = (payload: YearlyBidCreatedPayload) => void;
type OnBidRejected = (payload: YearlyBidRejectedPayload) => void;
type OnReserveTriggered = (
  payload: YearlyAuctionGroupReserveTriggeredPayload,
) => void;
type OnWithdrawOrClose = (auctionGroupId: string) => void;
type OnAnnouncement = (payload: {
  groupAuctionId?: string;
  message: string | null;
  title?: string | null;
  level?: "info" | "warning" | "danger" | "error" | "success";
  timestamp?: string;
  fromAdminId?: string | null;
  clear?: boolean;
}) => void;
type OnError = (payload: YearlySocketErrorPayload) => void;
type OnRebidRequested = (payload: {
  auctionGroupId?: string;
  success?: boolean;
  message?: string;
}) => void;

interface YearlyAuctionSocketContextValue {
  auctionGroupId: string;
  placeBidAsUser: (params: {
    auctionGroupId: string;
    amount: number;
    onBehalfOfUserId?: string;
  }) => void;
  enterMarket: (auctionGroupId: string) => void;
  withdraw: (auctionGroupId: string) => void;
  closeAsUnsold: (auctionGroupId: string) => void;
  skipGroup: (auctionGroupId: string) => void;
  closeAsSold: (auctionGroupId: string) => boolean;
  pauseAuction: (auctionGroupId: string, reason: string) => boolean;
  resumeAuction: (auctionGroupId: string) => boolean;
  sendAnnouncement: (payload: {
    groupAuctionId: string;
    message: string;
    level?: string;
    title?: string;
  }) => boolean;
  cancelLastBid: (auctionGroupId: string) => void;
  /** @returns true if emit was sent (connected); false triggers onError path when disconnected */
  editFirstBid: (auctionGroupId: string, amount: number) => boolean;
  restartHaraj3: (auctionGroupId: string) => void;
  requestRebid: (auctionGroupId: string) => void;
  /** Imperatively trigger a stale-recovery resync (reconnect + rejoin + REST refetch). */
  forceResync: (reason?: ResyncReason) => void;
  registerOnRebidRequested: (handler: OnRebidRequested) => () => void;
  registerOnState: (handler: OnState) => () => void;
  registerOnGroupStarted: (handler: OnGroupStarted) => () => void;
  registerOnClosed: (handler: OnClosed) => () => void;
  registerOnBidCreated: (handler: OnBidCreated) => () => void;
  registerOnBidRejected: (handler: OnBidRejected) => () => void;
  registerOnReserveTriggered: (handler: OnReserveTriggered) => () => void;
  registerOnWithdrawOrClose: (handler: OnWithdrawOrClose) => () => void;
  registerOnAnnouncement: (handler: OnAnnouncement) => () => void;
  registerOnError: (handler: OnError) => () => void;
}

const YearlyAuctionSocketContext =
  createContext<YearlyAuctionSocketContextValue | null>(null);

export function useYearlyAuctionSocketContext() {
  const ctx = useContext(YearlyAuctionSocketContext);
  if (!ctx) {
    throw new Error(
      "useYearlyAuctionSocketContext must be used within YearlyAuctionSocketProvider",
    );
  }
  return ctx;
}

export function useYearlyAuctionSocketContextOptional() {
  return useContext(YearlyAuctionSocketContext);
}

interface YearlyAuctionSocketProviderProps {
  groupAuctionId: string;
  token?: string;
  userRole?: string;
  children: ReactNode;
  onConnect?: () => void;
  onConnectError?: (error: Error) => void;
}

export function YearlyAuctionSocketProvider({
  groupAuctionId,
  token,
  userRole,
  children,
  onConnect,
  onConnectError,
}: YearlyAuctionSocketProviderProps) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  /** Throttle the recovery toast so a long-stale tab doesn't spam the user. */
  const lastFailureToastAtRef = useRef<number>(0);

  const handleResync = useCallback(
    (reason: ResyncReason) => {
      // Refresh REST snapshot for the current group auction so the table /
      // sidebars catch up to whatever happened while the tab was idle.
      // Socket rejoin will independently push auction_group:state.
      if (!groupAuctionId) return;
      queryClient.invalidateQueries({
        queryKey: ["groups", groupAuctionId],
      });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["auctions", groupAuctionId] });
      console.log(
        "[YearlyAuctionSocketProvider] Stale recovery resync invalidated REST queries:",
        { reason, groupAuctionId },
      );
    },
    [queryClient, groupAuctionId],
  );

  const handleStaleRecoveryFailure = useCallback(
    (count: number) => {
      // Only warn the user occasionally to avoid toast spam during long outages.
      const now = Date.now();
      if (now - lastFailureToastAtRef.current < 30_000) return;
      lastFailureToastAtRef.current = now;
      const message =
        t("YEARLY_AUCTION_LIVE.live_resync_warning") ||
        "Live connection looks stale, trying to reconnect...";
      toast.warn(message, {
        toastId: "yearly-stale-recovery",
        autoClose: 4000,
      });
      console.warn(
        "[YearlyAuctionSocketProvider] Stale recovery failed repeatedly:",
        count,
      );
    },
    [t],
  );
  const onStateRef = useRef<OnState | null>(null);
  const onGroupStartedRef = useRef<OnGroupStarted | null>(null);
  const onClosedRef = useRef<OnClosed | null>(null);
  const onBidCreatedRef = useRef<OnBidCreated | null>(null);
  const onBidRejectedRef = useRef<OnBidRejected | null>(null);
  const onReserveTriggeredRef = useRef<OnReserveTriggered | null>(null);
  const onWithdrawOrCloseRef = useRef<OnWithdrawOrClose | null>(null);
  const onAnnouncementRef = useRef<OnAnnouncement | null>(null);
  const onErrorRef = useRef<OnError | null>(null);
  const onRebidRequestedHandlers = useRef<Set<OnRebidRequested>>(new Set());

  const registerOnRebidRequested = useCallback((handler: OnRebidRequested) => {
    onRebidRequestedHandlers.current.add(handler);
    return () => {
      onRebidRequestedHandlers.current.delete(handler);
    };
  }, []);

  const registerOnState = useCallback((handler: OnState) => {
    onStateRef.current = handler;
    return () => {
      onStateRef.current = null;
    };
  }, []);

  const registerOnGroupStarted = useCallback((handler: OnGroupStarted) => {
    onGroupStartedRef.current = handler;
    return () => {
      onGroupStartedRef.current = null;
    };
  }, []);

  const registerOnClosed = useCallback((handler: OnClosed) => {
    onClosedRef.current = handler;
    return () => {
      onClosedRef.current = null;
    };
  }, []);

  const registerOnBidCreated = useCallback((handler: OnBidCreated) => {
    onBidCreatedRef.current = handler;
    return () => {
      onBidCreatedRef.current = null;
    };
  }, []);

  const registerOnBidRejected = useCallback((handler: OnBidRejected) => {
    onBidRejectedRef.current = handler;
    return () => {
      onBidRejectedRef.current = null;
    };
  }, []);

  const registerOnReserveTriggered = useCallback((handler: OnReserveTriggered) => {
    onReserveTriggeredRef.current = handler;
    return () => {
      onReserveTriggeredRef.current = null;
    };
  }, []);

  const registerOnWithdrawOrClose = useCallback((handler: OnWithdrawOrClose) => {
    onWithdrawOrCloseRef.current = handler;
    return () => {
      onWithdrawOrCloseRef.current = null;
    };
  }, []);

  const registerOnAnnouncement = useCallback((handler: OnAnnouncement) => {
    onAnnouncementRef.current = handler;
    return () => {
      onAnnouncementRef.current = null;
    };
  }, []);

  const registerOnError = useCallback((handler: OnError) => {
    onErrorRef.current = handler;
    return () => {
      onErrorRef.current = null;
    };
  }, []);

  const {
    auctionGroupId,
    placeBidAsUser,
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
  } = useYearlyAuctionSocket({
    groupAuctionId,
    token,
    userRole,
    onGroupStarted: (payload) => {
      // Optimistically update new group's last_price/highestBidder so it shows immediately
      const newGroupId =
        payload.auctionGroupId ||
        payload.auction_group_id ||
        payload.auctionGroup?.id;
      if (newGroupId && groupAuctionId && payload.snapshot) {
        const snap = payload.snapshot;
        const price =
          snap.currentPrice ??
          snap.current_price ??
          snap.lastPrice ??
          snap.last_price ??
          0;
        queryClient.setQueriesData(
          {
            queryKey: ["groups", groupAuctionId],
            predicate: () => true,
          },
          (old: unknown) => {
            if (!old || typeof old !== "object") return old;
            const o = old as { data?: { data?: unknown[]; meta?: unknown } };
            const arr = o?.data?.data as Array<Record<string, unknown>> | undefined;
            if (!Array.isArray(arr)) return old;
            const updated = arr.map((item) =>
              item?.id === newGroupId
                ? { ...item, last_price: String(price) }
                : item
            );
            return { ...o, data: { ...o.data, data: updated } };
          }
        );
      }
      onGroupStartedRef.current?.(payload);
    },
    onState: (payload) => {
      // Update live group's last_price in table when bids change
      const stateGroupId =
        payload.auctionGroupId ?? payload.auction_group_id ?? auctionGroupId;
      const price =
        payload.currentPrice ??
        payload.current_price ??
        payload.lastPrice ??
        payload.last_price;
      if (
        stateGroupId &&
        groupAuctionId &&
        price !== undefined &&
        price !== null
      ) {
        queryClient.setQueriesData(
          {
            queryKey: ["groups", groupAuctionId],
            predicate: () => true,
          },
          (old: unknown) => {
            if (!old || typeof old !== "object") return old;
            const o = old as { data?: { data?: unknown[]; meta?: unknown } };
            const arr = o?.data?.data as Array<Record<string, unknown>> | undefined;
            if (!Array.isArray(arr)) return old;
            const updated = arr.map((item) =>
              item?.id === stateGroupId
                ? { ...item, last_price: String(price) }
                : item
            );
            return { ...o, data: { ...o.data, data: updated } };
          }
        );
      }
      onStateRef.current?.(payload);
    },
    onBidCreated: (payload) => onBidCreatedRef.current?.(payload),
    onBidRejected: (payload) => onBidRejectedRef.current?.(payload),
    onReserveTriggered: (payload) => onReserveTriggeredRef.current?.(payload),
    onClosed: (payload) => {
      // Optimistically update groups cache so last bidder/bid show immediately
      const closedId =
        payload.closedAuctionGroupId ||
        payload.auction_group_id ||
        payload.auctionGroupId;
      if (closedId && groupAuctionId) {
        queryClient.setQueriesData(
          {
            queryKey: ["groups", groupAuctionId],
            predicate: () => true,
          },
          (old: unknown) => {
            if (!old || typeof old !== "object") return old;
            const o = old as { data?: { data?: unknown[]; meta?: unknown } };
            const arr = o?.data?.data as Array<Record<string, unknown>> | undefined;
            if (!Array.isArray(arr)) return old;
            const finalPrice = payload.finalPrice ?? 0;
            const winner =
              payload.winner_user ??
              payload.winnerUser ??
              payload.highestBidder ??
              payload.highest_bidder;
            const winnerName =
              (winner as { name?: string })?.name ??
              (payload.winner as { name?: string })?.name;
            const paddleNumber =
              (winner as { paddle_number?: string })?.paddle_number ??
              (winner as YearlyBidder)?.paddleNumber ??
              (winner as YearlyBidder)?.paddle ??
              payload.winner_paddle_number;
            const status = resolveClosedAuctionGroupStatus(
              payload,
              finalPrice,
            );
            const isSkipped = status === "skipped";
            const updated = arr.map((item) =>
              item?.id === closedId
                ? {
                    ...item,
                    last_price: String(finalPrice),
                    status,
                    winner_user: isSkipped
                      ? null
                      : winnerName
                        ? {
                            id: (winner as { id?: string })?.id,
                            name: winnerName,
                            phone: (winner as { phone?: string })?.phone,
                            paddle_number: paddleNumber,
                          }
                        : null,
                    highest_bidder_paddle_number: isSkipped
                      ? null
                      : (paddleNumber ?? null),
                    winning_bid:
                      finalPrice > 0 && !isSkipped
                        ? {
                            id: "",
                            amount: String(finalPrice),
                            status: "accepted",
                            source: "",
                          }
                        : item.winning_bid,
                  }
                : item
            );
            return { ...o, data: { ...o.data, data: updated } };
          }
        );
      }
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      onClosedRef.current?.(payload);
    },
    onWithdrawOrClose: (id) => onWithdrawOrCloseRef.current?.(id),
    onAnnouncement: (payload) => onAnnouncementRef.current?.(payload),
    onError: (payload) => onErrorRef.current?.(payload),
    onRebidRequested: (payload) => onRebidRequestedHandlers.current.forEach((h) => h(payload)),
    onResync: handleResync,
    onStaleRecoveryFailure: handleStaleRecoveryFailure,
    onConnect,
    onConnectError,
  });

  const value: YearlyAuctionSocketContextValue = {
    auctionGroupId,
    placeBidAsUser,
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
    registerOnRebidRequested,
    registerOnState,
    registerOnGroupStarted,
    registerOnClosed,
    registerOnBidCreated,
    registerOnBidRejected,
    registerOnReserveTriggered,
    registerOnWithdrawOrClose,
    registerOnAnnouncement,
    registerOnError,
  };

  return (
    <YearlyAuctionSocketContext.Provider value={value}>
      {children}
    </YearlyAuctionSocketContext.Provider>
  );
}
