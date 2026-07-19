import { create } from "zustand";

interface CameraState {
  flyTarget: [number, number, number] | null;
  isFlyingTo: boolean;
  flyTo: (target: [number, number, number]) => void;
  clearFlyTarget: () => void;
}

export const useCameraStore = create<CameraState>((set) => ({
  flyTarget: null,
  isFlyingTo: false,
  flyTo: (target) => set({ flyTarget: target, isFlyingTo: true }),
  clearFlyTarget: () => set({ flyTarget: null, isFlyingTo: false }),
}));
