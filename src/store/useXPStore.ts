import { create } from "zustand";

interface XPEvent {
  id: string;
  targetName: string;
  xpGained: number;
  leveledUp: boolean;
  newLevel?: number;
}

interface XPStore {
  events: XPEvent[];
  addXPEvent: (event: Omit<XPEvent, "id">) => void;
  removeXPEvent: (id: string) => void;
  clearAll: () => void;
}

export const useXPStore = create<XPStore>((set) => ({
  events: [],
  addXPEvent: (event) =>
    set((state) => ({
      events: [
        ...state.events,
        { ...event, id: Math.random().toString(36).slice(2) },
      ],
    })),
  removeXPEvent: (id) =>
    set((state) => ({
      events: state.events.filter((e) => e.id !== id),
    })),
  clearAll: () => set({ events: [] }),
}));
