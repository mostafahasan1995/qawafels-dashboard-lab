import type { QueryClient } from "@tanstack/react-query";

/** Yearly auction allows add/import/sort while upcoming or live (not ended). */
export function canManageGroupAuctionAnimals(
  auctionState: string | undefined,
): boolean {
  return auctionState === "upcoming" || auctionState === "live";
}

/** Invalidate caches after creating/updating a single auction. */
export function invalidateAfterSingleAuctionMutate(
  queryClient: QueryClient,
  groupAuctionId?: string | null,
) {
  const tasks: Promise<unknown>[] = [
    queryClient.invalidateQueries({ queryKey: ["auctions"] }),
    queryClient.invalidateQueries({ queryKey: ["auctions", "single"] }),
  ];
  if (groupAuctionId) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: ["auctions", groupAuctionId],
      }),
    );
  }
  return Promise.all(tasks);
}

/** Invalidate caches after auction-group manage (new room, assign, edit). */
export function invalidateAfterAuctionGroupMutate(
  queryClient: QueryClient,
  groupAuctionId?: string | null,
) {
  const tasks: Promise<unknown>[] = [
    queryClient.invalidateQueries({ queryKey: ["groups"] }),
    queryClient.invalidateQueries({ queryKey: ["auctions"] }),
    queryClient.invalidateQueries({ queryKey: ["auctions", "single"] }),
  ];
  if (groupAuctionId) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: ["auctions", groupAuctionId],
      }),
      queryClient.invalidateQueries({
        queryKey: ["groups", groupAuctionId],
      }),
    );
  }
  return Promise.all(tasks);
}

/** After bulk import (singles + rooms). */
export function invalidateAfterGroupAuctionImport(
  queryClient: QueryClient,
  groupAuctionId: string,
) {
  return Promise.all([
    invalidateAfterSingleAuctionMutate(queryClient, groupAuctionId),
    invalidateAfterAuctionGroupMutate(queryClient, groupAuctionId),
  ]);
}
