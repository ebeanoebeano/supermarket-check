// components/profile/PersonalDetailsCard.tsx
import { ProfileData } from "@/app/dashboard/profile/page";
import { motion } from "framer-motion";
import {
  User,
  Edit2,
  X,
  Save,
  Mail,
  Phone,
  Check,
  Shield,
  Loader2,
} from "lucide-react";

interface PersonalDetailsCardProps {
  profile: ProfileData;
  editMode: boolean;
  saving: boolean;
  formData: Partial<ProfileData>;
  setEditMode: (mode: boolean) => void;
  setFormData: (data: Partial<ProfileData>) => void;
  handleSavePersonal: () => void;
}

export default function PersonalDetailsCard({
  profile,
  editMode,
  saving,
  formData,
  setEditMode,
  setFormData,
  handleSavePersonal,
}: PersonalDetailsCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden"
    >
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
              <User size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Personal Details
              </h2>
              <p className="text-sm text-gray-600">Your account information</p>
            </div>
          </div>
          {!editMode ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setEditMode(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors font-medium"
            >
              <Edit2 size={16} />
              <span className="hidden sm:inline">Edit</span>
            </motion.button>
          ) : (
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setEditMode(false);
                  setFormData(profile);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <X size={16} />
                <span className="hidden sm:inline">Cancel</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSavePersonal}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primaryDark text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 font-medium"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                <span className="hidden sm:inline">Save</span>
              </motion.button>
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label className="block text-sm font-medium text-gray-700 mb-2">
              First Name
            </label>
            {editMode ? (
              <input
                value={formData.firstName ?? ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    firstName: e.target.value,
                  })
                }
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter first name"
              />
            ) : (
              <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl">
                <p className="text-gray-900 font-medium">{profile.firstName}</p>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
          >
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Last Name
            </label>
            {editMode ? (
              <input
                value={formData.lastName ?? ""}
                onChange={(e) =>
                  setFormData({ ...formData, lastName: e.target.value })
                }
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter last name"
              />
            ) : (
              <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl">
                <p className="text-gray-900 font-medium">
                  {profile.lastName || "—"}
                </p>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <label className=" text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Mail size={16} className="text-gray-500" />
              Email Address
            </label>
            <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200">
              <p className="text-gray-900 font-medium flex-1 truncate">
                {profile.email}
              </p>
              {profile.emailVerified ? (
                <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap">
                  <Check size={14} />
                  <span>Verified</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 bg-amber-100 text-amber-700 px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap">
                  <Shield size={14} />
                  <span>Unverified</span>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
          >
            <label className=" text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Phone size={16} className="text-gray-500" />
              Phone Number
            </label>
            {editMode ? (
              <input
                value={formData.phone ?? ""}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                placeholder="Enter phone number"
              />
            ) : (
              <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200">
                <p className="text-gray-900 font-medium flex-1">
                  {profile.phone || "—"}
                </p>
                {profile.isPhoneVerified && (
                  <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-lg text-xs font-medium">
                    <Check size={14} />
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
