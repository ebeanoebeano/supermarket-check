// app/hooks/useCart.ts
"use client";

import { useState, useCallback } from "react";

type AddToCartOptions = {
  productId: string;
  variantId?: string;
  quantity?: number;
  onSuccess?: () => void;
  onError?: (msg: string) => void;
};

export function useCart() {
  const [isAdding, setIsAdding] = useState(false);

  const addToCart = useCallback(
    async ({
      productId,
      variantId,
      quantity = 1,
      onSuccess,
      onError,
    }: AddToCartOptions): Promise<boolean> => {
      if (isAdding) return false; // prevent double-click spam

      setIsAdding(true);

      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId,
            variantId,
            quantity,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          const message = data.error || "Failed to add to cart";
          onError?.(message);
          console.warn(message);
          return false;
        }

        // Success
        onSuccess?.();

        // Optional: trigger global cart update event
        window.dispatchEvent(
          new CustomEvent("cart-updated", {
            detail: { count: data?.items?.length || 0 },
          }),
        );

        return true;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Network error";
        onError?.(msg);
        console.error("Add to cart failed:", err);
        return false;
      } finally {
        setIsAdding(false);
      }
    },
    [isAdding],
  );

  return {
    addToCart,
    isAdding,
  };
}
