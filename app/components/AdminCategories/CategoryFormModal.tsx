/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Edit,
  Upload,
  Loader2,
  FileText,
  Image as ImageIcon,
  Search,
  Settings,
  FolderTree,
} from "lucide-react";
import Image from "next/image";
import { ChangeEvent, FormEvent } from "react";

interface CategoryFormData {
  name: string;
  slug: string;
  parent: string;
  image: string;
  bannerImage: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  isActive: boolean;
  sortOrder: number;
}

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: CategoryFormData;
  setFormData: React.Dispatch<React.SetStateAction<CategoryFormData>>;
  imageFile: File | null;
  setImageFile: React.Dispatch<React.SetStateAction<File | null>>;
  uploading: boolean;
  editingId: string | null;
  categories: any[]; // Category[]
  onSubmit: (e: FormEvent) => Promise<void>;
  generateSlug: (name: string) => string;
}

export default function CategoryFormModal({
  isOpen,
  onClose,
  formData,
  setFormData,
  imageFile,
  setImageFile,
  uploading,
  editingId,
  categories,
  onSubmit,
  generateSlug,
}: CategoryFormModalProps) {
  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setFormData((prev) => ({
      ...prev,
      name,
      slug: generateSlug(name),
    }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-dark-surface rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-dark-elevated bg-gradient-to-r from-primary/5 to-primaryDark/5">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-primaryDark">
                {editingId ? (
                  <Edit className="text-white" size={20} />
                ) : (
                  <Plus className="text-white" size={20} />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold">
                  {editingId ? "Edit Category" : "Create New Category"}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {editingId
                    ? "Update category information"
                    : "Add a new category to your store"}
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
            >
              <X size={24} />
            </motion.button>
          </div>

          {/* Form */}
          <form
            onSubmit={onSubmit}
            className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]"
          >
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <FileText size={20} className="text-primary" />
                  Basic Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleNameChange}
                      required
                      className="w-full border border-gray-200 dark:border-dark-elevated rounded-xl px-4 py-3 bg-white dark:bg-dark-elevated focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                      placeholder="e.g., Electronics"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Slug *
                    </label>
                    <input
                      type="text"
                      name="slug"
                      value={formData.slug}
                      onChange={handleInputChange}
                      required
                      className="w-full border border-gray-200 dark:border-dark-elevated rounded-xl px-4 py-3 bg-white dark:bg-dark-elevated focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                      placeholder="e.g., electronics"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 flex items-center gap-2">
                    <FolderTree size={16} />
                    Parent Category
                  </label>
                  <select
                    name="parent"
                    value={formData.parent}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 dark:border-dark-elevated rounded-xl px-4 py-3 bg-white dark:bg-dark-elevated focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  >
                    <option value="">No Parent (Top Level)</option>
                    {categories
                      .filter((c) => c._id !== editingId)
                      .map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description || ""}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full border border-gray-200 dark:border-dark-elevated rounded-xl px-4 py-3 bg-white dark:bg-dark-elevated focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none"
                    placeholder="Category description..."
                  />
                </div>
              </div>

              {/* Images */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <ImageIcon size={20} className="text-primary" />
                  Images
                </h3>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Category Image{" "}
                    {editingId ? "(leave empty to keep current)" : "*"}
                  </label>
                  <div className="flex items-start gap-4">
                    <label className="cursor-pointer flex-1">
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="border-2 border-dashed border-gray-300 dark:border-dark-elevated rounded-xl p-6 text-center hover:border-primary transition-all bg-gray-50 dark:bg-dark-elevated/50"
                      >
                        <Upload
                          className="mx-auto mb-3 text-gray-400"
                          size={40}
                        />
                        <p className="text-sm font-medium mb-1">
                          {imageFile ? imageFile.name : "Click to upload image"}
                        </p>
                        <p className="text-xs text-gray-500">
                          PNG, JPG up to 10MB
                        </p>
                      </motion.div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>

                    {editingId && formData.image && !imageFile && (
                      <div className="w-32 h-32 rounded-xl overflow-hidden border-2 border-gray-200 dark:border-dark-elevated">
                        <Image
                          width={128}
                          height={128}
                          src={formData.image}
                          alt="Current"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Banner Image URL
                  </label>
                  <input
                    type="url"
                    name="bannerImage"
                    value={formData.bannerImage || ""}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 dark:border-dark-elevated rounded-xl px-4 py-3 bg-white dark:bg-dark-elevated focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    placeholder="https://example.com/banner.jpg"
                  />
                </div>
              </div>

              {/* SEO */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Search size={20} className="text-primary" />
                  SEO Settings
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Meta Title
                    </label>
                    <input
                      type="text"
                      name="metaTitle"
                      value={formData.metaTitle || ""}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 dark:border-dark-elevated rounded-xl px-4 py-3 bg-white dark:bg-dark-elevated focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                      placeholder="SEO title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Meta Description
                    </label>
                    <input
                      type="text"
                      name="metaDescription"
                      value={formData.metaDescription || ""}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 dark:border-dark-elevated rounded-xl px-4 py-3 bg-white dark:bg-dark-elevated focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                      placeholder="SEO description"
                    />
                  </div>
                </div>
              </div>

              {/* Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Settings size={20} className="text-primary" />
                  Settings
                </h3>

                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                      className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span className="font-medium">Active</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">Sort Order:</label>
                    <input
                      type="number"
                      name="sortOrder"
                      value={formData.sortOrder}
                      onChange={handleInputChange}
                      className="w-24 border border-gray-200 dark:border-dark-elevated rounded-lg px-3 py-2 bg-white dark:bg-dark-elevated focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-200 dark:border-dark-elevated">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onClose}
                disabled={uploading}
                className="px-6 py-3 border border-gray-200 dark:border-dark-elevated rounded-xl hover:bg-gray-50 dark:hover:bg-dark-elevated transition-all font-medium"
              >
                Cancel
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={uploading}
                className="px-6 py-3 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl shadow-lg shadow-primary/30 hover:shadow-xl transition-all flex items-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Uploading...
                  </>
                ) : editingId ? (
                  <>
                    <Edit size={20} />
                    Update Category
                  </>
                ) : (
                  <>
                    <Plus size={20} />
                    Create Category
                  </>
                )}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
