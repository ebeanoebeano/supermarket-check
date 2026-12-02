// app/profile/page.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin, X, Hop as Home, Briefcase, Loader as Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import ConfirmationModal from "@/app/components/ConfirmationModal";
import ProfileHeader from "@/app/components/UserProfile/ProfileHeader";
import PersonalDetailsCard from "@/app/components/UserProfile/PersonalDetailsCard";
import AddressesSection from "@/app/components/UserProfile/AddressesSection";
import RightColumn from "@/app/components/UserProfile/RightColumn";
import AddressModal from "@/app/components/UserProfile/AddressModal";

export interface Address {
  _id?: string;
  isDefault: boolean;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode?: string;
  country: string;
  type: "home" | "work" | "other";
}

interface PaymentMethod {
  _id?: string;
  lastFour: string;
  cardType: string;
  expMonth: string;
  expYear: string;
  isDefault: boolean;
}

export interface ProfileData {
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string;
  avatar?: string;
  emailVerified: boolean;
  isPhoneVerified: boolean;
  addresses: Address[];
  paymentMethods: PaymentMethod[];
  wishlist: { item: string; addedAt: string }[];
}

export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form states
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<Partial<ProfileData>>({});

  const [editingAddress, setEditingAddress] = useState<any>(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);

  const [showDefaultConfirm, setShowDefaultConfirm] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const [defaultConfirmMessage, setDefaultConfirmMessage] = useState("");

  // Fetch profile on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  const handleOpenAddressModal = (address?: Address) => {
    setEditingAddress(
      address || {
        isDefault: false,
        fullName: "",
        phone: "",
        addressLine1: "",
        city: "",
        state: "",
        country: "Nigeria", // Default
        type: "home",
      },
    );
    setAddressModalOpen(true);
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/user/profile", {
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        if (res.status === 401) {
          router.push("/auth/login?redirect=/dashboard/profile");
          return;
        }
        throw new Error("Failed to load profile");
      }

      const data = await res.json();
      console.log(data);

      setProfile(data);
      setFormData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePersonal = async () => {
    try {
      setSaving(true);
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
        }),
      });

      if (!res.ok) throw new Error("Failed to update profile");

      const updated = await res.json();
      setProfile(updated);
      setEditMode(false);
      alert("Profile updated successfully");
    } catch (err) {
      alert("Update failed: " + (err instanceof Error ? err.message : ""));
    } finally {
      setSaving(false);
    }
  };

  const handleAddOrUpdateAddress = async () => {
    if (!editingAddress) return;

    try {
      const method = editingAddress._id ? "PATCH" : "POST";
      const url = editingAddress._id
        ? `/api/user/addresses/${editingAddress._id}`
        : "/api/user/addresses";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(editingAddress),
      });

      if (!res.ok) throw new Error("Failed to save address");

      await fetchProfile();
      setEditingAddress(null);
      setAddressModalOpen(false);
    } catch (err: any) {
      alert(`Error saving address: ${err}`);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm("Delete this address?")) return;

    try {
      const res = await fetch(`/api/user/addresses/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!res.ok) throw new Error();
      await fetchProfile();
    } catch {
      alert("Failed to delete address");
    }
  };

  // Add this function to show confirmation:
  const confirmSetDefaultAddress = (id: string, addressName: string) => {
    setSelectedAddressId(id);
    setDefaultConfirmMessage(
      `Set "${addressName}" as your default delivery address?`,
    );
    setShowDefaultConfirm(true);
  };

  // Add this function to handle the confirmed action:
  const handleConfirmDefaultAddress = async () => {
    if (!selectedAddressId) return;

    try {
      setSaving(true);
      const res = await fetch(
        `/api/user/addresses/${selectedAddressId}/default`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to set default address");
      }

      await fetchProfile();

      // Show success toast/notification
      alert("Default address updated successfully!");
    } catch (err: any) {
      alert(`Error: ${err.message || "Failed to update default address"}`);
    } finally {
      setSaving(false);
      setSelectedAddressId(null);
    }
  };

  const getAddressIcon = (type: string) => {
    switch (type) {
      case "home":
        return <Home size={16} />;
      case "work":
        return <Briefcase size={16} />;
      default:
        return <MapPin size={16} />;
    }
  };

  const handleAddressChange = (field: string, value: any) => {
    setEditingAddress({
      ...editingAddress,
      [field]: value,
    });
  };

  // ────────────────────────────────────────────────
  // Render
  // ────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Loader2
            size={48}
            className="text-primary animate-spin mx-auto mb-4"
          />
          <p className="text-gray-600 font-medium">Loading your profile...</p>
        </motion.div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center bg-white rounded-2xl shadow-xl p-8 max-w-md"
        >
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X size={32} className="text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops!</h2>
          <p className="text-gray-600">{error || "Failed to load profile"}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 pb-20 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 z-20">
        <ProfileHeader />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Personal Info & Quick Stats */}
          <div className="lg:col-span-2 space-y-6">
            <PersonalDetailsCard
              profile={profile}
              editMode={editMode}
              saving={saving}
              formData={formData}
              setEditMode={setEditMode}
              setFormData={setFormData}
              handleSavePersonal={handleSavePersonal}
            />

            <AddressesSection
              profile={profile}
              getAddressIcon={getAddressIcon}
              handleOpenAddressModal={handleOpenAddressModal}
              confirmSetDefaultAddress={confirmSetDefaultAddress}
              handleDeleteAddress={handleDeleteAddress}
            />
          </div>

          {/* Right Column - Quick Stats & Wishlist */}
          <RightColumn profile={profile} />
        </div>
      </div>

      <AddressModal
        isOpen={addressModalOpen}
        editingAddress={editingAddress}
        onClose={() => setAddressModalOpen(false)}
        onSave={handleAddOrUpdateAddress}
        onAddressChange={handleAddressChange}
      />

      <ConfirmationModal
        isOpen={showDefaultConfirm}
        onClose={() => {
          setShowDefaultConfirm(false);
          setSelectedAddressId(null);
        }}
        onConfirm={handleConfirmDefaultAddress}
        title="Set as Default Address"
        message={defaultConfirmMessage}
        confirmText="Set as Default"
        variant="default"
      />
    </div>
  );
}
