/**
 * Paddle utility functions for consistent paddle display and access
 * Supports both old (paddle_unique_id) and new (paddle_number) backend formats
 */

interface UserWithPaddle {
  id?: string;
  // Backend now sends paddle_number as a string like "AP0001"
  // Keep type flexible but treat it as an identifier, not a numeric value.
  paddle_number?: number | string | null;
  paddleNumber?: number | string | null;
  paddleNumberRaw?: number | string | null;
  // Optional preformatted label from backend (e.g. "AP0001" or with prefix)
  paddle_label?: string | null;
  paddle_unique_id?: string | null;
  paddleUniqueId?: string | null;
  unique_id?: string | null;
  created_by?: 'admin' | 'user' | string | null;
  createdBy?: 'admin' | 'user' | string | null;
  subscription?: {
    paddle_number?: number | string | null;
    unique_id?: string | null;
    created_by?: 'admin' | 'user' | string | null;
  };
  name?: string;
  full_name?: string;
}

/**
 * Get paddle number from user object (supports multiple field names).
 * NOTE: We return a number only when the value is purely numeric.
 * For alphanumeric IDs like "AP0001" we return null here and let
 * getPaddleLabel() handle them as string labels instead.
 */
export function getPaddleNumber(user: UserWithPaddle | null | undefined): number | null {
  if (!user) return null;

  // Check all possible locations for paddle_number
  const candidates = [
    user.paddle_number,
    user.paddleNumber,
    user.paddleNumberRaw,
    user.subscription?.paddle_number,
  ];

  for (const candidate of candidates) {
    if (candidate === null || candidate === undefined || candidate === '') {
      continue;
    }
    // If it's already a number, return it as-is
    if (typeof candidate === 'number') {
      return Number.isFinite(candidate) ? candidate : null;
    }
    // If it's a string, only treat it as a number if it's purely digits
    if (typeof candidate === 'string') {
      const trimmed = candidate.trim();
      if (/^\d+$/.test(trimmed)) {
        const parsed = Number(trimmed);
        return Number.isFinite(parsed) ? parsed : null;
      }
      // Strings like "AP0001" are handled by getPaddleLabel, not here
    }
  }

  return null;
}

/**
 * Get paddle unique_id from user object (supports multiple field names)
 * Returns the first truthy unique_id found, or null
 */
export function getPaddleUniqueId(user: UserWithPaddle | null | undefined): string | null {
  if (!user) return null;

  const candidates = [
    user.paddle_label, // explicit label from backend takes precedence as a unique-ish id
    user.paddle_unique_id,
    user.paddleUniqueId,
    user.unique_id,
    user.subscription?.unique_id,
  ];

  for (const candidate of candidates) {
    if (candidate && String(candidate).trim() !== '') {
      return String(candidate);
    }
  }

  return null;
}

/**
 * Get created_by value from user object (supports multiple field names)
 */
function getCreatedBy(user: UserWithPaddle | null | undefined): 'admin' | 'user' | string | null {
  if (!user) return null;

  return (
    user.created_by ||
    user.createdBy ||
    user.subscription?.created_by ||
    null
  );
}

export function getPaddleLabel(user: UserWithPaddle | null | undefined): string {
  if (!user) return '';

  // Highest priority: formatted paddle_number coming from AuctionPaddleOwnerResource
  // Example: "A-0001" / "U-0003". Treat this as the final display label.
  if (user.paddle_number != null && String(user.paddle_number).trim() !== '') {
    return String(user.paddle_number).trim();
  }

  // Backward compatibility: explicit paddle_label from older resources
  if (user.paddle_label && String(user.paddle_label).trim() !== '') {
    return String(user.paddle_label).trim();
  }

  const paddleNumber = getPaddleNumber(user);
  const paddleUniqueId = getPaddleUniqueId(user);

  // If paddle_number exists, format with prefix
  if (paddleNumber !== null) {
    const createdBy = getCreatedBy(user);
    const prefix = createdBy === 'admin' ? 'A-' : 'U-';
    return `${prefix}${paddleNumber}`;
  }

  // Fallback to paddle_unique_id
  if (paddleUniqueId) {
    return paddleUniqueId;
  }

  return '';
}

/**
 * Format paddle number for display. If value already has A- or U- prefix, return as-is.
 * Otherwise add A- prefix (for admin-created paddles) to avoid double-prefixing (e.g. A-A-2).
 */
export function formatPaddleLabelForDisplay(
  value: string | number | null | undefined,
  prefix: 'A-' | 'U-' = 'A-'
): string {
  if (value == null || String(value).trim() === '') return '';
  const str = String(value).trim();
  if (str.startsWith('A-') || str.startsWith('U-')) return str;
  return `${prefix}${str}`;
}

/**
 * Get user display name (supports multiple field names)
 */
export function getUserDisplayName(user: UserWithPaddle | null | undefined): string {
  if (!user) return '';

  return user.name || user.full_name || '';
}

