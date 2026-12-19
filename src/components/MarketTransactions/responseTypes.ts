import type { Transactions } from "./types";
import type { Meta } from "@/components/common/Pagination/types";

export interface MarketTransactionsStatistics {
  paid: string;
  remaining: string;
  total: string;
  commission: string;
  tax: string;
}

export interface MarketTransactionsListResponse {
  data: {
    statistics: MarketTransactionsStatistics;
    data: {
      data: Transactions[];
      links: {
        first: string | null;
        last: string | null;
        prev: string | null;
        next: string | null;
      };
      meta: Meta;
    };
  };
}
