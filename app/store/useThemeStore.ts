"use client";

import { create } from "zustand";

type ThemeStore = {
  darkMode: boolean;
  toggleTheme: () => void;
  setDarkMode: (value: boolean) => void;
};

export const useThemeStore = create<ThemeStore>((set) => ({
  // Initialize as false; the Provider will sync it on mount
  darkMode: false,
  toggleTheme: () => set((state) => ({ darkMode: !state.darkMode })),
  setDarkMode: (value) => set({ darkMode: value }),
}));
