// app/hooks/useWishlist.ts
"use client";

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";

interface WishlistItem {
  item: {
    _id: string;
    title: string;
    price: number;
    images: string[];
    slug: string;
    stockQuantity: number;
  };
  addedAt: string;
}

interface UseWishlistReturn {
  // State
  wishlist: WishlistItem[];
  isLoading: boolean;
  isProcessing: string | null; // Track which product is being processed

  // Actions
  addToWishlist: (productId: string) => Promise<boolean>;
  removeFromWishlist: (productId: string) => Promise<boolean>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;
  fetchWishlist: () => Promise<void>;

  // Session status
  isAuthenticated: boolean;
}

export function useWishlist(): UseWishlistReturn {
  const { status } = useSession();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const isAuthenticated = status === "authenticated";

  // Fetch wishlist from API
  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch("/api/user/wishlist", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const data = await response.json();
        setWishlist(data);
      } else {
        setWishlist([]);
      }
    } catch (error) {
      console.error("Failed to fetch wishlist:", error);
      setWishlist([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Check if a product is in wishlist
  const isInWishlist = useCallback(
    (productId: string): boolean => {
      return wishlist.some((item) => item.item._id === productId);
    },
    [wishlist],
  );

  // Add to wishlist with optimistic UI
  const addToWishlist = useCallback(
    async (productId: string): Promise<boolean> => {
      if (!isAuthenticated) {
        // Optional: You could redirect to login here
        // or show a toast notification
        console.warn("User must be logged in to add to wishlist");
        return false;
      }

      // Optimistic update: Add immediately to UI
      const previousWishlist = [...wishlist];
      const optimisticItem: WishlistItem = {
        item: {
          _id: productId,
          title: "", // Will be filled by server response
          price: 0,
          images: [],
          slug: "",
          stockQuantity: 0,
        },
        addedAt: new Date().toISOString(),
      };

      setWishlist((prev) => [...prev, optimisticItem]);
      setIsProcessing(productId);

      try {
        const response = await fetch("/api/user/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId: productId }),
        });

        if (!response.ok) {
          throw new Error("Failed to add to wishlist");
        }

        // Fetch updated wishlist to get complete data
        await fetchWishlist();
        return true;
      } catch (error) {
        // Revert optimistic update on error
        setWishlist(previousWishlist);
        console.error("Add to wishlist failed:", error);

        // Optional: Show error toast
        // toast.error("Failed to add to wishlist");
        return false;
      } finally {
        setIsProcessing(null);
      }
    },
    [isAuthenticated, wishlist, fetchWishlist],
  );

  // Remove from wishlist with optimistic UI
  const removeFromWishlist = useCallback(
    async (productId: string): Promise<boolean> => {
      if (!isAuthenticated) {
        return false;
      }

      // Optimistic update: Remove immediately from UI
      const previousWishlist = [...wishlist];
      setWishlist((prev) => prev.filter((item) => item.item._id !== productId));
      setIsProcessing(productId);

      try {
        const response = await fetch(`/api/user/wishlist?itemId=${productId}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          throw new Error("Failed to remove from wishlist");
        }

        return true;
      } catch (error) {
        // Revert optimistic update on error
        setWishlist(previousWishlist);
        console.error("Remove from wishlist failed:", error);

        // Optional: Show error toast
        // toast.error("Failed to remove from wishlist");
        return false;
      } finally {
        setIsProcessing(null);
      }
    },
    [isAuthenticated, wishlist],
  );

  // Toggle wishlist status (add/remove)
  const toggleWishlist = useCallback(
    async (productId: string): Promise<boolean> => {
      if (!isAuthenticated) {
        // Optional: Show login prompt
        // toast.error("Please login to save items to wishlist");
        return false;
      }

      if (isProcessing === productId) {
        return false; // Prevent double clicks
      }

      if (isInWishlist(productId)) {
        return await removeFromWishlist(productId);
      } else {
        return await addToWishlist(productId);
      }
    },
    [
      isAuthenticated,
      isProcessing,
      isInWishlist,
      addToWishlist,
      removeFromWishlist,
    ],
  );

  return {
    // State
    wishlist,
    isLoading,
    isProcessing,

    // Actions
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    fetchWishlist,

    // Session status
    isAuthenticated,
  };
}
