/**
 * Bidding rules and validation functions
 * Quick-bid tiers mirror Flutter `_availableBidOptions(highestBid)`.
 */

export interface BidValidationResult {
  valid: boolean;
  error?: string;
  minIncrement: number;
  minBid: number;
}

/** Upper bound for highest-bid tier matching (Flutter `kMaxValue`). */
export const BIDDING_MAX_HIGHEST_BID = Number.MAX_SAFE_INTEGER;

/**
 * Quick bid increment options for the current highest bid (last / current auction price).
 * Same branches as Flutter `List<int> _availableBidOptions(int highestBid)`.
 */
export function availableBidOptions(highestBid: number): number[] {
  const h = Math.max(0, Number(highestBid) || 0);

  if (h >= 1_000_000 && h <= BIDDING_MAX_HIGHEST_BID) {
    return [50000, 100000, 200000, 500000];
  }
  if (h >= 100_000 && h <= 1_000_000) {
    return [5000, 10000, 20000];
  }
  if (h >= 10_000 && h <= 100_000) {
    return [1000, 2000, 5000, 10000];
  }
  if (h >= 0 && h <= 1000) {
    return [500, 1000, 2000, 5000];
  }
  return [500, 1000, 2000, 5000];
}

/**
 * Minimum allowed bid increment for the current price tier.
 * Uses the smallest value in `availableBidOptions`, except when
 * `marketEntryPrice < 1000` (legacy rule: floor at 500).
 */
export function getMinIncrement(
  currentPrice: number,
  marketEntryPrice?: number | null,
): number {
  if (
    marketEntryPrice !== undefined &&
    marketEntryPrice !== null &&
    marketEntryPrice < 1000
  ) {
    return 500;
  }

  const opts = availableBidOptions(Math.max(0, currentPrice));
  return Math.min(...opts);
}

/**
 * Quick bid buttons for the UI — same list as Flutter `_availableBidOptions`.
 */
export function getQuickDeltas(
  currentPrice: number,
  _marketEntryPrice?: number | null,
): number[] {
  return availableBidOptions(Math.max(0, currentPrice));
}

/**
 * Validate bid delta (increment amount)
 */
export function validateBidDelta(
  delta: number,
  currentPrice: number,
  marketEntryPrice?: number | null,
): BidValidationResult {
  const minIncrement = getMinIncrement(currentPrice, marketEntryPrice);
  const minBid = currentPrice + minIncrement;

  if (delta < minIncrement) {
    return {
      valid: false,
      error: `Minimum increment is ${minIncrement}`,
      minIncrement,
      minBid,
    };
  }

  return {
    valid: true,
    minIncrement,
    minBid,
  };
}

/**
 * Validate final bid amount
 */
export function validateBidAmount(
  amount: number,
  currentPrice: number,
  marketEntryPrice?: number | null,
): BidValidationResult {
  const minIncrement = getMinIncrement(currentPrice, marketEntryPrice);
  const minBid = currentPrice + minIncrement;

  if (amount <= currentPrice) {
    return {
      valid: false,
      error: `Bid must be higher than current price (${currentPrice})`,
      minIncrement,
      minBid,
    };
  }

  const delta = amount - currentPrice;
  return validateBidDelta(delta, currentPrice, marketEntryPrice);
}
