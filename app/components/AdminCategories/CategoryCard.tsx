"use client";

import { Category } from "@/app/admin/categories/page";
import { motion } from "framer-motion";
import {
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Tag,
  FolderTree,
  Settings,
  Image as ImageIcon,
} from "lucide-react";
import Image from "next/image";

interface CategoryCardProps {
  category: Category;
  allCategories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (id: string) => void;
}

export default function CategoryCard({
  category,
  allCategories,
  onEdit,
  onDelete,
}: CategoryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="group relative bg-white dark:bg-dark-surface rounded-2xl border border-gray-200 dark:border-dark-elevated hover:border-primary/50 dark:hover:border-primary/50 transition-all shadow-sm hover:shadow-lg overflow-hidden"
    >
      <div className="flex items-center gap-4 p-4">
        {/* Image */}
        <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-dark-elevated flex-shrink-0">
          {category.image ? (
            <Image
              width={80}
              height={80}
              src={category.image}
              alt={category.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageIcon className="text-gray-400" size={32} />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold truncate">{category.name}</h3>
            {category.isActive ? (
              <span className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-lg">
                <CheckCircle2 size={12} />
                Active
              </span>
            ) : (
              <span className="flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-800/30 text-gray-600 dark:text-gray-400 text-xs font-medium rounded-lg">
                <XCircle size={12} />
                Inactive
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <Tag size={14} />
              {category.slug}
            </span>
            {category.parent && (
              <span className="flex items-center gap-1">
                <FolderTree size={14} />
                {allCategories.find((c) => c._id === category.parent)?.name ||
                  "Unknown"}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Settings size={14} />
              Order: {category.sortOrder}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onEdit(category)}
            className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
          >
            <Edit size={18} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(category._id)}
            className="p-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
          >
            <Trash2 size={18} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
