import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { resolveApiBaseUrl, apiRequest } from '../api';

const TOKEN_KEY = "swipe_jwt";
const API_URL_KEY = "swipe_api_base";

export const useAuthStore = create((set, get) => ({
  token: null,
  hasProfile: false,
  apiBaseUrl: "",
  loading: true,

  initialize: async () => {
    // FORCE PURGE ORPHANED IP
    await SecureStore.deleteItemAsync(API_URL_KEY);
    const base = resolveApiBaseUrl("");
    set({ apiBaseUrl: base });

    const t = await SecureStore.getItemAsync(TOKEN_KEY);
    if (t) {
      set({ token: t });
      try {
        const profileData = await apiRequest(base, "/profile", { token: t });
        set({ hasProfile: !!profileData?.role });
      } catch(e) {
        set({ hasProfile: false });
      }
    }
    set({ loading: false });
  },

  login: async (newToken) => {
    await SecureStore.setItemAsync(TOKEN_KEY, newToken);
    set({ token: newToken });
    try {
      const profileData = await apiRequest(get().apiBaseUrl, "/profile", { token: newToken });
      set({ hasProfile: !!profileData?.role });
    } catch(e) {
      set({ hasProfile: false });
    }
  },

  completeOnboarding: () => set({ hasProfile: true }),

  logout: async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    set({ token: null, hasProfile: false });
  },

  saveApiBase: async (url) => {
    set({ apiBaseUrl: resolveApiBaseUrl(url) });
  }
}));
