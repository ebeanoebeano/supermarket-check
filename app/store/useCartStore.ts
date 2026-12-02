import { create } from "zustand";
import { persist } from "zustand/middleware";

// Aligned with your ICartItem model
interface CartStoreItem {
  product: string; // ObjectId
  variant?: string; // Variant ObjectId
  quantity: number;
  priceAtAdd: number;
  nameAtAdd: string;
  variantNameAtAdd?: string;
  imageAtAdd?: string;
  skuAtAdd?: string;
}

interface CartState {
  items: CartStoreItem[];
  addItem: (newItem: CartStoreItem) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    variantId?: string,
  ) => void;
  clearCart: () => void;
  getCartTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (newItem) => {
        const items = get().items;
        const existingIndex = items.findIndex(
          (i) => i.product === newItem.product && i.variant === newItem.variant,
        );

        if (existingIndex > -1) {
          const updatedItems = [...items];
          updatedItems[existingIndex].quantity += newItem.quantity;
          set({ items: updatedItems });
        } else {
          set({ items: [...items, newItem] });
        }
      },
      removeItem: (productId, variantId) =>
        set({
          items: get().items.filter(
            (i) => !(i.product === productId && i.variant === variantId),
          ),
        }),
      updateQuantity: (productId, quantity, variantId) =>
        set({
          items: get().items.map((i) =>
            i.product === productId && i.variant === variantId
              ? { ...i, quantity }
              : i,
          ),
        }),
      clearCart: () => set({ items: [] }),
      getCartTotal: () =>
        get().items.reduce((acc, i) => acc + i.priceAtAdd * i.quantity, 0),
    }),
    { name: "cart-storage" },
  ),
);
