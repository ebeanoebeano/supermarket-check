// components/profile/AddressesSection.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */

import { Address } from "@/app/dashboard/profile/page";
import { motion } from "framer-motion";
import { MapPin, Plus, Edit2, Check, Trash2, Phone } from "lucide-react";
import { ReactElement } from "react";

interface AddressesSectionProps {
  profile: any;
  getAddressIcon: (type: string) => ReactElement;
  handleOpenAddressModal: (address?: Address) => void;
  confirmSetDefaultAddress: (id: string, name: string) => void;
  handleDeleteAddress: (id: string) => void;
}

export default function AddressesSection({
  profile,
  getAddressIcon,
  handleOpenAddressModal,
  confirmSetDefaultAddress,
  handleDeleteAddress,
}: AddressesSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden"
    >
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
              <MapPin size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Saved Addresses
              </h2>
              <p className="text-sm text-gray-600">
                {profile?.addresses?.length || 0} address
                {profile?.addresses?.length !== 1 ? "es" : ""} saved
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleOpenAddressModal()}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primaryDark text-white rounded-lg hover:shadow-lg transition-all font-medium"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Add Address</span>
          </motion.button>
        </div>
      </div>

      <div className="p-6">
        {profile?.addresses?.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin size={32} className="text-gray-400" />
            </div>
            <p className="text-gray-600 font-medium mb-2">No addresses yet</p>
            <p className="text-gray-500 text-sm">
              Add your first delivery address to get started
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {profile?.addresses?.map((addr: Address, index: number) => (
              <motion.div
                key={addr._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`group relative p-5 rounded-xl border-2 transition-all hover:shadow-md ${
                  addr.isDefault
                    ? "border-primary bg-primary/5"
                    : "border-gray-200 bg-white hover:border-primary/50"
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <div className="flex items-center gap-2 text-gray-700">
                        {getAddressIcon(addr.type)}
                        <span className="font-bold text-gray-900">
                          {addr.fullName}
                        </span>
                      </div>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 bg-gradient-to-r from-primary to-primaryDark text-white px-3 py-1 rounded-full text-xs font-semibold">
                          <Check size={12} />
                          Default
                        </span>
                      )}
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full capitalize">
                        {addr.type}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p className="font-medium text-gray-900">
                        {addr.addressLine1}
                        {addr.addressLine2 && `, ${addr.addressLine2}`}
                      </p>
                      <p>
                        {addr.city}, {addr.state}{" "}
                        {addr.postalCode && `${addr.postalCode}`}
                      </p>
                      <p className="text-gray-500">{addr.country}</p>
                      <div className="flex items-center gap-1.5 text-gray-700 pt-1">
                        <Phone size={14} />
                        <span className="font-medium">{addr.phone}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-1">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleOpenAddressModal(addr)}
                      className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                      title="Edit address"
                    >
                      <Edit2 size={18} />
                    </motion.button>
                    {!addr.isDefault && (
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() =>
                          addr._id &&
                          confirmSetDefaultAddress(addr._id, addr.fullName)
                        }
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Set as default"
                      >
                        <Check size={18} />
                      </motion.button>
                    )}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => addr._id && handleDeleteAddress(addr._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete address"
                    >
                      <Trash2 size={18} />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}
