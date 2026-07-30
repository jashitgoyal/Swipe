import { create } from 'zustand';

export const useOnboardingStore = create((set) => ({
  currentStep: 1,
  data: {},
  setStep: (step) => set({ currentStep: step }),
  updateData: (patch) => set((state) => ({ data: { ...state.data, ...patch } })),
  reset: () => set({ currentStep: 1, data: {} }),
}));
