// components/profile/AddressModal.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */

import { motion, AnimatePresence } from "framer-motion";
import { MapPin } from "lucide-react";

interface AddressModalProps {
  isOpen: boolean;
  editingAddress: any;
  onClose: () => void;
  onSave: () => void;
  onAddressChange: (field: string, value: any) => void;
}

export default function AddressModal({
  isOpen,
  editingAddress,
  onClose,
  onSave,
  onAddressChange,
}: AddressModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="sticky top-0 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/5 p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                  <MapPin size={20} className="text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {editingAddress?._id ? "Edit Address" : "Add New Address"}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Fill in the delivery details below
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={editingAddress?.fullName || ""}
                    onChange={(e) =>
                      onAddressChange("fullName", e.target.value)
                    }
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={editingAddress?.phone || ""}
                    onChange={(e) => onAddressChange("phone", e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    placeholder="+234 801 234 5678"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address Line 1 <span className="text-red-500">*</span>
                </label>
                <input
                  value={editingAddress?.addressLine1 || ""}
                  onChange={(e) =>
                    onAddressChange("addressLine1", e.target.value)
                  }
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="Street address, P.O. box, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address Line 2{" "}
                  <span className="text-gray-500">(Optional)</span>
                </label>
                <input
                  value={editingAddress?.addressLine2 || ""}
                  onChange={(e) =>
                    onAddressChange("addressLine2", e.target.value || undefined)
                  }
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="Apartment, suite, unit, building, floor, etc."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={editingAddress?.city || ""}
                    onChange={(e) => onAddressChange("city", e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    placeholder="Lagos"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={editingAddress?.state || ""}
                    onChange={(e) => onAddressChange("state", e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    placeholder="Lagos State"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Postal Code
                  </label>
                  <input
                    value={editingAddress?.postalCode || ""}
                    onChange={(e) =>
                      onAddressChange("postalCode", e.target.value || undefined)
                    }
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    placeholder="100001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Country
                  </label>
                  <input
                    value={editingAddress?.country || ""}
                    onChange={(e) => onAddressChange("country", e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    placeholder="Nigeria"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address Type
                  </label>
                  <select
                    value={editingAddress?.type || "home"}
                    onChange={(e) => onAddressChange("type", e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  >
                    <option value="home">Home</option>
                    <option value="work">Work</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-xl border border-primary/20">
                <input
                  type="checkbox"
                  id="default"
                  checked={editingAddress?.isDefault || false}
                  onChange={(e) =>
                    onAddressChange("isDefault", e.target.checked)
                  }
                  className="w-5 h-5 accent-primary cursor-pointer"
                />
                <label
                  htmlFor="default"
                  className="text-sm font-medium text-gray-700 cursor-pointer select-none"
                >
                  Set as default delivery address
                </label>
              </div>
            </div>

            <div className="sticky bottom-0 flex justify-end gap-3 p-6 bg-gray-50 border-t border-gray-200">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="px-6 py-3 text-gray-700 hover:text-gray-900 font-medium transition-colors"
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onSave}
                disabled={
                  !editingAddress?.fullName ||
                  !editingAddress?.phone ||
                  !editingAddress?.addressLine1 ||
                  !editingAddress?.city ||
                  !editingAddress?.state
                }
                className="px-6 py-3 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all"
              >
                {editingAddress?._id ? "Update" : "Save"}
                Address
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
