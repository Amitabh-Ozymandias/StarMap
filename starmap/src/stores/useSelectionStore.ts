import { create } from "zustand";
import type { CelestialBody } from "../types/celestial";

interface SelectionState {
  selectedStar: CelestialBody | null;
  hoveredStarId: string | null;
  select: (star: CelestialBody) => void;
  deselect: () => void;
  setHovered: (id: string | null) => void;
}

export const useSelectionStore = create<SelectionState>((set) => ({
  selectedStar: null,
  hoveredStarId: null,
  select: (star) => set({ selectedStar: star }),
  deselect: () => set({ selectedStar: null }),
  setHovered: (id) => set({ hoveredStarId: id }),
}));
