import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { request } from "@/CubeFetcher";
import { toast } from "react-toastify";
import {
  useYearlyAuctionSocketContext,
  YearlyAuctionGroupStateBid,
  YearlyAuctionGroupClosedPayload,
  YearlyBidder,
} from "@/lib/socket";
import { ParticipatingUser } from "../ParticipatingUsers/types";
import { GroupAuctionDetails } from "../../types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import SelectWithSearch from "@/components/common/SelectWithSearch";
import NotificationsCard from "../notifications/notificationsCard";
import DataTable from "@/modules/dataTable";
import WinnerOverlay from "./WinnerOverlay";
import {
  getMinIncrement,
  validateBidDelta,
  getQuickDeltas,
} from "@/lib/auction/biddingRules";
import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";
import { BuyPaddle } from "../ParticipatingUsers/BuyPaddle";
import { Clock, AlertCircle, PauseCircle, PlayCircle } from "lucide-react";
import { useSelectedUserHasActivePaddle } from "@/hooks/groupAuctions/useGroupAuctionPaddleStatus";
import { useTranslation } from "react-i18next";
import TimerCounter from "./TimerCounter";
import {
  getPaddleLabel,
  getUserDisplayName,
} from "../ParticipatingUsers/paddleUtils";
import { SaudiRiyalIcon } from "@/components/icons/SaudiRiyalIcon";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { parseMoneyValue } from "@/utils/money";

export type LiveBidder = {
  name: string;
  paddle: string;
  amount: number;
};

type LiveState = {
  status?: string;
  state?: string;
  currentPrice?: number;
  marketEntryPrice?: number | null;
  highestBidder?: {
    name?: string;
    paddleNumber?: number | string;
    paddle?: number | string;
    paddle_unique_id?: string;
  } | null;
  closeAtMs?: number | null;
  endTimeMs?: number | null;
  timerEndMs?: number | null;
  timerRemaining?: string | null;
  reserveTriggered?: boolean | null;
  bids?: YearlyAuctionGroupStateBid[];
  paused?: boolean;
  pauseReason?: string | null;
};

/** Enable debug logs for auction switching. Set in console: localStorage.setItem("DEBUG_SOCKET","1") */
const DEBUG_SOCKET =
  typeof window !== "undefined" && localStorage.getItem("DEBUG_SOCKET") === "1";

/** Resolve winner display fields from `auction_group:closed` (all common payload shapes). */
function extractWinnerFromClosedPayload(
  payload: YearlyAuctionGroupClosedPayload,
): { winnerName: string | null; winnerPaddle: string | number | null } {
  const fromBidderLike = (
    x: YearlyBidder | null | undefined,
  ): { name: string | null; paddle: string | number | null } => {
    if (!x) return { name: null, paddle: null };
    const nameRaw = x.name;
    const name =
      nameRaw != null && String(nameRaw).trim() !== ""
        ? String(nameRaw).trim()
        : null;
    const paddle =
      x.paddleNumber ??
      x.paddle ??
      (x as { paddle_number?: string | number }).paddle_number ??
      null;
    return { name, paddle };
  };

  const fromUserLike = (
    x:
      | YearlyAuctionGroupClosedPayload["winnerUser"]
      | YearlyAuctionGroupClosedPayload["winner_user"]
      | YearlyAuctionGroupClosedPayload["winner"]
      | null
      | undefined,
  ): { name: string | null; paddle: string | number | null } => {
    if (!x) return { name: null, paddle: null };
    const nameRaw = x.name;
    const name =
      nameRaw != null && String(nameRaw).trim() !== ""
        ? String(nameRaw).trim()
        : null;
    const paddle =
      (x as { paddle_number?: string | number }).paddle_number ??
      (x as { paddleNumber?: string | number }).paddleNumber ??
      null;
    return { name, paddle };
  };

  const rows = [
    fromBidderLike(payload.highestBidder ?? undefined),
    fromBidderLike(payload.highest_bidder ?? undefined),
    fromUserLike(payload.winnerUser),
    fromUserLike(payload.winner_user),
    fromUserLike(payload.winner),
  ];

  let winnerName: string | null = null;
  let winnerPaddle: string | number | null = null;

  for (const row of rows) {
    if (row.name) {
      winnerName = row.name;
      winnerPaddle = row.paddle ?? winnerPaddle;
      break;
    }
    if (row.paddle != null && row.paddle !== "") {
      winnerPaddle = row.paddle;
    }
  }

  if (winnerPaddle == null && payload.winner_paddle_number) {
    winnerPaddle = payload.winner_paddle_number;
  }

  return { winnerName, winnerPaddle };
}

export default function YearlyAuctionLiveSection({
  groupAuctionId,
  groupAuction,
}: {
  groupAuctionId: string;
  groupAuction: GroupAuctionDetails;
}) {
  const { t } = useTranslation();
  const auth = useContext(AuthContext);

  // Check admin role - handle multiple cases and check localStorage as fallback
  const isAdmin = useMemo(() => {
    const isAdminRole = (role: string) => {
      const r = role.toLowerCase();
      return r === "admin" || r === "employee";
    };

    // First check auth context
    if (auth?.user?.role) {
      return isAdminRole(String(auth.user.role));
    }

    // Fallback: check localStorage directly
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser?.role) {
          return isAdminRole(String(parsedUser.role));
        }
      }
    } catch (e) {
      console.error("Error parsing stored user:", e);
    }

    return false;
  }, [auth?.user?.role]);

  // Debug: Log auth state when component mounts or auth changes
  useEffect(() => {
    console.log("🔍 Admin Check Debug (Component Mount):", {
      hasAuth: !!auth,
      hasUser: !!auth?.user,
      userRole: auth?.user?.role,
      roleType: typeof auth?.user?.role,
      isAdmin,
      isLoading: auth?.isLoading,
      fullUser: auth?.user,
      localStorageUser: (() => {
        try {
          return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
          return null;
        }
      })(),
    });
  }, [auth, isAdmin]);

  const [liveState, setLiveState] = useState<LiveState>({});
  const [bidders, setBidders] = useState<LiveBidder[]>([]);
  // Store next auction group id from onClosed so we can use it after the winner overlay closes
  const nextAuctionGroupIdRef = useRef<string | null>(null);
  const [bidDelta, setBidDelta] = useState<string>("");
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  // Separate selections for admin-created paddles (مضارب أرض المزاد) and user-created paddles (المضارب الاونلاين)
  const [selectedAdminUserId, setSelectedAdminUserId] = useState<string>("");
  const [selectedOnlineUserId, setSelectedOnlineUserId] = useState<string>("");
  // Confirmation modals (replace browser confirm)
  const [showCancelLastBidDialog, setShowCancelLastBidDialog] = useState(false);
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [showCloseUnsoldDialog, setShowCloseUnsoldDialog] = useState(false);
  const [showSkipGroupDialog, setShowSkipGroupDialog] = useState(false);
  const [showCloseSoldDialog, setShowCloseSoldDialog] = useState(false);
  const [showPauseDialog, setShowPauseDialog] = useState(false);
  const [pauseReasonDraft, setPauseReasonDraft] = useState("");
  const [showEditFirstBidDialog, setShowEditFirstBidDialog] = useState(false);
  const [editFirstBidAmountDraft, setEditFirstBidAmountDraft] = useState("");
  const [showWinnerOverlay, setShowWinnerOverlay] = useState(false);
  const [winnerData, setWinnerData] = useState<{
    winnerName?: string | null;
    winnerPaddle?: string | number | null;
    finalPrice?: number;
    reason?: string;
  }>({});
  // Local ticking time used for Haraj3 enable/disable so it updates every second
  const [harajNowMs, setHarajNowMs] = useState<number>(Date.now());
  // Store current auction group info for display
  const [currentAuctionGroupInfo, setCurrentAuctionGroupInfo] = useState<{
    main_image?: { id: number | null; url: string };
    name?: string;
    animal?: {
      name?: string;
      breed?: string;
      father_name?: string;
      mother_name?: string;
    };
    group_order?: string;
    single_auctions_count?: string | number;
  } | null>(null);

  const {
    auctionGroupId: socketAuctionGroupId,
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
    registerOnState,
    registerOnGroupStarted,
    registerOnClosed,
    registerOnBidCreated,
    registerOnBidRejected,
    registerOnReserveTriggered,
    registerOnWithdrawOrClose,
    registerOnAnnouncement,
    registerOnError,
  } = useYearlyAuctionSocketContext();

  // Fetch auction groups list to get info for current auction_group (needed by handlers)
  const { data: auctionGroupsRes } = useQuery({
    queryKey: ["groups", groupAuctionId, "all"],
    queryFn: () =>
      request<{
        data: Array<{
          id: string;
          name: string;
          main_image?: { id: number | null; url: string };
          animal?: { name?: string; breed?: string };
          group_order?: string;
          single_auctions_count?: string | number;
        }>;
      }>(
        `/admin/auction-groups/group-auctions/${groupAuctionId}?per_page=100`,
      ),
    enabled: Boolean(groupAuctionId),
  });

  useEffect(() => {
    const unregGroupStarted = registerOnGroupStarted((payload) => {
      const nextGroupId =
        payload.auctionGroupId ||
        payload.auction_group_id ||
        payload.auctionGroup?.id;

      console.log("[YearlyAuctionLiveSection] onGroupStarted received:", {
        auctionGroupId: nextGroupId,
        hasSnapshot: !!payload.snapshot,
      });

      if (nextGroupId) {
        // Reset state for new auction
        setBidders([]);

        // Always unselect bidder dropdowns when new auction starts (paddles may become inactive)
        setSelectedUserId("");
        setSelectedAdminUserId("");
        setSelectedOnlineUserId("");

        // Paddle dropdown options refetch automatically via query key including socketAuctionGroupId

        // If snapshot is provided, use it to initialize state immediately
        if (payload.snapshot) {
          console.log(
            "[YearlyAuctionLiveSection] Processing snapshot from onGroupStarted",
          );
          const snapshot = payload.snapshot;
          const snapshotPrice =
            parseMoneyValue(snapshot.currentPrice) ??
            parseMoneyValue(snapshot.current_price) ??
            parseMoneyValue(snapshot.startingPrice) ??
            parseMoneyValue(snapshot.starting_price) ??
            0;

          const snapPaused =
            snapshot.paused === true ||
            snapshot.status === "paused" ||
            snapshot.state === "paused";
          setLiveState({
            status: snapPaused
              ? "paused"
              : snapshot.status || "active",
            state: snapPaused
              ? "paused"
              : snapshot.state || snapshot.status || "active",
            currentPrice: snapshotPrice,
            marketEntryPrice:
              snapshot.marketEntryPrice ?? snapshot.market_entry_price ?? null,
            highestBidder:
              snapshot.highestBidder ?? snapshot.highest_bidder ?? null,
            closeAtMs: snapshot.closeAtMs ?? snapshot.close_at_ms ?? null,
            endTimeMs: snapshot.endTimeMs ?? snapshot.end_time_ms ?? null,
            timerEndMs: snapshot.timerEndMs ?? snapshot.timer_end_ms ?? null,
            timerRemaining:
              snapshot.timerRemaining ?? snapshot.timer_remaining ?? null,
            reserveTriggered:
              snapshot.reserveTriggered ?? snapshot.reserve_triggered ?? false,
            bids: snapshot.bids || [],
            paused: snapPaused,
            pauseReason: snapPaused
              ? (snapshot.pauseReason ??
                  snapshot.pause_reason ??
                  null)
              : null,
          });

          // Process bids from snapshot
          if (Array.isArray(snapshot.bids) && snapshot.bids.length > 0) {
            // Map bids and then sort by amount DESC so highest bid is first row
            const mapped = snapshot.bids.map(
              (bid: YearlyAuctionGroupStateBid) => {
                const paddleValue = bid.paddleNumber ?? bid.paddle;
                const paddleLabel = paddleValue ? String(paddleValue) : "-";
                const bidderName = bid.bidderName || bid.name || "-";
                return {
                  name: bidderName,
                  paddle: paddleLabel,
                  amount: parseMoneyValue(bid.amount) ?? 0,
                };
              },
            );
            const sorted = mapped
              .filter((b) => b.amount !== undefined && b.amount !== null)
              .sort((a, b) => b.amount - a.amount);
            setBidders(sorted.slice(0, 10));
          }
        } else {
          // No snapshot, just mark as active
          setLiveState((prev) => ({
            ...prev,
            status: "active",
            state: "active",
            paused: false,
            pauseReason: null,
          }));
        }
      }
    });

    const unregState = registerOnState((payload) => {
      const incomingId =
        payload.auctionGroupId || payload.auction_group_id;
      // Defensive guard: ignore state for wrong auction
      if (
        socketAuctionGroupId &&
        incomingId &&
        incomingId !== socketAuctionGroupId
      ) {
        return;
      }
      const nextAuctionGroupId = incomingId;
      if (DEBUG_SOCKET) {
        console.log("[YearlyAuctionLiveSection DEBUG] onState received:", {
          nextAuctionGroupId,
          status: payload.status,
          state: payload.state,
          currentSocketAuctionGroupId: socketAuctionGroupId,
          isNewAuctionGroup: nextAuctionGroupId !== socketAuctionGroupId,
        });
      }
      console.log("[YearlyAuctionLiveSection] onState received:", {
        nextAuctionGroupId,
        status: payload.status,
        state: payload.state,
        currentPrice:
          payload.currentPrice ||
          payload.current_price ||
          payload.lastPrice ||
          payload.last_price,
        currentSocketAuctionGroupId: socketAuctionGroupId,
      });

      // Extract all price and state data. Fall back to startingPrice when a
      // freshly-started/skipped→next room emits state with no live price yet
      // so the page doesn't render as "0/-" while the socket is healthy.
      const nextCurrent =
        parseMoneyValue(payload.currentPrice) ??
        parseMoneyValue(payload.current_price) ??
        parseMoneyValue(payload.lastPrice) ??
        parseMoneyValue(payload.last_price) ??
        parseMoneyValue(
          (payload as { startingPrice?: unknown }).startingPrice,
        ) ??
        parseMoneyValue(
          (payload as { starting_price?: unknown }).starting_price,
        );
      const nextCloseAt =
        parseMoneyValue(payload.closeAtMs) ??
        parseMoneyValue(payload.close_at_ms) ??
        parseMoneyValue(payload.closeAt) ??
        parseMoneyValue(payload.close_at);
      const nextEndTime =
        parseMoneyValue(payload.endTimeMs) ??
        parseMoneyValue(payload.end_time_ms) ??
        parseMoneyValue(payload.endTime) ??
        parseMoneyValue(payload.end_time);
      const nextTimerEnd =
        parseMoneyValue(payload.timerEndMs) ??
        parseMoneyValue(payload.timer_end_ms) ??
        parseMoneyValue(payload.timerEnd) ??
        parseMoneyValue(payload.timer_end);
      const nextTimerRemaining =
        payload.timerRemaining ?? payload.timer_remaining ?? null;
      const nextMarketEntry =
        parseMoneyValue(payload.marketEntryPrice) ??
        parseMoneyValue(payload.market_entry_price) ??
        null;

      // Check if this is a new auction_group (different from current)
      const currentAuctionGroupId = socketAuctionGroupId;
      const isNewAuctionGroup =
        nextAuctionGroupId && nextAuctionGroupId !== currentAuctionGroupId;

      if (isNewAuctionGroup) {
        console.log(
          "[YearlyAuctionLiveSection] New auction_group detected, resetting UI state",
        );
        // Reset bidders for new auction
        setBidders([]);

        // Always unselect bidder dropdowns when new auction group starts (paddles may become inactive)
        setSelectedUserId("");
        setSelectedAdminUserId("");
        setSelectedOnlineUserId("");

        // Paddle dropdown options refetch automatically via query key including socketAuctionGroupId

        // Find and set current auction group info from the fetched list
        const groupsList = auctionGroupsRes?.data?.data ?? [];
        const foundGroup = groupsList.find((g) => g.id === nextAuctionGroupId);
        if (foundGroup) {
          console.log(
            "[YearlyAuctionLiveSection] Found auction group info:",
            foundGroup,
          );
          setCurrentAuctionGroupInfo({
            main_image: foundGroup.main_image,
            name: foundGroup.name,
            animal: foundGroup.animal,
            group_order: foundGroup.group_order,
            single_auctions_count: foundGroup.single_auctions_count,
          });
        } else {
          console.warn(
            "[YearlyAuctionLiveSection] Auction group not found in list:",
            nextAuctionGroupId,
          );
          // Clear previous info if not found
          setCurrentAuctionGroupInfo(null);
        }
      }

      // CRITICAL: Always update liveState with socket data
      // This ensures UI shows active auction even on refresh
      // If status is 'closed' and currentPrice is provided, use it for "آخر سعر" display
      setLiveState((prev) => {
        const isClosed =
          payload.status === "closed" || payload.state === "closed";
        const st = payload.status ?? "";
        const ste = payload.state ?? "";
        const nextPaused =
          payload.paused === false
            ? false
            : payload.paused === true
              ? true
              : st === "paused" || ste === "paused"
                ? true
                : st === "active" ||
                    ste === "active" ||
                    st === "live" ||
                    ste === "live" ||
                    st === "market" ||
                    ste === "market"
                  ? false
                  : (prev.paused ?? false);
        const nextPauseReason = nextPaused
          ? (payload.pauseReason ??
              payload.pause_reason ??
              prev.pauseReason ??
              null)
          : null;
        // Don't let our internal "transitioning" placeholder leak forward —
        // any real socket state should replace it.
        const prevStatus =
          prev.status === "transitioning" ? undefined : prev.status;
        const prevState =
          prev.state === "transitioning" ? undefined : prev.state;
        const nextStatus =
          nextPaused
            ? "paused"
            : payload.status || payload.state || prevStatus || "active";
        const nextState =
          nextPaused
            ? "paused"
            : payload.state || payload.status || prevState || "active";
        return {
          ...prev,
          paused: nextPaused,
          pauseReason: nextPauseReason,
          status: nextStatus,
          state: nextState,
          // When closed, use currentPrice from payload if provided, otherwise preserve previous
          // This ensures "آخر سعر" shows the final price even after auction closes
          currentPrice:
            isClosed && nextCurrent !== null && nextCurrent !== undefined
              ? nextCurrent
              : isClosed && prev.currentPrice
                ? prev.currentPrice
                : (nextCurrent ?? prev.currentPrice ?? 0),
          marketEntryPrice: nextMarketEntry ?? prev.marketEntryPrice,
          highestBidder:
            payload.highestBidder ?? payload.highest_bidder ?? null,
          closeAtMs: nextCloseAt,
          endTimeMs: nextEndTime,
          timerEndMs: nextTimerEnd,
          timerRemaining: nextTimerRemaining,
          reserveTriggered:
            payload.reserveTriggered ?? payload.reserve_triggered ?? false,
          bids: payload.bids ?? prev.bids ?? [],
        };
      });

      console.log("[YearlyAuctionLiveSection] Updated liveState:", {
        status: payload.status || payload.state,
        currentPrice: nextCurrent,
        hasHighestBidder: !!(payload.highestBidder || payload.highest_bidder),
      });

      // Update bidders if provided (authoritative list from auction_group:state)
      if (Array.isArray(payload.bids) && payload.bids.length > 0) {
        const mapped = payload.bids.map((bid) => ({
          name: bid.bidderName || bid.name || "-",
          paddle: String(bid.paddleNumber ?? bid.paddle ?? "-"),
          amount: parseMoneyValue(bid.amount) ?? 0,
        }));
        const sorted = mapped
          .filter((b) => b.amount !== undefined && b.amount !== null)
          .sort((a, b) => b.amount - a.amount);
        setBidders(sorted.slice(0, 10));
      } else if (Array.isArray(payload.bids) && payload.bids.length === 0) {
        setBidders([]);
      }
    });

    const unregBidCreated = registerOnBidCreated((payload) => {
      const amount = parseMoneyValue(payload.amount);
      const bidder = payload.bidder;
      setLiveState((prev) => ({
        ...prev,
        currentPrice: amount ?? prev.currentPrice,
        highestBidder: bidder
          ? {
              name: bidder.name,
              paddleNumber: bidder.paddleNumber ?? bidder.paddle,
            }
          : prev.highestBidder,
        closeAtMs: payload.closeAtMs ?? prev.closeAtMs,
      }));

      if (amount !== undefined && bidder) {
        setBidders((prev) => {
          const next = [
            {
              name: bidder.name ?? "-",
              paddle: String(bidder.paddleNumber ?? bidder.paddle ?? "-"),
              amount,
            },
            ...prev,
          ];
          // Always keep bids sorted from highest to lowest amount
          return next
            .filter((b) => b.amount !== undefined && b.amount !== null)
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 10);
        });
      }

    });

    const unregBidRejected = registerOnBidRejected((payload) => {
      const reason = payload.reason || payload.message || "";
      const message =
        payload.message || reason || t("YEARLY_AUCTION_LIVE.bid_rejected");

      toast.error(message);
    });

    const unregReserveTriggered = registerOnReserveTriggered((payload) => {
      setLiveState((prev) => ({
        ...prev,
        reserveTriggered: true,
        closeAtMs:
        parseMoneyValue(payload.closeAtMs) ??
        parseMoneyValue(payload.close_at_ms) ??
        prev.closeAtMs,
      }));
    });

    const unregClosed = registerOnClosed((payload: YearlyAuctionGroupClosedPayload) => {
      // Handle group closed event
      console.log(
        "[YearlyAuctionLiveSection] onGroupClosed received:",
        payload,
      );

      // Extract next auction group ID for auto-advance
      const nextAuctionGroupId =
        payload.nextAuctionGroupId || payload.next_auction_group_id;

      let { winnerName, winnerPaddle } =
        extractWinnerFromClosedPayload(payload);

      if (!winnerName && bidders.length > 0) {
        const w = bidders[0];
        const n = w.name != null ? String(w.name).trim() : "";
        if (n) winnerName = n;
        winnerPaddle = winnerPaddle ?? w.paddle ?? null;
      }

      const finalPriceResolved =
        parseMoneyValue(payload.finalPrice) ??
        parseMoneyValue(payload.final_price);

      setWinnerData({
        winnerName: winnerName || t("YEARLY_AUCTION_LIVE.no_winner"),
        winnerPaddle,
        finalPrice: finalPriceResolved,
        reason: payload.reason,
      });
      setShowWinnerOverlay(true);
      // Store next auction group ID for auto-advance after overlay closes.
      // Use a ref because React state updates are async and we don't want to
      // mutate the winnerData object directly.
      nextAuctionGroupIdRef.current = nextAuctionGroupId || null;
    });

    const unregWithdrawOrClose = registerOnWithdrawOrClose(() => {
      // Optimistic transition: stop the مزاد timer and clear bidders so we
      // don't keep ticking on a room that's being closed/skipped. Avoid a
      // full `setLiveState({})` wipe — that flips `isWaiting` to true and
      // makes the page look dead while the next room is still propagating.
      // Keep `status` so the bidding UI is preserved; the next
      // auction_group:state for the new room overwrites all fields.
      setLiveState((prev) => ({
        ...prev,
        currentPrice: undefined,
        marketEntryPrice: null,
        highestBidder: null,
        closeAtMs: null,
        endTimeMs: null,
        timerEndMs: null,
        timerRemaining: null,
        reserveTriggered: false,
        bids: [],
        paused: false,
        pauseReason: null,
        status: "transitioning",
        state: "transitioning",
      }));
      setBidders([]);
    });

    const unregAnnouncement = registerOnAnnouncement((payload) => {
      const message = payload.message;
      // Skip toast when message is null or empty to avoid "إشعار إداري : null"
      if (message == null || String(message).trim() === "") {
        if ((window as any).__handleAnnouncement) {
          (window as any).__handleAnnouncement(payload);
        }
        return;
      }

      // Show announcement as toast
      const level = payload.level || "info";
      const title =
        payload.title || t("YEARLY_AUCTION_LIVE.admin_notification");

      if (level === "error") {
        toast.error(`${title}: ${message}`);
      } else if (level === "warning") {
        toast.warning(`${title}: ${message}`);
      } else if (level === "success") {
        toast.success(`${title}: ${message}`);
      } else {
        toast.info(`${title}: ${message}`);
      }

      // Also trigger handler for NotificationsCard if available
      if ((window as any).__handleAnnouncement) {
        (window as any).__handleAnnouncement(payload);
      }
    });

    const unregError = registerOnError((payload) => {
      if (payload?.code === "NOT_IN_HARAJ3") {
        // Specific error when trying to restart Haraj3 outside the last 15 seconds
        toast.error(
          t("YEARLY_AUCTION_LIVE.not_in_haraj3") ||
            "يمكن إعادة مزاد3 فقط خلال آخر 15 ثانية من العد التنازلي.",
        );
        return;
      }
      if (payload?.message) {
        toast.error(payload.message);
      }
    });

    return () => {
      unregGroupStarted();
      unregState();
      unregBidCreated();
      unregBidRejected();
      unregReserveTriggered();
      unregClosed();
      unregWithdrawOrClose();
      unregAnnouncement();
      unregError();
    };
  }, [
    socketAuctionGroupId,
    auctionGroupsRes?.data?.data,
    bidders,
    t,
    registerOnState,
    registerOnGroupStarted,
    registerOnClosed,
    registerOnBidCreated,
    registerOnBidRejected,
    registerOnReserveTriggered,
    registerOnWithdrawOrClose,
    registerOnAnnouncement,
    registerOnError,
  ]);

  // Timer is now handled by TimerCounter component

  // Auto-advance is handled by the socket hook via onClosed callback

  // When auction closes, the winnerData will be set with nextAuctionGroupId
  // After overlay closes (5 seconds), we'll check for the next auction
  // The socket will have already joined the new room
  // NestJS will send auction_group:state event with the new auction data

  // Fetch users with paddle information for this group auction
  // Include socketAuctionGroupId in key so options refetch when new auction starts (paddles may become inactive)
  const { data: usersWithPaddlesRes, isLoading: usersLoading } = useQuery({
    queryKey: [
      "paddle",
      "users",
      "admin-bid",
      groupAuctionId,
      socketAuctionGroupId ?? "none",
    ],
    queryFn: () =>
      request<{ data: ParticipatingUser[] }>(
        `/admin/group-auctions/${groupAuctionId}/paddles/with-active?per_page=100`,
      ),
    enabled: Boolean(groupAuctionId) && isAdmin,
  });

  // Note: We fetch all paddles (not just active ones) so admin can select any paddle for bidding

  // Update current auction group info when socketAuctionGroupId changes
  useEffect(() => {
    if (!socketAuctionGroupId) {
      setCurrentAuctionGroupInfo(null);
      return;
    }

    const groupsList = auctionGroupsRes?.data?.data ?? [];
    const foundGroup = groupsList.find((g) => g.id === socketAuctionGroupId);
    if (foundGroup) {
      console.log(
        "[YearlyAuctionLiveSection] Setting auction group info from query:",
        foundGroup,
      );
      setCurrentAuctionGroupInfo({
        main_image: foundGroup.main_image,
        name: foundGroup.name,
        animal: foundGroup.animal,
        group_order: foundGroup.group_order,
        single_auctions_count: foundGroup.single_auctions_count,
      });
    } else {
      // Clear if not found
      setCurrentAuctionGroupInfo(null);
    }
  }, [socketAuctionGroupId, auctionGroupsRes]);

  const liveRoomCamelCount = useMemo(() => {
    const raw = currentAuctionGroupInfo?.single_auctions_count;
    const n =
      parseMoneyValue(raw) ??
      (raw === undefined || raw === null
        ? NaN
        : Number(String(raw).replace(/,/g, "")));
    const floor = Number.isFinite(n) ? Math.floor(n) : NaN;
    if (!Number.isFinite(floor) || floor < 1) return 1;
    return floor;
  }, [currentAuctionGroupInfo?.single_auctions_count]);

  const usersItems = useMemo(() => {
    const users = usersWithPaddlesRes?.data?.data ?? [];

    // Filter out inactive paddles (active = 0 or false)
    // Only show paddles where active = 1 or active = true
    const activeUsers = users.filter((u) => {
      // If active is undefined, assume active (backward compatibility)
      if (u.active === undefined) return true;
      // Only include if active = 1 or active = true
      return u.active === 1 || u.active === true;
    });

    // Deduplicate by user.id (stable identity, not paddle fields)
    const seenUserIds = new Set<string>();
    const uniqueUsers = activeUsers.filter((u) => {
      if (seenUserIds.has(u.id)) {
        return false; // Skip duplicate user
      }
      seenUserIds.add(u.id);
      return true;
    });

    return uniqueUsers.map((u) => {
      // Use helper functions for consistent paddle display
      const paddleLabel = getPaddleLabel(u);
      const userName = getUserDisplayName(u);
      const createdBy =
        (u.created_by as string | undefined) ??
        (u.subscription?.created_by as string | undefined) ??
        null;

      // Build display label: "PaddleLabel - UserName" (if both exist)
      let displayLabel = "";
      if (paddleLabel && userName) {
        displayLabel = `${paddleLabel} - ${userName}`;
      } else if (paddleLabel) {
        displayLabel = paddleLabel;
      } else if (userName) {
        displayLabel = userName;
      } else {
        displayLabel = u.id; // Last fallback
      }

      return {
        id: u.id, // Always use user.id as value (stable identity)
        name: displayLabel, // SelectWithSearch uses 'name' field for display
        paddleLabel: paddleLabel, // Store for badge display
        userName: userName, // Store name for badge display
        createdBy,
      };
    });
  }, [usersWithPaddlesRes]);

  // Split paddles by creator for separate dropdowns
  const adminUsersItems = useMemo(
    () => usersItems.filter((u) => (u as any).createdBy === "admin"),
    [usersItems],
  );
  const onlineUsersItems = useMemo(
    () => usersItems.filter((u) => (u as any).createdBy === "user"),
    [usersItems],
  );

  // Check if selected user has active paddle
  const { hasActivePaddle, paddleInfo } = useSelectedUserHasActivePaddle(
    groupAuctionId,
    selectedUserId,
  );

  const selectedUserLabel = useMemo(() => {
    if (!selectedUserId) return "";

    // Prefer paddle info coming directly from /paddles/with-active (auction_paddle_subscriptions)
    const paddleLabelFromStatus = paddleInfo?.paddleLabel
      ? String(paddleInfo.paddleLabel)
      : "";

    const user = usersItems.find((u) => u.id === selectedUserId);
    const userName = user?.userName || "";

    const paddleLabel = paddleLabelFromStatus || user?.paddleLabel || "";

    if (paddleLabel && userName) {
      return `${paddleLabel} - ${userName}`;
    } else if (paddleLabel) {
      return paddleLabel;
    } else if (userName) {
      return userName;
    }
    return selectedUserId; // Last fallback
  }, [selectedUserId, usersItems, paddleInfo]);

  const selectedPaddleNumber = useMemo(() => {
    if (!selectedUserId) return "";
    const paddleLabelFromStatus = paddleInfo?.paddleLabel
      ? String(paddleInfo.paddleLabel)
      : "";
    const user = usersItems.find((u) => u.id === selectedUserId);
    return paddleLabelFromStatus || user?.paddleLabel || "";
  }, [selectedUserId, usersItems, paddleInfo]);

  // Unselect user if their paddle becomes inactive (not in usersItems anymore)
  useEffect(() => {
    if (selectedUserId && usersItems.length > 0) {
      const isSelectedUserStillActive = usersItems.some(
        (u) => u.id === selectedUserId,
      );
      if (!isSelectedUserStillActive) {
        console.log(
          "[YearlyAuctionLiveSection] Selected user's paddle is now inactive, unselecting:",
          selectedUserId,
        );
        setSelectedUserId("");
        setSelectedAdminUserId("");
        setSelectedOnlineUserId("");
        toast.warning(
          t("YEARLY_AUCTION_LIVE.selected_paddle_inactive") ||
            "المضرب المحدد لم يعد نشطاً",
        );
      }
    }
  }, [selectedUserId, usersItems, t]);

  // Use ref to access current paddle status in callbacks
  const hasActivePaddleRef = useRef(hasActivePaddle);
  useEffect(() => {
    hasActivePaddleRef.current = hasActivePaddle;
  }, [hasActivePaddle]);

  // Shared handler to request cancel last bid – runs basic guards then opens confirmation modal
  const requestCancelLastBid = useCallback(() => {
    if (!socketAuctionGroupId) {
      toast.warning(t("YEARLY_AUCTION_LIVE.no_active_auction"));
      return;
    }
    const hasBids = bidders.length > 0;
    const hasEnoughBids = bidders.length > 1;
    if (!hasBids) {
      toast.warning(
        t("YEARLY_AUCTION_LIVE.no_bids_to_cancel") ||
          "لا توجد مزايدات لإلغائها",
      );
      return;
    }
    if (!hasEnoughBids) {
      toast.warning(
        t("YEARLY_AUCTION_LIVE.only_one_bid_cannot_cancel") ||
          "يجب أن يكون هناك أكثر من مزايدة واحدة لإلغاء آخر مزايدة",
      );
      return;
    }
    setShowCancelLastBidDialog(true);
  }, [socketAuctionGroupId, bidders.length, t]);

  const currentPrice = liveState.currentPrice ?? 0;

  /**
   * True only when there is evidence of at least one real bid (not merely starting/current price).
   * `currentPrice > 0` alone matches the opening price with no bids and must not enable close-as-sold.
   */
  const hasWinningBid = useMemo(() => {
    const h = liveState.highestBidder;
    if (h) {
      const hasIdentity =
        (h.name != null && String(h.name).trim() !== "") ||
        h.paddleNumber != null ||
        (h.paddle != null && String(h.paddle).trim() !== "") ||
        (h.paddle_unique_id != null &&
          String(h.paddle_unique_id).trim() !== "");
      if (hasIdentity) return true;
    }
    if (bidders.length > 0) return true;
    const bids = liveState.bids;
    if (Array.isArray(bids) && bids.length > 0) return true;
    return false;
  }, [liveState.highestBidder, liveState.bids, bidders.length]);

  /**
   * True only when the مزاد close countdown is actually running (TimerCounter uses
   * closeAtMs/endTimeMs to tick). Reserve / marketEntryPrice alone can leave the UI
   * at "--:--" — those must not disable "close as sold immediately".
   */
  const hasHarajCountdownStarted = useMemo(
    () => liveState.closeAtMs != null || liveState.endTimeMs != null,
    [liveState.closeAtMs, liveState.endTimeMs],
  );

  /** True while close/end target is in the future — مزاد counter is actively counting down */
  const isHarajCounterCounting = useMemo(() => {
    const target = liveState.closeAtMs ?? liveState.endTimeMs ?? null;
    if (target == null) return false;
    return harajNowMs < target;
  }, [liveState.closeAtMs, liveState.endTimeMs, harajNowMs]);

  const canCloseAsSoldImmediately =
    Boolean(socketAuctionGroupId) &&
    hasWinningBid &&
    !hasHarajCountdownStarted;

  const marketEntryPrice = liveState.marketEntryPrice;
  const minIncrement =
    currentPrice > 0 ? getMinIncrement(currentPrice, marketEntryPrice) : 500;
  const quickDeltas = getQuickDeltas(
    currentPrice > 0 ? currentPrice : 0,
    marketEntryPrice,
  );

  /** Parsed bid increment preview: per-camel input × multiplier vs total next bid */
  const bidPreviewTotals = useMemo(() => {
    const perCamel = parseMoneyValue(bidDelta);
    if (perCamel == null || perCamel <= 0) return null;
    const totalIncrement =
      groupAuction.animal_type === "camel"
        ? perCamel * liveRoomCamelCount
        : perCamel;
    return {
      perCamel,
      totalIncrement,
      nextTotalBid: currentPrice + totalIncrement,
    };
  }, [
    bidDelta,
    groupAuction.animal_type,
    liveRoomCamelCount,
    currentPrice,
  ]);

  // Keep a 1-second tick while in any market/Haraj phase so the restart Haraj3 button
  // can react to the last-15-seconds window without waiting for new socket events.
  useEffect(() => {
    const inMarketPhase =
      !!liveState.reserveTriggered ||
      liveState.marketEntryPrice != null ||
      liveState.closeAtMs != null ||
      liveState.endTimeMs != null;

    if (!inMarketPhase) {
      return;
    }

    const timer = setInterval(() => {
      setHarajNowMs(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [
    liveState.reserveTriggered,
    liveState.marketEntryPrice,
    liveState.closeAtMs,
    liveState.endTimeMs,
  ]);

  const handlePlaceBid = useCallback(() => {
    // Compute isAdmin directly inside callback to avoid closure issues
    const checkIsAdmin = (): boolean => {
      const isAdminRole = (role: string) => {
        const r = role.toLowerCase();
        return r === "admin" || r === "employee";
      };

      // First check auth context
      if (auth?.user?.role) {
        return isAdminRole(String(auth.user.role));
      }

      // Fallback: check localStorage directly
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          if (parsedUser?.role) {
            return isAdminRole(String(parsedUser.role));
          }
        }
      } catch (e) {
        console.error("Error parsing stored user:", e);
      }

      return false;
    };

    const currentIsAdmin = checkIsAdmin();

    // Force console output - use multiple methods to ensure visibility
    const debugInfo = {
      hasAuth: !!auth,
      hasUser: !!auth?.user,
      userRole: auth?.user?.role,
      roleType: typeof auth?.user?.role,
      roleLowercase: auth?.user?.role?.toLowerCase(),
      isAdminFromMemo: isAdmin,
      isAdminFromCallback: currentIsAdmin,
      isLoading: auth?.isLoading,
      fullUser: auth?.user,
      localStorageUser: (() => {
        try {
          return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
          return null;
        }
      })(),
    };

    // Multiple logging methods to ensure visibility
    console.log("🚀 handlePlaceBid called");
    console.log("🔍 Bid Attempt - Auth Debug:", debugInfo);
    console.table(debugInfo); // Table format for better visibility
    console.dir(auth); // Deep inspection of auth object

    // Also log to window for debugging
    (window as any).__DEBUG_AUTH__ = debugInfo;

    // Wait for auth to load if still loading
    if (auth?.isLoading) {
      console.warn("⏳ Auth still loading, waiting...");
      toast.warning(t("YEARLY_AUCTION_LIVE.checking_paddle_status"));
      return;
    }

    // Block bidding when session has ended (last auction closed)
    if (liveState.status === "ended" || liveState.state === "ended") {
      toast.warning(t("YEARLY_AUCTION_LIVE.session_ended"));
      return;
    }

    if (liveState.paused) {
      toast.warning(t("YEARLY_AUCTION_LIVE.auction_paused_no_bids"));
      return;
    }

    if (!currentIsAdmin) {
      const errorInfo = {
        isAdminFromMemo: isAdmin,
        isAdminFromCallback: currentIsAdmin,
        userRole: auth?.user?.role,
        hasAuth: !!auth,
        hasUser: !!auth?.user,
        authIsLoading: auth?.isLoading,
        localStorageCheck: (() => {
          try {
            const stored = JSON.parse(localStorage.getItem("user") || "null");
            return stored?.role;
          } catch {
            return "parse_error";
          }
        })(),
      };
      console.error("❌ Admin check failed:", errorInfo);
      console.table(errorInfo);
      (window as any).__DEBUG_AUTH_ERROR__ = errorInfo;

      toast.error(t("YEARLY_AUCTION_LIVE.only_admins_can_bid"));
      return;
    }

    // Validate selectedUserId - must be provided and not empty
    // Also ensure it's a single value, not multiple concatenated values
    const cleanSelectedUserId = selectedUserId
      ? String(selectedUserId).split(/[,|&]/)[0].trim()
      : "";
    if (!cleanSelectedUserId || cleanSelectedUserId === "") {
      toast.warning(t("YEARLY_AUCTION_LIVE.select_user_first"));
      return;
    }

    // Additional validation: ensure it's a valid UUID format (not concatenated paddle numbers)
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(cleanSelectedUserId)) {
      console.error(
        "[YearlyAuctionLiveSection] Invalid selectedUserId format (possibly concatenated):",
        cleanSelectedUserId,
      );
      toast.error("خطأ: يرجى اختيار مضرب واحد فقط");
      // Reset all selections
      setSelectedUserId("");
      setSelectedAdminUserId("");
      setSelectedOnlineUserId("");
      return;
    }

    if (!socketAuctionGroupId || socketAuctionGroupId.trim() === "") {
      toast.warning(t("YEARLY_AUCTION_LIVE.waiting_for_active_group"));
      return;
    }

    // Allow bidding even when starting_price is 0
    // Only check if currentPrice is undefined/null, not if it's 0
    if (currentPrice === undefined || currentPrice === null) {
      toast.warning(t("YEARLY_AUCTION_LIVE.no_active_price"));
      return;
    }

    const perCamelDelta = parseMoneyValue(bidDelta);
    if (!perCamelDelta || perCamelDelta <= 0) {
      toast.warning(t("YEARLY_AUCTION_LIVE.enter_valid_increment"));
      return;
    }

    const totalBidDelta =
      groupAuction.animal_type === "camel"
        ? perCamelDelta * liveRoomCamelCount
        : perCamelDelta;

    // Validate total increment (server / rules use full bid amounts)
    const validation = validateBidDelta(
      totalBidDelta,
      currentPrice,
      marketEntryPrice,
    );
    if (!validation.valid) {
      toast.error(
        t("YEARLY_AUCTION_LIVE.bid_increment_below_min", {
          min: validation.minIncrement.toLocaleString("en-US"),
        }),
      );
      return;
    }

    const finalAmount = currentPrice + totalBidDelta;

    // Final validation before sending bid - ensure all required fields are valid
    if (
      !cleanSelectedUserId ||
      !socketAuctionGroupId ||
      !finalAmount ||
      finalAmount <= 0
    ) {
      console.error("[YearlyAuctionLiveSection] Invalid bid data:", {
        selectedUserId: cleanSelectedUserId,
        socketAuctionGroupId,
        finalAmount,
        currentPrice,
        perCamelDelta,
        totalBidDelta,
        liveRoomCamelCount,
        camelAuction: groupAuction.animal_type === "camel",
      });
      toast.error("بيانات المزايدة غير صالحة. يرجى المحاولة مرة أخرى.");
      return;
    }

    // Log bid attempt for debugging - show what's actually being sent
    console.log("[YearlyAuctionLiveSection] Placing bid:", {
      auctionGroupId: socketAuctionGroupId,
      amount: finalAmount,
      onBehalfOfUserId: cleanSelectedUserId, // Use cleaned value
      originalSelectedUserId: selectedUserId, // Log original for debugging
      currentPrice,
      perCamelDeltaEntered: perCamelDelta,
      totalBidDelta,
      liveRoomCamelCount,
      isCamelYearly: groupAuction.animal_type === "camel",
      groupAuctionId: groupAuctionId,
    });

    placeBidAsUser({
      auctionGroupId: socketAuctionGroupId,
      amount: finalAmount,
      onBehalfOfUserId: cleanSelectedUserId, // Use cleaned, validated user ID
    });
    setBidDelta("");
  }, [
    auth,
    groupAuctionId,
    isAdmin,
    selectedUserId,
    socketAuctionGroupId,
    currentPrice,
    marketEntryPrice,
    bidDelta,
    placeBidAsUser,
    t,
    liveState.status,
    liveState.state,
    liveState.paused,
    groupAuction.animal_type,
    liveRoomCamelCount,
  ]);

  const handleQuickBid = useCallback((delta: number) => {
    setBidDelta(String(delta));
  }, []);

  // Determine if we're waiting for an active auction
  // We show the bidding interface if we have ANY of these:
  // 1. Socket gave us an auctionGroupId, OR
  // 2. liveState shows active status, OR
  // 3. We have a current price from state
  const currentAuctionGroupId = socketAuctionGroupId || null;
  const hasActiveStatus =
    liveState.status === "active" || liveState.state === "active";
  const hasActivePrice =
    liveState.currentPrice !== undefined &&
    liveState.currentPrice !== null &&
    liveState.currentPrice > 0;
  const hasEndedStatus =
    liveState.status === "ended" || liveState.state === "ended";
  const isClosedStatus =
    liveState.status === "closed" || liveState.state === "closed";
  const isPaused = liveState.paused === true;
  const canShowPauseButton =
    Boolean(socketAuctionGroupId) &&
    !hasEndedStatus &&
    !isClosedStatus &&
    !isPaused;
  const pauseAuctionDisabledWhileHaraj = isHarajCounterCounting;
  const canResume =
    Boolean(socketAuctionGroupId) &&
    !hasEndedStatus &&
    !isClosedStatus &&
    isPaused;

  /** Single-bid edit: joined current group, exactly one bid in live list, session still live (not ended/closed/paused/winner overlay). */
  const canEditFirstBid = useMemo(
    () =>
      Boolean(socketAuctionGroupId) &&
      bidders.length === 1 &&
      !hasEndedStatus &&
      !isClosedStatus &&
      !isPaused &&
      !showWinnerOverlay,
    [
      socketAuctionGroupId,
      bidders.length,
      hasEndedStatus,
      isClosedStatus,
      isPaused,
      showWinnerOverlay,
    ],
  );

  const openEditFirstBidDialog = useCallback(() => {
    if (!canEditFirstBid || bidders.length !== 1) {
      toast.warning(t("YEARLY_AUCTION_LIVE.no_active_auction"));
      return;
    }
    setEditFirstBidAmountDraft(String(bidders[0].amount));
    setShowEditFirstBidDialog(true);
  }, [canEditFirstBid, bidders, t]);

  // We're waiting (show "لا يوجد مزاد نشط") ONLY if ALL these are true:
  // 1. No auctionGroupId from socket, AND
  // 2. No active status in liveState, AND
  // 3. No current price in state, AND
  // 4. Status is not ended
  // If we have ANY active indicator, show the bidding interface
  const isWaiting =
    !currentAuctionGroupId &&
    !hasActiveStatus &&
    !hasActivePrice &&
    !hasEndedStatus;

  // Debug logging - trace why UI shows waiting state
  useEffect(() => {
    console.log("[YearlyAuctionLiveSection] 🔍 UI State Check:", {
      socketAuctionGroupId,
      currentAuctionGroupId,
      liveState: {
        status: liveState.status,
        state: liveState.state,
        currentPrice: liveState.currentPrice,
      },
      checks: {
        hasActiveStatus,
        hasActivePrice,
        hasEndedStatus,
        isWaiting,
      },
      willShow: isWaiting ? "WAITING MESSAGE" : "BIDDING INTERFACE",
    });
  }, [
    socketAuctionGroupId,
    liveState.status,
    liveState.state,
    liveState.currentPrice,
    hasActiveStatus,
    hasActivePrice,
    hasEndedStatus,
    isWaiting,
    currentAuctionGroupId,
  ]);

  // Always render the bidding interface (no early return)

  /*
   * Manual Test Checklist:
   *
   * 1. Connect + Join Rooms:
   *    - Navigate to /group-auctions/public/{id}
   *    - Check console: "Joining group_auction room: {id}"
   *    - If active auction exists, check: "Joining auction_group room: {auctionGroupId}"
   *    - Verify socket connects to /yearly-auctions namespace
   *
   * 2. Receive State:
   *    - Wait for auction_group:state event
   *    - Verify UI updates with current price, highest bidder, timer
   *    - Verify TimerCounter displays correctly (pre-market or market phase)
   *
   * 3. Enter Market:
   *    - Click "دخول للسوق" button
   *    - Verify toast notification
   *    - Verify timer switches to market phase (مزاد timer)
   *    - Verify TimerCounter shows مزاد1/2/3 labels when < 90 seconds
   *
   * 4. Withdraw/Close Unsold:
   *    - Click "سحب" → confirm → verify toast
   *    - Click "إغلاق كـ غير مباع" → confirm → verify toast
   *    - Verify winner overlay shows for 5 seconds
   *
   * 5. Close Event + Auto-Advance:
   *    - When auction closes, verify winner overlay shows for 5 seconds
   *    - Verify winner paddle number/unique_id is displayed
   *    - After 5 seconds, if nextAuctionGroupId exists:
   *      - Verify UI resets and shows next auction
   *      - Verify socket joins new auction_group room
   *    - If no nextAuctionGroupId, verify "انتهت جلسة المزاد" message
   *
   * 6. Announcement via حفظ:
   *    - Type message in NotificationsCard textarea
   *    - Click "حفظ" button
   *    - Verify toast "تم إرسال الإشعار"
   *    - Verify textarea clears
   *    - Verify announcement appears in notifications list
   *    - Verify socket event group_auction:admin_announcement is emitted
   *
   * 7. Select Shows Paddles:
   *    - Open "المضارب المشاركة" dropdown
   *    - Verify options show paddle_unique_id first (e.g., "APS0026 — John Doe")
   *    - Select a paddle
   *    - Verify badge shows paddle number primarily
   *    - Verify API endpoint: /admin/group-auctions/{id}/paddles/with-active
   *
   * 8. Timer Counter:
   *    - Pre-market: Verify no مزاد labels, color changes (green/yellow/red)
   *    - Market phase: Verify مزاد1/2/3 labels appear for last 90 seconds
   *    - Verify timer updates every second
   *    - Verify phase transition when reserveTriggered or marketEntryPrice set
   *
   * 9. No Buy Paddle Button:
   *    - Verify "Buy paddle" button is completely removed from active state
   *    - Verify "Buy paddle" button is removed from waiting state
   *
   * 10. Admin Actions:
   *     - Verify buttons are disabled when no socketAuctionGroupId
   *     - Verify confirm dialogs for withdraw and close unsold
   *     - Verify toast notifications for each action
   */

  // Render active state
  return (
    <div className="space-y-4">
      <WinnerOverlay
        isOpen={showWinnerOverlay}
        onClose={() => {
          console.log("[YearlyAuctionLiveSection] Winner overlay closing");
          setShowWinnerOverlay(false);

          // Auto-advance after overlay closes (5 seconds)
          const nextAuctionGroupId = nextAuctionGroupIdRef.current;
          if (nextAuctionGroupId) {
            console.log(
              "[YearlyAuctionLiveSection] Auto-advancing to next auction group:",
              nextAuctionGroupId,
            );
            // Do NOT reset liveState here. The socket (onClosed/onState) is the source of truth
            // and may have already sent the state for the next auction group. We only clear
            // local bidders for visual separation; prices and status come from socket events.
            setBidders([]);
            // Clear ref so we don't try to auto-advance again
            nextAuctionGroupIdRef.current = null;
          } else {
            // Session ended - no more auctions
            console.log(
              "[YearlyAuctionLiveSection] Session ended - no next auction group",
            );
            setBidders([]);
            setLiveState({
              status: "ended",
              state: "ended",
              currentPrice: undefined,
              highestBidder: null,
              closeAtMs: null,
              reserveTriggered: false,
              paused: false,
              pauseReason: null,
            });
          }
          // Clear winner data
          setWinnerData({});
        }}
        winnerName={winnerData.winnerName}
        winnerPaddle={winnerData.winnerPaddle}
        finalPrice={winnerData.finalPrice}
        reason={winnerData.reason}
      />

      <Card className="border-success-100 bg-success-50/40">
        <CardContent className="p-6">
          {/* Layout: single column on small/medium screens.
              On large screens, use flexible left column and constrained right column
              so it never overflows the parent container on laptop widths. */}
          <div
            className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,360px)]"
            dir="ltr"
          >
            {/* Left Side: Bidding Controls */}
            <div className="space-y-4" dir="rtl">
              {isAdmin && hasEndedStatus && (
                <div className="flex items-center gap-2 p-4 bg-gray-100 rounded-lg">
                  <Clock className="size-5 text-gray-600" />
                  <p className="text-sm font-semibold text-gray-700">
                    {t("YEARLY_AUCTION_LIVE.session_ended")}
                  </p>
                </div>
              )}

              {isAdmin && isPaused && !hasEndedStatus && (
                <div className="flex flex-col gap-2 p-4 bg-amber-100 border border-amber-300 rounded-lg">
                  <div className="flex items-center gap-2">
                    <PauseCircle className="size-6 text-amber-900 shrink-0" />
                    <p className="text-sm font-semibold text-amber-950">
                      {t("YEARLY_AUCTION_LIVE.paused_banner_title")}
                    </p>
                  </div>
                  {liveState.pauseReason ? (
                    <p className="text-sm text-amber-950 whitespace-pre-wrap">
                      <span className="font-medium">
                        {t("YEARLY_AUCTION_LIVE.pause_reason_label")}:{" "}
                      </span>
                      {liveState.pauseReason}
                    </p>
                  ) : null}
                  <p className="text-xs text-amber-900">
                    {t("YEARLY_AUCTION_LIVE.paused_bidding_disabled")}
                  </p>
                </div>
              )}

              {isAdmin && !hasEndedStatus && (
                <>
                  <div className="grid gap-4 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start">
                    <div className="space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <Label className="text-sm font-semibold mb-2 block">
                            {groupAuction.animal_type === "camel"
                              ? t("YEARLY_AUCTION_LIVE.bid_increment_per_camel_label")
                              : t(
                                  "YEARLY_AUCTION_LIVE.bid_increment_placeholder",
                                  {
                                    min: minIncrement.toLocaleString("en-US"),
                                  },
                                ) || "مبلغ مخصص"}
                          </Label>
                          {groupAuction.animal_type === "camel" ? (
                            <p className="text-xs text-muted-foreground mb-1.5">
                              {t("YEARLY_AUCTION_LIVE.bid_increment_per_camel_hint", {
                                min: minIncrement.toLocaleString("en-US"),
                              })}
                            </p>
                          ) : null}
                          <Input
                            value={bidDelta}
                            onChange={(e) => setBidDelta(e.target.value)}
                            placeholder={""}
                            inputMode="numeric"
                            dir="ltr"
                            className="w-full bg-white"
                            disabled={isPaused}
                          />
                        </div>

                        <div className="space-y-3">
                          {/* Admin-created paddles (مضارب أرض المزاد) */}
                          <div>
                            <Label className="text-sm font-semibold mb-2 block">
                              مضارب أرض المزاد
                            </Label>
                            <SelectWithSearch
                              buttonClass="w-full bg-white hover:bg-white"
                              placeholder={
                                usersLoading
                                  ? t("actions.loading")
                                  : adminUsersItems.length === 0
                                    ? t(
                                        "YEARLY_AUCTION_LIVE.no_paddles_available",
                                      )
                                    : "اختر مضرب أرض المزاد"
                              }
                              value={selectedAdminUserId}
                              setValue={(val) => {
                                setSelectedAdminUserId(val);
                                setSelectedOnlineUserId("");
                                setSelectedUserId(val);
                              }}
                              items={adminUsersItems}
                              className="w-full"
                              isLoading={usersLoading}
                            />
                          </div>

                          {/* User-created paddles (المضارب الاونلاين) */}
                          <div>
                            <Label className="text-sm font-semibold mb-2 block">
                              المضارب الاونلاين
                            </Label>
                            <SelectWithSearch
                              buttonClass="w-full bg-white hover:bg-white"
                              placeholder={
                                usersLoading
                                  ? t("actions.loading")
                                  : onlineUsersItems.length === 0
                                    ? t(
                                        "YEARLY_AUCTION_LIVE.no_paddles_available",
                                      )
                                    : "اختر مضرب اونلاين"
                              }
                              value={selectedOnlineUserId}
                              setValue={(val) => {
                                setSelectedOnlineUserId(val);
                                setSelectedAdminUserId("");
                                setSelectedUserId(val);
                              }}
                              items={onlineUsersItems}
                              className="w-full"
                              isLoading={usersLoading}
                            />
                          </div>
                        </div>
                      </div>

                          {bidDelta && bidPreviewTotals ? (
                            <div className="text-xs text-muted-foreground space-y-1">
                              {selectedUserLabel && (
                                <div>
                                  {t("YEARLY_AUCTION_LIVE.bidding_as") ||
                                    "مضرب رقم"}
                                  : {selectedUserLabel}
                                </div>
                              )}
                              {groupAuction.animal_type === "camel" ? (
                                <>
                                  <p className="font-medium text-success-900 dark:text-success-200">
                                    {t("YEARLY_AUCTION_LIVE.per_camel_bid_hint")}
                                  </p>
                                  <p dir="ltr">
                                    {t("YEARLY_AUCTION_LIVE.camel_increment_breakdown", {
                                      perCamel:
                                        bidPreviewTotals.perCamel.toLocaleString(
                                          "en-US",
                                        ),
                                      count: liveRoomCamelCount,
                                      totalIncrement:
                                        bidPreviewTotals.totalIncrement.toLocaleString(
                                          "en-US",
                                        ),
                                    })}
                                  </p>
                                </>
                              ) : null}
                              <div>
                                {t("YEARLY_AUCTION_LIVE.submitted_bid_total_label") ||
                                  "إجمالي المزايدة المُرسل"}
                                :{" "}
                                <span dir="ltr">
                                  {bidPreviewTotals.nextTotalBid.toLocaleString(
                                    "en-US",
                                  )}
                                </span>
                              </div>
                            </div>
                          ) : selectedUserLabel ? (
                            <div className="text-xs text-muted-foreground space-y-1">
                              <div>
                                {t("YEARLY_AUCTION_LIVE.bidding_as") ||
                                  "مضرب رقم"}
                                : {selectedUserLabel}
                              </div>
                            </div>
                          ) : null}

                      <Button
                        className="w-fit min-w-[200px] bg-brand-500 text-white hover:bg-brand-600 text-base px-10 py-5 disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handlePlaceBid}
                        disabled={
                          !selectedUserId ||
                          !bidDelta ||
                          !currentAuctionGroupId ||
                          hasEndedStatus ||
                          isPaused
                        }
                        title={
                          hasEndedStatus
                            ? t("YEARLY_AUCTION_LIVE.session_ended")
                            : isPaused
                              ? t("YEARLY_AUCTION_LIVE.auction_paused_no_bids")
                              : !currentAuctionGroupId
                                ? t(
                                    "YEARLY_AUCTION_LIVE.waiting_for_active_group",
                                  )
                                : undefined
                        }
                      >
                        {t("YEARLY_AUCTION_LIVE.place_bid")}
                      </Button>
                    </div>
                    <div className="space-y-2 min-w-0">
                      <Label className="text-sm font-semibold">
                        {t("YEARLY_AUCTION_LIVE.bid_increment_label") ||
                          "أختر مزايدة سريعة"}
                      </Label>
                      {groupAuction.animal_type === "camel" ? (
                        <p className="text-xs text-muted-foreground -mt-1 mb-1">
                          {t("YEARLY_AUCTION_LIVE.quick_bid_per_camel_note")}
                        </p>
                      ) : null}
                      <div className="flex flex-col gap-2">
                        {quickDeltas.map((delta) => (
                          <Button
                            key={delta}
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuickBid(delta)}
                            disabled={isPaused || hasEndedStatus}
                            className={`w-full justify-center rounded-full bg-gray-50 border-gray-200 hover:bg-white text-xl py-4 ${
                              bidDelta === String(delta)
                                ? "border-apache bg-success-50"
                                : ""
                            }`}
                          >
                            <span dir="ltr">
                              {delta.toLocaleString("en-US")}
                            </span>
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {!isAdmin && (
                <div className="flex items-center gap-2 p-4 bg-amber-50 rounded-lg">
                  <AlertCircle className="size-5 text-amber-600" />
                  <p className="text-sm text-amber-800">
                    {t("YEARLY_AUCTION_LIVE.only_admins_can_bid")}
                  </p>
                </div>
              )}

              {isAdmin && socketAuctionGroupId && !hasEndedStatus && (
                <div className="space-y-3 pt-4 border-t">
                  <Label className="text-sm font-semibold mb-2 block">
                    {t("YEARLY_AUCTION_LIVE.admin_actions")}
                  </Label>
                  <div className="flex flex-col gap-2">
                    {/* Row 1: bidding / مزاد flow */}
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={requestCancelLastBid}
                        disabled={
                          !socketAuctionGroupId ||
                          bidders.length <= 1 ||
                          isPaused
                        }
                        className="w-full border-[#6b7280] text-[#6b7280] hover:bg-[#6b7280]/10 hover:border-[#6b7280] hover:text-[#6b7280]"
                      >
                        {t("YEARLY_AUCTION_LIVE.cancel_last_bid") ||
                          "إلغاء آخر مزايدة"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (!socketAuctionGroupId) {
                            toast.warning(
                              t("YEARLY_AUCTION_LIVE.no_active_auction"),
                            );
                            return;
                          }
                          restartHaraj3(socketAuctionGroupId);
                          toast.info(
                            t("YEARLY_AUCTION_LIVE.restart_haraj3_sent") ||
                              "تم إرسال طلب إعادة مزاد3",
                          );
                        }}
                        disabled={(() => {
                          if (isPaused) return true;
                          const isMarketPhase =
                            liveState.reserveTriggered ||
                            liveState.marketEntryPrice != null ||
                            liveState.closeAtMs != null ||
                            liveState.endTimeMs != null;
                          if (!isMarketPhase) return true;
                          const targetMs =
                            liveState.closeAtMs ?? liveState.endTimeMs ?? null;
                          const remainingSec = targetMs
                            ? Math.floor((targetMs - harajNowMs) / 1000)
                            : null;
                          return (
                            remainingSec === null ||
                            remainingSec > 15 ||
                            remainingSec < 0
                          );
                        })()}
                        className="w-full border-azure text-brand-500 hover:bg-azure/10 hover:border-azure hover:text-brand-600"
                      >
                        {t("YEARLY_AUCTION_LIVE.restart_haraj3") ||
                          "إعادة مزاد3 (15ث)"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (!socketAuctionGroupId) {
                            toast.warning(
                              t("YEARLY_AUCTION_LIVE.no_active_auction"),
                            );
                            return;
                          }
                          console.log(
                            "[YearlyAuctionLiveSection] Enter Market clicked (NO BID WILL BE PLACED):",
                            {
                              auctionGroupId: socketAuctionGroupId,
                            },
                          );
                          enterMarket(socketAuctionGroupId);
                          toast.info(t("YEARLY_AUCTION_LIVE.enter_market_sent"));
                        }}
                        disabled={
                          !socketAuctionGroupId ||
                          isPaused ||
                          !!liveState.reserveTriggered ||
                          liveState.closeAtMs != null ||
                          (bidders.length === 0 &&
                            (liveState.bids?.length ?? 0) === 0)
                        }
                        className="w-full border-[#2cb7b7] text-[#2cb7b7] hover:bg-[#2cb7b7]/10 hover:border-[#2cb7b7] hover:text-[#2cb7b7]"
                      >
                        {t("YEARLY_AUCTION_LIVE.enter_market")}
                      </Button>
                      {canShowPauseButton ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (pauseAuctionDisabledWhileHaraj) return;
                            setPauseReasonDraft("");
                            setShowPauseDialog(true);
                          }}
                          disabled={pauseAuctionDisabledWhileHaraj}
                          title={
                            pauseAuctionDisabledWhileHaraj
                              ? t(
                                  "YEARLY_AUCTION_LIVE.pause_disabled_during_haraj",
                                )
                              : undefined
                          }
                          className="w-full border-amber-700 text-amber-900 hover:bg-amber-50"
                        >
                          <PauseCircle className="size-4 me-1 shrink-0" />
                          {t("YEARLY_AUCTION_LIVE.pause_auction")}
                        </Button>
                      ) : null}
                      {canResume ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (!socketAuctionGroupId) {
                              toast.warning(
                                t("YEARLY_AUCTION_LIVE.no_active_auction"),
                              );
                              return;
                            }
                            const sent = resumeAuction(socketAuctionGroupId);
                            if (sent) {
                              toast.info(
                                t("YEARLY_AUCTION_LIVE.resume_sent"),
                              );
                            } else {
                              toast.error(
                                t("YEARLY_AUCTION_LIVE.resume_not_sent"),
                              );
                            }
                          }}
                          className="w-full border-success-700 text-success-900 hover:bg-success-50"
                        >
                          <PlayCircle className="size-4 me-1 shrink-0" />
                          {t("YEARLY_AUCTION_LIVE.resume_auction")}
                        </Button>
                      ) : null}
                    </div>
                    {/* Row 2: close / withdraw / skip / paddle */}
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (!socketAuctionGroupId) {
                            toast.warning(
                              t("YEARLY_AUCTION_LIVE.no_active_auction"),
                            );
                            return;
                          }
                          setShowWithdrawDialog(true);
                        }}
                        disabled={
                          !socketAuctionGroupId ||
                          isPaused ||
                          !!liveState.reserveTriggered ||
                          liveState.closeAtMs != null
                        }
                        className="w-full border-[#5f6f6f] text-[#5f6f6f] hover:bg-[#5f6f6f]/10 hover:border-[#5f6f6f] hover:text-[#5f6f6f]"
                      >
                        {t("YEARLY_AUCTION_LIVE.withdraw")}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (!socketAuctionGroupId) {
                            toast.warning(
                              t("YEARLY_AUCTION_LIVE.no_active_auction"),
                            );
                            return;
                          }
                          setShowSkipGroupDialog(true);
                        }}
                        disabled={
                          !socketAuctionGroupId ||
                          isPaused ||
                          !!liveState.reserveTriggered ||
                          liveState.closeAtMs != null
                        }
                        className="w-full border-camel text-brand-600 hover:bg-dawn-pink hover:border-camel hover:text-brand-700"
                      >
                        {t("YEARLY_AUCTION_LIVE.skip_group")}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (!socketAuctionGroupId) {
                            toast.warning(
                              t("YEARLY_AUCTION_LIVE.no_active_auction"),
                            );
                            return;
                          }
                          setShowCloseUnsoldDialog(true);
                        }}
                        disabled={
                          !socketAuctionGroupId ||
                          isPaused ||
                          !!liveState.reserveTriggered ||
                          liveState.closeAtMs != null
                        }
                        className="w-full border-[#f1b95b] text-[#f1b95b] hover:bg-[#f1b95b]/10 hover:border-[#f1b95b] hover:text-[#f1b95b]"
                      >
                        {t("YEARLY_AUCTION_LIVE.close_unsold")}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          console.log(
                            "[CLOSE_AS_SOLD_DEBUG] 1. open-dialog button clicked",
                            {
                              socketAuctionGroupId,
                              hasWinningBid,
                              hasHarajCountdownStarted,
                              canCloseAsSoldImmediately,
                            },
                          );
                          if (!socketAuctionGroupId) {
                            toast.warning(
                              t("YEARLY_AUCTION_LIVE.no_active_auction"),
                            );
                            return;
                          }
                          if (!hasWinningBid) {
                            toast.warning(
                              t("YEARLY_AUCTION_LIVE.close_as_sold_no_bid"),
                            );
                            return;
                          }
                          if (hasHarajCountdownStarted) {
                            toast.warning(
                              t(
                                "YEARLY_AUCTION_LIVE.close_as_sold_haraj_started",
                              ),
                            );
                            return;
                          }
                          setShowCloseSoldDialog(true);
                        }}
                        disabled={
                          isPaused || !canCloseAsSoldImmediately
                        }
                        className="w-full border-success-700 text-success-800 hover:bg-success-50 hover:border-success-700 hover:text-success-900"
                      >
                        {t("YEARLY_AUCTION_LIVE.close_as_sold_immediate")}
                      </Button>
                      <BuyPaddle
                        groupId={groupAuctionId}
                        paddlePrice={
                          parseMoneyValue(groupAuction.normal_paddle_price) ?? 0
                        }
                        premuimPrice={
                          parseMoneyValue(groupAuction.premium_paddle_price) ?? 0
                        }
                        premuimUse={
                          parseMoneyValue(groupAuction.premium_use_times) ?? 0
                        }
                        trigger={
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full border-[#f48c06] text-[#f48c06] hover:bg-[#f48c06]/10 hover:border-[#f48c06] hover:text-[#f48c06]"
                          >
                            شراء مضرب
                          </Button>
                        }
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Side: Auction Info */}
            <div className="space-y-4 min-w-0" dir="rtl">
              {isWaiting ? (
                <>
                  <div className="flex items-center gap-2">
                    <Clock className="size-5 text-amber-600" />
                    <span className="text-sm font-semibold text-gray-700">
                      {t("YEARLY_AUCTION_LIVE.no_active_auction")}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <p>{t("YEARLY_AUCTION_LIVE.waiting_for_scheduler")}</p>
                    {groupAuction.work_start_time &&
                      groupAuction.work_end_time && (
                        <p className="mt-2">
                          {t("YEARLY_AUCTION_LIVE.work_hours")}:{" "}
                          {groupAuction.work_start_time} -{" "}
                          {groupAuction.work_end_time}
                        </p>
                      )}
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-xs text-gray-600 mb-1">
                      {t("YEARLY_AUCTION_LIVE.last_price")}
                    </p>
                    <div className="flex items-end justify-between gap-3">
                      <p className="text-2xl font-bold text-success-700">-</p>
                      <p className="text-sm text-gray-600">
                        {t("YEARLY_AUCTION_LIVE.currency")}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-xl bg-white p-4 border border-gray-200">
                    <div className="flex flex-row-reverse items-start gap-4">
                      {/* Number badge on the left */}
                      <div className="flex items-center justify-center size-16 w-20 rounded-md bg-gray-100 border border-gray-200 text-gray-700 text-xl font-bold shrink-0" dir="ltr">
                        {currentAuctionGroupInfo?.group_order || "1"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-lg font-bold text-red-600">
                          {groupAuction.animal_type === "camel"
                            ? t("YEARLY_AUCTION_LIVE.current_camel_on_stage") ||
                              "الإبل الحالية على المنصة"
                            : t("YEARLY_AUCTION_LIVE.current_horse_on_stage") ||
                              "الخيل الحالي على المنصة"}
                        </span>

                        <div className="mt-2 text-sm text-gray-600 space-y-1">
                          {groupAuction.animal_type === "horse" ? (
                            <>
                              <div className="font-semibold text-brand-500">
                                {currentAuctionGroupInfo?.animal?.name ||
                                  currentAuctionGroupInfo?.name ||
                                  groupAuction.title}
                              </div>
                              {currentAuctionGroupInfo?.animal?.father_name && (
                                <div className="font-semibold text-gray-800">
                                  {t("horseGroup.father") || "الاب"}:{" "}
                                  {currentAuctionGroupInfo.animal.father_name}
                                </div>
                              )}
                              {currentAuctionGroupInfo?.animal?.mother_name && (
                                <div className="font-semibold text-gray-800">
                                  {t("horseGroup.mother") || "الام"}:{" "}
                                  {currentAuctionGroupInfo.animal.mother_name}
                                </div>
                              )}
                              {currentAuctionGroupInfo?.animal?.breed && (
                                <div className="font-semibold text-gray-800">
                                  {t("YEARLY_AUCTION_LIVE.breed_label") ||
                                    t("animal.breed") ||
                                    "السلالة"}
                                  : {currentAuctionGroupInfo.animal.breed}
                                </div>
                              )}
                            </>
                          ) : (
                            <>
                              <div className="font-semibold text-brand-500">
                                {t("YEARLY_AUCTION_LIVE.group_name") ||
                                  "اسم المجموعة"}
                                : {currentAuctionGroupInfo?.name || groupAuction.title}
                              </div>
                              {currentAuctionGroupInfo?.single_auctions_count !=
                                null &&
                                currentAuctionGroupInfo?.single_auctions_count !==
                                  undefined && (
                                  <div className="font-semibold text-gray-800">
                                    {t("YEARLY_AUCTION_LIVE.camel_count") ||
                                      "عدد الإبل"}
                                    : <span dir="ltr">{currentAuctionGroupInfo.single_auctions_count}</span>
                                  </div>
                                )}
                              {currentAuctionGroupInfo?.animal?.breed && (
                                <div className="font-semibold text-gray-800">
                                  {t("YEARLY_AUCTION_LIVE.breed_label") ||
                                    t("animal.breed") ||
                                    "السلالة"}
                                  : {currentAuctionGroupInfo.animal.breed}
                                </div>
                              )}
                              <div>
                                {t("YEARLY_AUCTION_LIVE.camel")}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                        <p className="text-gray-600 text-xl">
                          {t("YEARLY_AUCTION_LIVE.last_price_label") || "آخر سعر"}
                        </p>
                        <p className="text-gray-600 text-xl">
                          {t("YEARLY_AUCTION_LIVE.paddle_number") || "رقم المضرب"}:
                        </p>
                        <p className="font-semibold text-gray-800 text-xl" dir="ltr">
                          {selectedPaddleNumber || "-"}
                        </p>

                  </div>
                  <div className="grid grid-cols-2 gap-3" dir="rtl">
                    {/* Last price box on right (first in RTL), counter on left (second in RTL) */}
                    <div>
                      <div className="rounded-xl border border-success-200 bg-white p-4">
                        <div className="flex items-end justify-between gap-3">
                          <p className="text-3xl font-bold text-success-700" dir="ltr">
                            {currentPrice > 0
                              ? currentPrice.toLocaleString("en-US")
                              : "-"}
                          </p>
                          <SaudiRiyalIcon className="w-6 h-6 text-gray-600 mb-2" />
                        </div>
                      </div>
                    </div>
                    {/* Counter on left - shows مزادX when in مزاد phase, else العداد */}
                    <div className="rounded-xl border border-amber-200/50 bg-[#e8d4b8] p-2 flex items-center justify-center min-h-[4.5rem]">
                      <TimerCounter
                        timerEndMs={liveState.timerEndMs}
                        timerRemaining={liveState.timerRemaining}
                        closeAtMs={liveState.closeAtMs}
                        endTimeMs={liveState.endTimeMs}
                        reserveTriggered={liveState.reserveTriggered ?? false}
                        marketEntryPrice={liveState.marketEntryPrice}
                        includeHeader
                        headerLabel={t("YEARLY_AUCTION_LIVE.timer") || "العداد"}
                      />
                    </div>
                  </div>

                  {liveState.highestBidder ? (
                    <div className="text-sm">
                      <Badge className="bg-success-100 text-success-800">
                        {t("YEARLY_AUCTION_LIVE.paddle")}:{" "}
                        {(() => {
                          // Prefer paddle + name from bidders list (sorted highest to lowest)
                          const topBid = bidders[0];
                          if (topBid && topBid.paddle && topBid.name) {
                            return `${topBid.paddle} - ${topBid.name}`;
                          }

                          // Fallback to highestBidder payload if bidders list is empty
                          const highestBidder = liveState.highestBidder as any;
                          const paddleValue =
                            highestBidder.paddle_number ??
                            highestBidder.paddle ??
                            highestBidder.paddle_unique_id;
                          const paddleLabel = paddleValue
                            ? String(paddleValue)
                            : "";
                          const bidderName = highestBidder.name || "";
                          if (paddleLabel && bidderName) {
                            return `${paddleLabel} - ${bidderName}`;
                          } else if (paddleLabel) {
                            return paddleLabel;
                          } else if (bidderName) {
                            return bidderName;
                          }
                          return "";
                        })()}
                      </Badge>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <NotificationsCard
          groupAuctionId={groupAuctionId}
          onSendAnnouncement={sendAnnouncement}
        />

        <Card className="h-fit pb-0">
          <CardHeader>
            <CardTitle className="text-base">
              {t("YEARLY_AUCTION_LIVE.recent_bids")}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 h-fit">
            <DataTable
              columns={[
                {
                  header: t("YEARLY_AUCTION_LIVE.paddle_number"),
                  accessorKey: "paddle",
                  cell: ({ row }) => <span>{row.original.paddle}</span>,
                },
                {
                  header: t("YEARLY_AUCTION_LIVE.bidder_name"),
                  accessorKey: "name",
                  cell: ({ row }) => (
                    <span className="space-x-1">
                      {row.original.name && row.original.paddle
                        ? `${row.original.paddle} - ${row.original.name}`
                        : row.original.name || row.original.paddle || "-"}
                    </span>
                  ),
                },
                {
                  header: t("YEARLY_AUCTION_LIVE.bid_amount"),
                  accessorKey: "amount",
                  cell: ({ row }) => (
                    <span dir="ltr">
                      {row.original.amount.toLocaleString("en-US")}
                    </span>
                  ),
                },
                // Admin-only column: cancel last bid button next to the latest bid row
                ...(isAdmin
                  ? [
                      {
                        header: "",
                        id: "actions",
                        cell: ({ row }: any) => {
                          // Only show on the first row (latest bid)
                          if (row.index !== 0) return null;

                          const bidsCount = bidders.length;
                          const canCancel = bidsCount > 1;

                          if (!socketAuctionGroupId || bidsCount === 0)
                            return null;

                          return (
                            <div className="flex flex-wrap items-center gap-2 justify-end">
                              {canEditFirstBid ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={openEditFirstBidDialog}
                                >
                                  {t("YEARLY_AUCTION_LIVE.edit_first_bid")}
                                </Button>
                              ) : null}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={requestCancelLastBid}
                                disabled={!canCancel}
                              >
                                {t("YEARLY_AUCTION_LIVE.cancel_last_bid") ||
                                  "إلغاء آخر مزايدة"}
                              </Button>
                            </div>
                          );
                        },
                      } as any,
                    ]
                  : []),
              ]}
              data={bidders}
            />
          </CardContent>
        </Card>
      </div>

      {/* Confirm Cancel Last Bid Modal */}
      <Dialog
        open={showCancelLastBidDialog}
        onOpenChange={setShowCancelLastBidDialog}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t("YEARLY_AUCTION_LIVE.cancel_last_bid") || "إلغاء آخر مزايدة"}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {t("YEARLY_AUCTION_LIVE.confirm_cancel_last_bid") ||
              "هل أنت متأكد من إلغاء آخر مزايدة؟"}
          </p>
          <DialogFooter className="mt-4 flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowCancelLastBidDialog(false)}
            >
              {t("actions.cancel") || "إلغاء"}
            </Button>
            <Button
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={() => {
                if (!socketAuctionGroupId) {
                  toast.warning(t("YEARLY_AUCTION_LIVE.no_active_auction"));
                  setShowCancelLastBidDialog(false);
                  return;
                }
                const hasBids = bidders.length > 0;
                if (!hasBids) {
                  toast.warning(
                    t("YEARLY_AUCTION_LIVE.no_bids_to_cancel") ||
                      "لا توجد مزايدات لإلغائها",
                  );
                  setShowCancelLastBidDialog(false);
                  return;
                }
                cancelLastBid(socketAuctionGroupId);
                toast.info(
                  t("YEARLY_AUCTION_LIVE.cancel_last_bid_sent") ||
                    "تم إرسال طلب إلغاء آخر مزايدة",
                );
                setShowCancelLastBidDialog(false);
              }}
            >
              {t("YEARLY_AUCTION_LIVE.cancel_last_bid") || "إلغاء آخر مزايدة"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit first (only) bid amount */}
      <Dialog
        open={showEditFirstBidDialog}
        onOpenChange={(open) => {
          setShowEditFirstBidDialog(open);
          if (!open) setEditFirstBidAmountDraft("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t("YEARLY_AUCTION_LIVE.edit_first_bid_title")}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {t("YEARLY_AUCTION_LIVE.edit_first_bid_description")}
          </p>
          <div className="space-y-2">
            <Label htmlFor="edit-first-bid-amount">
              {t("YEARLY_AUCTION_LIVE.edit_bid_amount")}
            </Label>
            <Input
              id="edit-first-bid-amount"
              type="text"
              inputMode="decimal"
              value={editFirstBidAmountDraft}
              onChange={(e) => setEditFirstBidAmountDraft(e.target.value)}
              placeholder={t("YEARLY_AUCTION_LIVE.edit_bid_amount_placeholder")}
              dir="ltr"
              className="font-mono"
            />
          </div>
          <DialogFooter className="mt-4 flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setShowEditFirstBidDialog(false);
                setEditFirstBidAmountDraft("");
              }}
            >
              {t("actions.cancel") || "إلغاء"}
            </Button>
            <Button
              className="bg-brand-500 text-white hover:bg-brand-600"
              onClick={() => {
                if (!socketAuctionGroupId) {
                  toast.warning(t("YEARLY_AUCTION_LIVE.no_active_auction"));
                  setShowEditFirstBidDialog(false);
                  return;
                }
                if (bidders.length !== 1) {
                  toast.warning(
                    t("YEARLY_AUCTION_LIVE.edit_first_bid_not_single"),
                  );
                  setShowEditFirstBidDialog(false);
                  return;
                }
                const amount = parseMoneyValue(editFirstBidAmountDraft);
                if (amount == null || amount <= 0) {
                  toast.warning(
                    t("YEARLY_AUCTION_LIVE.edit_first_bid_invalid_amount"),
                  );
                  return;
                }
                const sent = editFirstBid(socketAuctionGroupId, amount);
                if (sent) {
                  toast.info(t("YEARLY_AUCTION_LIVE.edit_first_bid_sent"));
                  setShowEditFirstBidDialog(false);
                  setEditFirstBidAmountDraft("");
                }
              }}
            >
              {t("YEARLY_AUCTION_LIVE.confirm_edit_first_bid")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Withdraw Modal */}
      <Dialog open={showWithdrawDialog} onOpenChange={setShowWithdrawDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("YEARLY_AUCTION_LIVE.withdraw")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {t("YEARLY_AUCTION_LIVE.confirm_withdraw")}
          </p>
          <DialogFooter className="mt-4 flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowWithdrawDialog(false)}
            >
              {t("actions.cancel") || "إلغاء"}
            </Button>
            <Button
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={() => {
                if (!socketAuctionGroupId) return;
                withdraw(socketAuctionGroupId);
                toast.info(t("YEARLY_AUCTION_LIVE.withdraw_sent"));
                setShowWithdrawDialog(false);
              }}
            >
              {t("YEARLY_AUCTION_LIVE.withdraw")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Skip Group Modal */}
      <Dialog
        open={showSkipGroupDialog}
        onOpenChange={setShowSkipGroupDialog}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t("YEARLY_AUCTION_LIVE.confirm_skip_group_title")}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {t("YEARLY_AUCTION_LIVE.confirm_skip_group_body")}
          </p>
          <DialogFooter className="mt-4 flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowSkipGroupDialog(false)}
            >
              {t("actions.cancel") || "إلغاء"}
            </Button>
            <Button
              className="bg-brand-500 text-white hover:bg-brand-600"
              onClick={() => {
                if (!socketAuctionGroupId) return;
                skipGroup(socketAuctionGroupId);
                toast.info(t("YEARLY_AUCTION_LIVE.skip_group_sent"));
                setShowSkipGroupDialog(false);
              }}
            >
              {t("YEARLY_AUCTION_LIVE.skip_group")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Close as Unsold Modal */}
      <Dialog
        open={showCloseUnsoldDialog}
        onOpenChange={setShowCloseUnsoldDialog}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("YEARLY_AUCTION_LIVE.close_unsold")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {t("YEARLY_AUCTION_LIVE.confirm_close_unsold")}
          </p>
          <DialogFooter className="mt-4 flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowCloseUnsoldDialog(false)}
            >
              {t("actions.cancel") || "إلغاء"}
            </Button>
            <Button
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={() => {
                if (!socketAuctionGroupId) return;
                closeAsUnsold(socketAuctionGroupId);
                toast.info(t("YEARLY_AUCTION_LIVE.close_unsold_sent"));
                setShowCloseUnsoldDialog(false);
              }}
            >
              {t("YEARLY_AUCTION_LIVE.close_unsold")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pause auction (reason required) */}
      <Dialog
        open={showPauseDialog}
        onOpenChange={(open) => {
          setShowPauseDialog(open);
          if (!open) setPauseReasonDraft("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t("YEARLY_AUCTION_LIVE.pause_dialog_title")}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {t("YEARLY_AUCTION_LIVE.pause_dialog_body")}
          </p>
          <div className="space-y-2">
            <Label htmlFor="pause-reason">
              {t("YEARLY_AUCTION_LIVE.pause_reason_label")}
            </Label>
            <Textarea
              id="pause-reason"
              value={pauseReasonDraft}
              onChange={(e) => setPauseReasonDraft(e.target.value)}
              placeholder={t("YEARLY_AUCTION_LIVE.pause_reason_placeholder")}
              className="min-h-[100px] resize-y"
              dir="auto"
            />
          </div>
          <DialogFooter className="mt-4 flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setShowPauseDialog(false);
                setPauseReasonDraft("");
              }}
            >
              {t("actions.cancel") || "إلغاء"}
            </Button>
            <Button
              className="bg-amber-700 text-white hover:bg-amber-800"
              onClick={() => {
                const reason = pauseReasonDraft.trim();
                if (!reason) {
                  toast.warning(
                    t("YEARLY_AUCTION_LIVE.pause_reason_required"),
                  );
                  return;
                }
                if (!socketAuctionGroupId) {
                  toast.warning(t("YEARLY_AUCTION_LIVE.no_active_auction"));
                  return;
                }
                const sent = pauseAuction(socketAuctionGroupId, reason);
                if (sent) {
                  toast.info(t("YEARLY_AUCTION_LIVE.pause_sent"));
                  setShowPauseDialog(false);
                  setPauseReasonDraft("");
                } else {
                  toast.error(t("YEARLY_AUCTION_LIVE.pause_not_sent"));
                }
              }}
            >
              {t("YEARLY_AUCTION_LIVE.pause_confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Close as Sold Immediately Modal */}
      <Dialog
        open={showCloseSoldDialog}
        onOpenChange={setShowCloseSoldDialog}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t("YEARLY_AUCTION_LIVE.close_as_sold_immediate")}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {t("YEARLY_AUCTION_LIVE.confirm_close_as_sold")}
          </p>
          <DialogFooter className="mt-4 flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowCloseSoldDialog(false)}
            >
              {t("actions.cancel") || "إلغاء"}
            </Button>
            <Button
              className="bg-brand-500 text-white hover:bg-brand-600"
              onClick={() => {
                console.log(
                  "[CLOSE_AS_SOLD_DEBUG] 2. confirm button clicked",
                  {
                    socketAuctionGroupId,
                    hasWinningBid,
                    hasHarajCountdownStarted,
                  },
                );
                console.log(
                  "[CLOSE_AS_SOLD_DEBUG] 3–5. gate values",
                  {
                    "3_socketAuctionGroupId": socketAuctionGroupId,
                    "4_hasWinningBid": hasWinningBid,
                    "5_hasHarajCountdownStarted": hasHarajCountdownStarted,
                  },
                );
                if (!socketAuctionGroupId) return;
                const sent = closeAsSold(socketAuctionGroupId);
                console.log("[CLOSE_AS_SOLD_DEBUG] closeAsSold returned", {
                  sent,
                });
                if (sent) {
                  toast.info(t("YEARLY_AUCTION_LIVE.close_as_sold_sent"));
                  setShowCloseSoldDialog(false);
                  console.log(
                    "[CLOSE_AS_SOLD_DEBUG] 6. dialog closed after confirm: true",
                  );
                } else {
                  toast.error(
                    t("YEARLY_AUCTION_LIVE.close_as_sold_not_sent"),
                  );
                  console.log(
                    "[CLOSE_AS_SOLD_DEBUG] 6. dialog closed after confirm: false (dialog stays open)",
                  );
                }
              }}
            >
              {t("YEARLY_AUCTION_LIVE.close_as_sold_immediate")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
