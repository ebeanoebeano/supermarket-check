// components/profile/ProfileHeader.tsx
import { motion } from "framer-motion";
import { User } from "lucide-react";

export default function ProfileHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8 z-20"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 bg-gradient-to-br from-primary to-primaryDark rounded-xl flex items-center justify-center shadow-lg">
          <User size={24} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">
            My Profile
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            Manage your personal information and preferences
          </p>
        </div>
      </div>
    </motion.div>
  );
}
