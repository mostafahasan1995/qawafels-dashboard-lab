import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { request } from "@/CubeFetcher";
import { ParticipatingUser } from "@/components/GroupAuctions/commmen/ParticipatingUsers/types";
import { getPaddleLabel, getPaddleNumber, getPaddleUniqueId } from "@/components/GroupAuctions/commmen/ParticipatingUsers/paddleUtils";

interface PaddleOwnersResponse {
  data: ParticipatingUser[];
  meta?: {
    total?: number;
    per_page?: number;
    current_page?: number;
  };
}

/**
 * Hook to check if a selected user has an active paddle for a group auction.
 * 
 * Uses the `/paddles/with-active` endpoint and checks if the selected user ID
 * exists in the results. This is based on Laravel's AuctionPaddleReservation
 * with status='reserved' logic.
 * 
 * @param groupAuctionId - The group auction ID
 * @param selectedUserId - The selected user ID to check
 * @returns Object with hasActivePaddle (boolean | null), paddleInfo (paddle details), isLoading, and refetch
 */
export function useSelectedUserHasActivePaddle(
  groupAuctionId: string,
  selectedUserId?: string,
) {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["paddles", "active-status", groupAuctionId, selectedUserId],
    queryFn: async () => {
      if (!groupAuctionId) return null;
      
      // Fetch users with active paddles
      const response = await request<PaddleOwnersResponse>(
        `/admin/group-auctions/${groupAuctionId}/paddles/with-active?per_page=100`
      );
      
      return response.data;
    },
    enabled: !!groupAuctionId && !!selectedUserId,
    staleTime: 30000, // Cache for 30 seconds
    refetchOnWindowFocus: false,
  });

  // Check if selected user exists in the active paddles list and get paddle details
  // IMPORTANT: Only consider paddles where active = 1 (or active = true)
  // If active field is 0 or false, the user does NOT have an active paddle
  const paddleInfo = useMemo(() => {
    if (!data?.data || !selectedUserId) return null;
    
    const userPaddle = data.data.find((user) => user.id === selectedUserId);
    if (!userPaddle) return null;
    
    // Check if paddle is active
    // active can be: 1/true (active), 0/false (inactive), or undefined (assume active if not provided)
    const isActive = userPaddle.active === undefined 
      ? true // If active field is not provided, assume active (backward compatibility)
      : userPaddle.active === 1 || userPaddle.active === true;
    
    // If paddle is not active, return null (user doesn't have active paddle)
    if (!isActive) return null;
    
    return {
      paddleLabel: getPaddleLabel(userPaddle),
      paddleNumber: getPaddleNumber(userPaddle),
      paddleUniqueId: getPaddleUniqueId(userPaddle),
      paddleType: userPaddle.paddle_type || "normal",
    };
  }, [data?.data, selectedUserId]);

  const hasActivePaddle = paddleInfo !== null;

  return {
    hasActivePaddle: selectedUserId ? hasActivePaddle : null,
    paddleInfo: selectedUserId ? paddleInfo : null,
    isLoading,
    refetch,
  };
}

