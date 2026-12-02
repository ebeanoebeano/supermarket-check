/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { Category, NewItemForm } from "@/app/types/types";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Save, Upload } from "lucide-react";
import Image from "next/image";
import { ChangeEvent, FormEvent } from "react";

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  form: NewItemForm;
  setForm: React.Dispatch<React.SetStateAction<NewItemForm>>;
  saving: boolean;
  setSaving: React.Dispatch<React.SetStateAction<boolean>>;
  formError: string | null;
  setFormError: React.Dispatch<React.SetStateAction<string | null>>;
  uploadToCloudinary: (file: File) => Promise<string>;
  uploadingImages: string[];
  setUploadingImages: React.Dispatch<React.SetStateAction<string[]>>;
  uploading: boolean;
  setUploading: React.Dispatch<React.SetStateAction<boolean>>;
  resetForm: () => void;
  isEditMode: boolean;
  handleSubmit: (payload: NewItemForm) => Promise<void>;
}

export default function ProductModal({
  isOpen,
  onClose,
  categories,
  form,
  setForm,
  saving,
  formError,
  setFormError,
  uploadToCloudinary,
  uploadingImages,
  setUploadingImages,
  uploading,
  setUploading,
  resetForm,
  isEditMode,
  handleSubmit,
}: ProductModalProps) {
  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);

    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        if (!file.type.startsWith("image/"))
          throw new Error("File must be an image");
        if (file.size > 5 * 1024 * 1024)
          throw new Error("File size must be less than 5MB");

        const objectUrl = URL.createObjectURL(file);
        setUploadingImages((prev) => [...prev, objectUrl]);

        const secureUrl = await uploadToCloudinary(file);

        setUploadingImages((prev) => prev.filter((url) => url !== objectUrl));
        URL.revokeObjectURL(objectUrl);

        return secureUrl;
      });

      const uploadedUrls = await Promise.all(uploadPromises);

      setForm((prev: any) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
    } catch (error: any) {
      setFormError(error.message || "Failed to upload images");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = (index: number) => {
    setForm((prev: any) => ({
      ...prev,
      images: prev.images.filter((_: any, i: any) => i !== index),
    }));
  };

  const onFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.title.trim()) return setFormError("Title is required");
    if (form.price <= 0) return setFormError("Price must be greater than 0");
    if (form.stockQuantity < 0) return setFormError("Stock cannot be negative");
    if (!form.category) return setFormError("Category is required");

    const payload = {
      ...form,
      slug: form.slug || form.title.toLowerCase().replace(/\s+/g, "-"),
      images: form.images.length > 0 ? form.images : ["/placeholder.jpg"],
      features: form.features,
      tags: form.tags,
    };

    await handleSubmit(payload);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-dark-surface rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700"
          >
            <div className="sticky top-0 bg-white dark:bg-dark-surface border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {isEditMode ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                onClick={() => {
                  onClose();
                  resetForm();
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-dark-elevated rounded-full transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={onFormSubmit} className="p-6 space-y-6">
              {formError && (
                <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg">
                  {formError}
                </div>
              )}

              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Product Title *
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        setForm({
                          ...form,
                          title,
                          slug: title
                            .toLowerCase()
                            .replace(/\s+/g, "-")
                            .replace(/[^a-z0-9-]/g, ""),
                        });
                      }}
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Slug *
                    </label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          slug: e.target.value
                            .toLowerCase()
                            .replace(/\s+/g, "-"),
                        })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="my-product-name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Brand
                    </label>
                    <input
                      type="text"
                      value={form.brand || ""}
                      onChange={(e) =>
                        setForm({ ...form, brand: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="Brand Name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Pricing & Inventory */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  Pricing & Inventory
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Price (₦) *
                    </label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: Number(e.target.value) })
                      }
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Stock Quantity *
                    </label>
                    <input
                      type="number"
                      value={form.stockQuantity}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          stockQuantity: Number(e.target.value),
                        })
                      }
                      min="0"
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Low Stock Threshold
                    </label>
                    <input
                      type="number"
                      value={form.lowStockThreshold}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          lowStockThreshold: Number(e.target.value),
                        })
                      }
                      min="0"
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  value={form.description || ""}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={4}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                  placeholder="Product description..."
                />
              </div>

              {/* Images */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Product Images
                </label>

                <div className="mb-4">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-dark-elevated border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg hover:border-primary hover:bg-gray-50 dark:hover:bg-dark cursor-pointer transition-colors">
                    <Upload size={18} />
                    {uploading ? "Uploading..." : "Upload Images"}
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Upload images (max 5MB each). Images will be automatically
                    uploaded to Cloudinary.
                  </p>
                </div>

                {uploadingImages.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Uploading...
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {uploadingImages.map((url, index) => (
                        <div
                          key={index}
                          className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800"
                        >
                          <Image
                            src={url}
                            alt={`Uploading ${index + 1}`}
                            width={80}
                            height={80}
                            className="w-full h-full object-cover opacity-50"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {form.images.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {form.images.length} image
                      {form.images.length !== 1 ? "s" : ""} uploaded
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {form.images.map((url: string, index: number) => (
                        <div key={index} className="relative group">
                          <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                            <Image
                              src={url}
                              alt={`Product ${index + 1}`}
                              width={80}
                              height={80}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Or enter image URLs (comma-separated)
                  </label>
                  <textarea
                    value={form.images.join(", ")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        images: [e.target.value],
                      })
                    }
                    rows={2}
                    placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg"
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Features & Tags */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Features (comma-separated)
                  </label>
                  <textarea
                    value={form.features.join(", ")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        features: [e.target.value],
                      })
                    }
                    rows={3}
                    placeholder="Feature 1, Feature 2, Feature 3"
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Tags (comma-separated)
                  </label>
                  <textarea
                    value={form.tags.join(", ")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        tags: [e.target.value],
                      })
                    }
                    rows={3}
                    placeholder="tag1, tag2, tag3"
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Warranty (months)
                  </label>
                  <input
                    type="number"
                    value={form.warrantyMonths || 0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        warrantyMonths: Number(e.target.value),
                      })
                    }
                    min="0"
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Weight (grams)
                  </label>
                  <input
                    type="number"
                    value={form.weight || ""}
                    onChange={(e) =>
                      setForm({ ...form, weight: Number(e.target.value) })
                    }
                    min="0"
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* SEO */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  SEO (Optional)
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Meta Title
                    </label>
                    <input
                      type="text"
                      value={form.metaTitle || ""}
                      onChange={(e) =>
                        setForm({ ...form, metaTitle: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="Leave empty to use product title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Meta Description
                    </label>
                    <textarea
                      value={form.metaDescription || ""}
                      onChange={(e) =>
                        setForm({ ...form, metaDescription: e.target.value })
                      }
                      rows={2}
                      className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-elevated focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="Leave empty to use product description"
                    />
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                  className="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                />
                <label
                  htmlFor="isActive"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Publish product immediately (make it visible to customers)
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    resetForm();
                  }}
                  className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-elevated transition disabled:opacity-50"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primaryDark text-white rounded-lg font-medium shadow-sm transition-colors disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      {isEditMode ? "Updating..." : "Creating..."}
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      {isEditMode ? "Update Product" : "Create Product"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
