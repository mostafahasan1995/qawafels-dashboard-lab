import type { AnnualAuction } from "../types";

type AuctionState = AnnualAuction["auction_state"];

type AuctionStateInput = Pick<
  AnnualAuction,
  "auction_start_date" | "auction_end_date"
> & {
  auction_state?: AuctionState | null;
  work_start_time?: string | null;
  work_end_time?: string | null;
};

const STATE_ORDER: Record<AuctionState, number> = {
  upcoming: 0,
  live: 1,
  ended: 2,
};

/**
 * A bare "YYYY-MM-DD" parses as UTC midnight, which lands on the previous
 * calendar day anywhere west of UTC. Read date-only values as a local date so
 * the day the admin picked is the day we compare against.
 */
function parseCalendarDate(raw?: string | Date | null): Date | null {
  if (!raw) return null;
  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? null : raw;
  }
  const value = String(raw).trim();
  if (!value) return null;
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    return new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3]),
    );
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Combines a date with an "HH:mm[:ss]" time-of-day string. With no time given,
 * a date covers the WHOLE day: the start edge is its first moment and the end
 * edge its last. Treating a missing end time as midnight ended an auction
 * before its final day had even begun.
 */
function combineDateAndTime(
  date: Date,
  time: string | null | undefined,
  edge: "start" | "end",
): Date {
  const combined = new Date(date);
  const [hours, minutes, seconds] = String(time ?? "").split(":").map(Number);
  if (time && !Number.isNaN(hours)) {
    combined.setHours(hours, minutes || 0, seconds || 0, 0);
  } else if (edge === "end") {
    combined.setHours(23, 59, 59, 999);
  } else {
    combined.setHours(0, 0, 0, 0);
  }
  return combined;
}

/** The state implied by the start/end dates and daily work times alone. */
function stateFromSchedule(auction: AuctionStateInput): AuctionState {
  const startDate = parseCalendarDate(auction.auction_start_date);
  if (!startDate) return "upcoming";

  const now = new Date();
  const startAt = combineDateAndTime(startDate, auction.work_start_time, "start");
  if (now < startAt) return "upcoming";

  const endDate = parseCalendarDate(auction.auction_end_date);
  if (endDate) {
    const endAt = combineDateAndTime(endDate, auction.work_end_time, "end");
    if (now > endAt) return "ended";
  }

  return "live";
}

/**
 * Derives the auction's displayed status. The backend's `auction_state` does
 * not move to "live" by itself when the start time arrives, so the schedule
 * may push the status forward. It never pulls it back: the backend also ends
 * auctions the dates can't show (no end date, closed early), so an auction it
 * reports as "ended" stays "ended".
 */
export function computeAuctionState(auction: AuctionStateInput): AuctionState {
  const scheduled = stateFromSchedule(auction);
  const reported = auction.auction_state;
  if (!reported || !(reported in STATE_ORDER)) return scheduled;
  return STATE_ORDER[reported] >= STATE_ORDER[scheduled] ? reported : scheduled;
}
