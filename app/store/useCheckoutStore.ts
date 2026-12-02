import { create } from "zustand";

interface CheckoutState {
  shippingAddressId: string | null;
  paymentMethod: "card" | "transfer" | "saved_card";
  selectedCardToken: string | null;
  isProcessing: boolean;
  error: string | null;

  // Actions
  setShipping: (id: string) => void;
  setPayment: (
    method: "card" | "transfer" | "saved_card",
    token?: string,
  ) => void;
  setProcessing: (loading: boolean, error?: string | null) => void;
  resetCheckout: () => void;
}

export const useCheckoutStore = create<CheckoutState>((set) => ({
  shippingAddressId: null,
  paymentMethod: "card",
  selectedCardToken: null,
  isProcessing: false,
  error: null,

  setShipping: (id) => set({ shippingAddressId: id }),
  setPayment: (method, token) =>
    set({
      paymentMethod: method,
      selectedCardToken: token || null,
    }),
  setProcessing: (loading, error = null) =>
    set({ isProcessing: loading, error }),
  resetCheckout: () =>
    set({
      shippingAddressId: null,
      paymentMethod: "card",
      selectedCardToken: null,
      isProcessing: false,
      error: null,
    }),
}));
