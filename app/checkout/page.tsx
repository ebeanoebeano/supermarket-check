// app/checkout/page.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Check,
  ChevronRight,
  CreditCard,
  Loader2,
  ShoppingCart,
  Truck,
} from "lucide-react";
import Image from "next/image";
import useScrollToTop from "../hooks/useScrollToTop";

export default function CheckoutPage() {
  useScrollToTop();
  const { data: session, status } = useSession();
  const isLoggedIn = status === "authenticated";
  const router = useRouter();

  const [step, setStep] = useState(1); // 1: Info, 3: Payment (skipping shipping for now)

  // Addresses
  const [addresses, setAddresses] = useState<any[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [addressesError, setAddressesError] = useState<string | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );

  // Cart
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState<string | null>(null);

  // New address form
  const [newAddress, setNewAddress] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Nigeria",
    type: "home",
    saveForFuture: isLoggedIn,
  });

  const [useNewAddress, setUseNewAddress] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Monnify SDK
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://sdk.monnify.com/plugin/monnify.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) document.body.removeChild(script);
    };
  }, []);

  // Fetch cart items
  useEffect(() => {
    const fetchCart = async () => {
      try {
        setCartLoading(true);
        setCartError(null);

        const res = await fetch("/api/cart", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!res.ok) {
          if (res.status === 401) {
            router.push("/auth/login?redirect=/checkout");
            return;
          }
          throw new Error("Failed to load cart");
        }

        const data = await res.json();
        const items = data?.items || [];

        setCartItems(items);

        if (items.length === 0) {
          setCartError(
            "Your cart is empty. Please add items before proceeding to checkout.",
          );
        }
      } catch (err: any) {
        setCartError(err.message || "Could not load your cart");
        console.error("Cart fetch error:", err);
      } finally {
        setCartLoading(false);
      }
    };

    fetchCart();
  }, [router]);

  // Fetch saved addresses (only for logged-in users)
  useEffect(() => {
    if (!isLoggedIn) {
      setAddressesLoading(false);
      setUseNewAddress(true);
      return;
    }

    const fetchAddresses = async () => {
      try {
        setAddressesLoading(true);
        setAddressesError(null);

        const res = await fetch("/api/user/addresses", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) throw new Error("Failed to load addresses");

        const data = await res.json();
        console.log(data);

        setAddresses(data || []);

        const defaultAddr = data.find((a: any) => a.isDefault);
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr._id);
          setUseNewAddress(false);
        }
      } catch (err: any) {
        setAddressesError(err.message || "Could not load saved addresses");
      } finally {
        setAddressesLoading(false);
      }
    };

    fetchAddresses();
  }, [isLoggedIn]);

  // Calculate totals from real cart
  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.priceAtAdd || 0) * (item.quantity || 1),
    0,
  );
  const shipping: number = 0; // customize later (free, flat, or calculated)
  const total = subtotal + shipping;

  const handleSelectAddress = (id: string) => {
    setSelectedAddressId(id);
    setUseNewAddress(false);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value, type, checked } = e.target as any;
    setNewAddress((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveNewAddress = async () => {
    if (!isLoggedIn || !newAddress.saveForFuture) return;

    try {
      const res = await fetch("/api/user/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAddress),
      });

      if (!res.ok) throw new Error("Failed to save address");

      const updatedAddresses = await res.json();
      setAddresses(updatedAddresses);

      const newOne = updatedAddresses[updatedAddresses.length - 1];
      setSelectedAddressId(newOne._id);
      setUseNewAddress(false);
    } catch (err: any) {
      setError(`Could not save this address: ${err}`);
    }
  };

  const proceedToPayment = async () => {
    setError(null);
    setLoading(true);

    let shippingAddress: any;

    if (useNewAddress) {
      shippingAddress = newAddress;
      if (
        !shippingAddress.fullName ||
        !shippingAddress.phone ||
        !shippingAddress.addressLine1
      ) {
        setError("Please complete all required address fields");
        setLoading(false);
        return;
      }
      if (isLoggedIn && newAddress.saveForFuture) await saveNewAddress();
    } else {
      shippingAddress = addresses.find((a) => a._id === selectedAddressId);
      if (!shippingAddress) {
        setError("Please select a shipping address");
        setLoading(false);
        return;
      }
    }

    try {
      const initRes = await fetch("/api/payments/monnify/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: total,
          currencyCode: "NGN",
          reference: `order_${Date.now()}`,
          customerEmail: session?.user?.email || "guest@example.com",
          customerName: shippingAddress.fullName,
          customerMobileNumber: shippingAddress.phone,
          paymentMethods: ["CARD", "BANK_TRANSFER", "USSD", "DIRECT_DEBIT"],
        }),
      });

      if (!initRes.ok) throw new Error("Payment initialization failed");

      const { checkoutUrl } = await initRes.json();

      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        setError("No checkout URL received from Monnify");
      }
    } catch (err: any) {
      setError(err.message || "Failed to start payment process");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    setError(null);

    if (step === 1) {
      if (useNewAddress) {
        if (
          !newAddress.fullName ||
          !newAddress.phone ||
          !newAddress.addressLine1
        ) {
          setError("Full name, phone and address line 1 are required");
          return;
        }
      } else if (!selectedAddressId) {
        setError("Please select a shipping address");
        return;
      }
      setStep(3); // Skip shipping step for now
    }
  };

  // ────────────────────────────────────────────────
  // Loading / Empty / Error States
  // ────────────────────────────────────────────────
  if (cartLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
            Loading your cart...
          </p>
        </div>
      </div>
    );
  }

  if (cartError || cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
        <div className="text-center max-w-md">
          <ShoppingCart className="h-20 w-20 text-gray-400 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
            Your cart is empty
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            {cartError ||
              "Looks like you haven't added anything to your cart yet."}
          </p>
          <button
            onClick={() => router.push("/")}
            className="px-8 py-4 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition shadow-md"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-10">
          <div className="flex justify-between items-center max-w-md mx-auto">
            {["Information", "Payment"].map((label, idx) => (
              <div key={label} className="flex-1 text-center">
                <div
                  className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
                    step > idx + 1
                      ? "bg-green-500 border-green-500 text-white"
                      : step === idx + 1
                        ? "bg-primary border-primary text-white"
                        : "bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {step > idx + 1 ? <Check size={20} /> : idx + 1}
                </div>
                <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left: Address & Payment */}
          <div className="lg:col-span-3 space-y-8">
            {step === 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
                  Contact & Shipping Information
                </h2>

                {(error || addressesError) && (
                  <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded mb-6">
                    {error || addressesError}
                  </div>
                )}

                {addressesLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-3 text-gray-600 dark:text-gray-400">
                      Loading saved addresses...
                    </span>
                  </div>
                ) : isLoggedIn && addresses.length > 0 && !useNewAddress ? (
                  <div className="space-y-4 mb-8">
                    <h3 className="font-semibold text-lg">
                      Select Saved Address
                    </h3>
                    {addresses.map((addr: any) => (
                      <div
                        key={addr._id}
                        onClick={() => handleSelectAddress(addr._id)}
                        className={`p-5 border rounded-xl cursor-pointer transition-all hover:shadow-sm ${
                          selectedAddressId === addr._id
                            ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                            : "border-gray-200 dark:border-gray-700 hover:border-primary/40"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <p className="font-medium">{addr.fullName}</p>
                            <p className="text-sm mt-1 text-gray-600 dark:text-gray-400">
                              {addr.phone} • {addr.addressLine1}, {addr.city},{" "}
                              {addr.state}
                              {addr.postalCode && ` ${addr.postalCode}`}
                            </p>
                            {addr.isDefault && (
                              <span className="inline-block mt-2 text-xs px-2.5 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-full">
                                Default
                              </span>
                            )}
                          </div>
                          {selectedAddressId === addr._id && (
                            <Check
                              className="text-primary flex-shrink-0 mt-1"
                              size={20}
                            />
                          )}
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => setUseNewAddress(true)}
                      className="text-primary hover:underline font-medium text-sm mt-2"
                    >
                      + Add a new address
                    </button>
                  </div>
                ) : (
                  <form className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-1.5">
                          Full Name *
                        </label>
                        <input
                          name="fullName"
                          value={newAddress.fullName}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          name="phone"
                          value={newAddress.phone}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Address Line 1 *
                      </label>
                      <input
                        name="addressLine1"
                        value={newAddress.addressLine1}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-1.5">
                          City
                        </label>
                        <input
                          name="city"
                          value={newAddress.city}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1.5">
                          State *
                        </label>
                        <select
                          name="state"
                          value={newAddress.state}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition"
                          required
                        >
                          <option value="">Select state</option>
                          <option value="Abia">Abia</option>
                          <option value="Adamawa">Adamawa</option>
                          <option value="Akwa Ibom">Akwa Ibom</option>
                          <option value="Anambra">Anambra</option>
                          <option value="Bauchi">Bauchi</option>
                          <option value="Bayelsa">Bayelsa</option>
                          <option value="Benue">Benue</option>
                          <option value="Borno">Borno</option>
                          <option value="Cross River">Cross River</option>
                          <option value="Delta">Delta</option>
                          <option value="Ebonyi">Ebonyi</option>
                          <option value="Edo">Edo</option>
                          <option value="Ekiti">Ekiti</option>
                          <option value="Enugu">Enugu</option>
                          <option value="FCT">Federal Capital Territory</option>
                          <option value="Gombe">Gombe</option>
                          <option value="Imo">Imo</option>
                          <option value="Jigawa">Jigawa</option>
                          <option value="Kaduna">Kaduna</option>
                          <option value="Kano">Kano</option>
                          <option value="Katsina">Katsina</option>
                          <option value="Kebbi">Kebbi</option>
                          <option value="Kogi">Kogi</option>
                          <option value="Kwara">Kwara</option>
                          <option value="Lagos">Lagos</option>
                          <option value="Nasarawa">Nasarawa</option>
                          <option value="Niger">Niger</option>
                          <option value="Ogun">Ogun</option>
                          <option value="Ondo">Ondo</option>
                          <option value="Osun">Osun</option>
                          <option value="Oyo">Oyo</option>
                          <option value="Plateau">Plateau</option>
                          <option value="Rivers">Rivers</option>
                          <option value="Sokoto">Sokoto</option>
                          <option value="Taraba">Taraba</option>
                          <option value="Yobe">Yobe</option>
                          <option value="Zamfara">Zamfara</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1.5">
                          Postal Code
                        </label>
                        <input
                          name="postalCode"
                          value={newAddress.postalCode}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition"
                        />
                      </div>
                    </div>

                    {isLoggedIn && (
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          name="saveForFuture"
                          checked={newAddress.saveForFuture}
                          onChange={handleInputChange}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Save this address for future orders
                        </span>
                      </label>
                    )}

                    {isLoggedIn && addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setUseNewAddress(false)}
                        className="text-primary hover:underline text-sm mt-2 block"
                      >
                        ← Use a saved address instead
                      </button>
                    )}
                  </form>
                )}

                <div className="mt-10 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <button
                    onClick={() => router.push("/")}
                    className="w-full sm:w-auto flex-1 py-3 border-2 border-gray-300 dark:border-gray-600 
               text-gray-700 dark:text-gray-300 font-medium rounded-xl 
               hover:bg-gray-50 dark:hover:bg-gray-800 transition 
               disabled:opacity-50"
                  >
                    Back Home
                  </button>

                  <button
                    onClick={nextStep}
                    disabled={loading || addressesLoading}
                    className="w-full sm:w-auto flex-1 px-8 py-3 bg-primary text-white font-medium 
               rounded-xl hover:bg-primary/90 transition 
               flex items-center justify-center gap-2 
               disabled:opacity-60 disabled:cursor-not-allowed 
               shadow-md hover:shadow-lg"
                  >
                    Continue to Payment
                    <ChevronRight size={18} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
                  Payment Method
                </h2>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="bg-blue-100 dark:bg-blue-950 p-3 rounded-full">
                      <CreditCard
                        className="text-blue-600 dark:text-blue-400"
                        size={28}
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">
                        Pay with Monnify
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Secure payments via Card, Bank Transfer, USSD & more
                      </p>
                    </div>
                  </div>

                  {error && (
                    <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-6">
                      {error}
                    </div>
                  )}

                  <button
                    onClick={proceedToPayment}
                    disabled={loading}
                    className="w-full py-5 bg-gradient-to-r from-primary via-blue-600 to-primary text-white font-bold rounded-xl hover:shadow-xl hover:shadow-primary/20 transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed text-lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Pay ₦{total.toLocaleString()}
                        <Truck size={20} />
                      </>
                    )}
                  </button>

                  <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-5">
                    Secured by Monnify • PCI DSS Compliant • Encrypted
                  </p>
                </div>

                <div className="mt-8 flex justify-between items-center">
                  <button
                    onClick={() => setStep(1)}
                    className="px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                  >
                    Back to Information
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 sticky top-8 shadow-sm">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <ShoppingCart size={20} />
                Order Summary
              </h3>

              <div className="space-y-5 mb-6">
                {cartItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex gap-4 pb-4 border-b border-gray-200 dark:border-gray-700 last:border-b-0 last:pb-0"
                  >
                    <div className="relative w-20 h-20 rounded-md overflow-hidden bg-gray-100 dark:bg-gray-700 flex-shrink-0">
                      {item.imageAtAdd ? (
                        <Image
                          src={item.imageAtAdd}
                          alt={item.nameAtAdd || "Product image"}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium line-clamp-2">
                        {item.nameAtAdd || "Unnamed Product"}
                      </p>
                      {item.variantNameAtAdd && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          Variant: {item.variantNameAtAdd}
                        </p>
                      )}
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Qty: {item.quantity || 1}
                      </p>
                    </div>

                    <div className="text-right font-semibold whitespace-nowrap">
                      ₦
                      {(
                        (item.priceAtAdd || 0) * (item.quantity || 1)
                      ).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>₦{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Shipping</span>
                  <span
                    className={
                      shipping === 0 ? "text-green-600 dark:text-green-400" : ""
                    }
                  >
                    {shipping === 0 ? "Free" : `₦${shipping.toLocaleString()}`}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-3 border-t border-gray-200 dark:border-gray-700">
                  <span>Total</span>
                  <span className="text-primary text-xl">
                    ₦{total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
