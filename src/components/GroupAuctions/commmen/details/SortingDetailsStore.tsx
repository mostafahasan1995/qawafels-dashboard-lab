import { create } from "zustand";

/* -------------------- TYPES -------------------- */

interface SortGroupState {
  groupId: string | null;
  maxAllowedDay: number | null;
  setGroupDetails: (groupId: string, maxAllowedDay: number) => void;
  updateMaxAllowedDay: (day: number) => void;
  reset: () => void;
}

/* -------------------- STORE -------------------- */

export const useSortGroupStore = create<SortGroupState>((set) => ({
  groupId: null,
  maxAllowedDay: null,

  setGroupDetails: (groupId, maxAllowedDay) =>
    set({
      groupId,
      maxAllowedDay,
    }),

  updateMaxAllowedDay: (day) =>
    set({
      maxAllowedDay: day,
    }),

  reset: () =>
    set({
      groupId: null,
      maxAllowedDay: null,
    }),
}));
