export interface YearlyBidder {
  id?: string | number;
  name?: string;
  paddleNumber?: number | string;
  paddle?: number | string;
}

export interface YearlyAuctionGroupStateBid {
  amount?: number;
  userId?: string;
  bidderName?: string;
  name?: string;
  timestamp?: string;
  paddleNumber?: number | string;
  paddle?: number | string;
}

export interface YearlyAuctionGroupStatePayload {
  groupAuctionId?: string;
  auctionGroupId?: string;
  auction_group_id?: string;
  status?: string;
  state?: string;
  currentPrice?: number;
  current_price?: number;
  lastPrice?: number;
  last_price?: number;
  highestBidder?: YearlyBidder | null;
  highest_bidder?: YearlyBidder | null;
  closeAtMs?: number | null;
  close_at_ms?: number | null;
  closeAt?: number | null;
  close_at?: number | null;
  endTimeMs?: number | null;
  end_time_ms?: number | null;
  endTime?: number | null;
  end_time?: number | null;
  timerEndMs?: number | null;
  timer_end_ms?: number | null;
  timerEnd?: number | null;
  timer_end?: number | null;
  timerRemaining?: string | null;
  timer_remaining?: string | null;
  marketEntryPrice?: number | null;
  market_entry_price?: number | null;
  startingPrice?: number;
  starting_price?: number;
  reserveTriggered?: boolean | null;
  reserve_triggered?: boolean | null;
  bids?: YearlyAuctionGroupStateBid[];
  /** When true, bidding is frozen until resume */
  paused?: boolean;
  pauseReason?: string | null;
  pause_reason?: string | null;
}

/** Server → client: auction was paused (optional if state carries `paused` instead) */
export interface YearlyAuctionGroupPausedSocketPayload {
  auctionGroupId?: string;
  auction_group_id?: string;
  reason?: string;
  message?: string;
  pauseReason?: string;
  pause_reason?: string;
}

/** Server → client: auction was resumed (optional if state clears `paused` instead) */
export interface YearlyAuctionGroupResumedSocketPayload {
  auctionGroupId?: string;
  auction_group_id?: string;
  status?: string;
  state?: string;
}

export interface YearlyAuctionGroupStartedPayload {
  groupAuctionId?: string;
  auctionGroupId?: string;
  auction_group_id?: string;
  auctionGroup?: { id?: string };
  snapshot?: YearlyAuctionGroupStatePayload;
}

export interface YearlyBidCreatedPayload {
  groupAuctionId?: string;
  auctionGroupId?: string;
  auction_group_id?: string;
  amount?: number;
  bidder?: YearlyBidder;
  timestamp?: string;
  closeAtMs?: number | null;
}

export interface YearlyAuctionGroupReserveTriggeredPayload {
  groupAuctionId?: string;
  auctionGroupId?: string;
  auction_group_id?: string;
  closeAtMs?: number;
  close_at_ms?: number;
}

export interface YearlyAuctionGroupClosedPayload {
  groupAuctionId?: string;
  auctionGroupId?: string;
  auction_group_id?: string;
  /** Client-added: ID of the auction group that just closed */
  closedAuctionGroupId?: string;
  nextAuctionGroupId?: string;
  next_auction_group_id?: string;
  finalPrice?: number;
  final_price?: number;
  winnerId?: string | null;
  reason?: string;
  highestBidder?: YearlyBidder | null;
  highest_bidder?: YearlyBidder | null;
  /** Winner user details (id, name, phone, paddle_number) when backend sends them */
  winnerUser?: {
    id: string;
    name: string;
    phone?: string;
    paddle_number?: string;
  } | null;
  winner_user?: {
    id: string;
    name: string;
    phone?: string;
    paddle_number?: string;
  } | null;
  /** Winner object from socket (name, paddle_number) */
  winner?: {
    id?: string;
    name?: string;
    paddle_number?: string;
  } | null;
  winner_paddle_number?: string;
  /** Server may send authoritative row status after close (e.g. skipped, unsold) */
  status?: string;
  auction_group_status?: string;
}

export interface YearlySocketErrorPayload {
  code?: string;
  message?: string;
}

export interface YearlyBidRejectedPayload {
  auctionGroupId?: string;
  auction_group_id?: string;
  amount?: number;
  reason?: string;
  message?: string;
}

export interface YearlyServerToClientEvents {
  "auction_group:started": (payload: YearlyAuctionGroupStartedPayload) => void;
  "auction_group:state": (payload: YearlyAuctionGroupStatePayload) => void;
  "bid:created": (payload: YearlyBidCreatedPayload) => void;
  "bid:rejected": (payload: YearlyBidRejectedPayload) => void;
  "auction_group:reserveTriggered": (
    payload: YearlyAuctionGroupReserveTriggeredPayload,
  ) => void;
  "auction_group:closed": (payload: YearlyAuctionGroupClosedPayload) => void;
  "auction_group:rebid_requested": (payload: YearlyRebidRequestedPayload) => void;
  "auction_group:paused": (payload: YearlyAuctionGroupPausedSocketPayload) => void;
  "auction_group:resumed": (payload: YearlyAuctionGroupResumedSocketPayload) => void;
  "group_auction:announcement": (payload: {
    groupAuctionId?: string;
    message: string | null;
    title?: string | null;
    level?: "info" | "warning" | "danger" | "error" | "success";
    timestamp?: string;
    fromAdminId?: string | null;
    clear?: boolean;
  }) => void;
  error: (payload: YearlySocketErrorPayload) => void;
}

export interface YearlyClientToServerEvents {
  "group_auction:join": (payload: { groupAuctionId: string }) => void;
  "auction_group:join": (payload: { auctionGroupId: string }) => void;
  "bid:place": (payload: {
    auctionGroupId: string;
    amount: number;
    onBehalfOfUserId?: string;
  }) => void;
  "group_auction:leave"?: (payload: { groupAuctionId: string }) => void;
  "auction_group:leave"?: (payload: { auctionGroupId: string }) => void;
  "auction_group:enterMarket": (payload: {
    auctionGroupId: string;
    userRole?: string;
  }) => void;
  "auction_group:withdraw": (payload: {
    auctionGroupId: string;
    userRole?: string;
  }) => void;
  "auction_group:closeAsUnsold": (payload: {
    auctionGroupId: string;
    userRole?: string;
  }) => void;
  /** Mark the current live auction group as skipped (terminal for this round; reopen via rebid later) */
  "auction_group:closeAsSkipped": (payload: {
    auctionGroupId: string;
    userRole?: string;
  }) => void;
  "auction_group:closeAsSold": (payload: {
    auctionGroupId: string;
    userRole?: string;
  }) => void;
  "group_auction:admin_announcement": (payload: {
    groupAuctionId: string;
    message: string;
    level?: string;
    title?: string;
    userRole?: string;
  }) => void;
  "auction_group:cancelLastBid": (payload: { auctionGroupId: string }) => void;
  "auction_group:editFirstBid": (payload: {
    auctionGroupId: string;
    amount: number;
  }) => void;
  "auction_group:restartHaraj3": (payload: { auctionGroupId: string }) => void;
  "auction_group:request_rebid": (payload: {
    auctionGroupId: string;
  }) => void;
  "auction_group:pause": (payload: {
    auctionGroupId: string;
    reason: string;
    userRole?: string;
  }) => void;
  "auction_group:resume": (payload: {
    auctionGroupId: string;
    userRole?: string;
  }) => void;
}

export interface YearlyRebidRequestedPayload {
  auctionGroupId?: string;
  auction_group_id?: string;
  success?: boolean;
  message?: string;
}
