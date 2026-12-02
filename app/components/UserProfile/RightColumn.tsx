// components/profile/RightColumn.tsx
import { ProfileData } from "@/app/dashboard/profile/page";
import { motion } from "framer-motion";
import { Heart, Shield, Check, X, ChevronRight } from "lucide-react";

interface RightColumnProps {
  profile: ProfileData;
}

export default function RightColumn({ profile }: RightColumnProps) {
  return (
    <div className="space-y-6">
      {/* Wishlist Card */}
      <motion.section
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden"
      >
        <div className="bg-gradient-to-br from-red-50 to-pink-50 p-6 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <Heart size={20} className="text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Wishlist</h2>
          </div>
        </div>
        <div className="p-6">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-100 to-pink-100 rounded-2xl mb-3">
              <span className="text-2xl font-bold text-red-600">
                {profile?.wishlist?.length || 0}
              </span>
            </div>
            <p className="text-gray-600 font-medium mb-1">
              {profile?.wishlist?.length === 1 ? "Item" : "Items"} Saved
            </p>
            <p className="text-gray-500 text-sm">
              Your favorite items in one place
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="mt-4 flex items-center gap-2 mx-auto px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors font-medium"
            >
              View Wishlist
              <ChevronRight size={16} />
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* Account Stats */}
      <motion.section
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden"
      >
        <div className="p-6 border-b border-gray-200">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <Shield size={18} className="text-primary" />
            Account Security
          </h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Email Verified</span>
            {profile.emailVerified ? (
              <Check size={18} className="text-green-600" />
            ) : (
              <X size={18} className="text-red-600" />
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Phone Verified</span>
            {profile.isPhoneVerified ? (
              <Check size={18} className="text-green-600" />
            ) : (
              <X size={18} className="text-red-600" />
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Addresses</span>
            <span className="font-bold text-primary">
              {profile?.addresses?.length}
            </span>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
