import { create } from "zustand";

interface ItemFilters {
  searchQuery: string;
  category: string | null; // Category ObjectId
  priceRange: [number, number];
  sortBy: "createdAt" | "price" | "averageRating";
  viewMode: "grid" | "list";
}

interface ItemState extends ItemFilters {
  setFilters: (updates: Partial<ItemFilters>) => void;
  resetFilters: () => void;
}

export const useItemStore = create<ItemState>((set) => ({
  searchQuery: "",
  category: null,
  priceRange: [0, 2000000], // Default max 2M Naira
  sortBy: "createdAt",
  viewMode: "grid",

  setFilters: (updates) => set((state) => ({ ...state, ...updates })),
  resetFilters: () =>
    set({
      searchQuery: "",
      category: null,
      priceRange: [0, 2000000],
      sortBy: "createdAt",
    }),
}));
