/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, XCircle, Loader2, FolderTree, Search, X } from "lucide-react";
import CategoryCard from "@/app/components/AdminCategories/CategoryCard";
import CategoryFormModal from "@/app/components/AdminCategories/CategoryFormModal";
import ConfirmDeleteModal from "@/app/components/AdminCategories/ConfirmDeleteModal";

export interface Category {
  _id: string;
  name: string;
  slug: string;
  parent?: string | null;
  image: string;
  bannerImage?: string;
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterActive, setFilterActive] = useState<
    "all" | "active" | "inactive"
  >("all");

  // Form & modal state
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    parent: "",
    image: "",
    bannerImage: "",
    description: "",
    metaTitle: "",
    metaDescription: "",
    isActive: true,
    sortOrder: 0,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);

  // Delete confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/categories");
      if (!res.ok) throw new Error("Failed to fetch categories");
      const data = await res.json();
      setCategories(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const uploadToCloudinary = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append(
      "upload_preset",
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!,
    );

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body: formData },
    );

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || "Image upload failed");
    }

    const data = await res.json();
    return data.secure_url;
  };

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      parent: "",
      image: "",
      bannerImage: "",
      description: "",
      metaTitle: "",
      metaDescription: "",
      isActive: true,
      sortOrder: 0,
    });
    setImageFile(null);
    setEditingId(null);
    setShowFormModal(false);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.name || !formData.slug) {
      setError("Name and Slug are required");
      return;
    }

    if (!editingId && !imageFile) {
      setError("Please select an image for new category");
      return;
    }

    let imageUrl = formData.image;

    if (imageFile) {
      try {
        setUploading(true);
        imageUrl = await uploadToCloudinary(imageFile);
        setUploading(false);
      } catch (err: any) {
        setUploading(false);
        setError(err.message);
        return;
      }
    }

    const payload = {
      ...formData,
      image: imageUrl,
      parent: formData.parent || null,
    };

    const url = editingId
      ? `/api/admin/categories/${editingId}`
      : "/api/admin/categories";
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Operation failed");
      }

      resetForm();
      fetchCategories();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEdit = (category: Category) => {
    setFormData({
      name: category.name,
      slug: category.slug,
      parent: category.parent || "",
      image: category.image,
      bannerImage: category.bannerImage || "",
      description: category.description || "",
      metaTitle: category.metaTitle || "",
      metaDescription: category.metaDescription || "",
      isActive: category.isActive,
      sortOrder: category.sortOrder,
    });
    setImageFile(null);
    setEditingId(category._id);
    setShowFormModal(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/categories/${deleteId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to delete");
      }

      setShowDeleteModal(false);
      setDeleteId(null);
      fetchCategories();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const filteredCategories = categories.filter((cat) => {
    const matchesSearch =
      cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cat.slug.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterActive === "all" ||
      (filterActive === "active" && cat.isActive) ||
      (filterActive === "inactive" && !cat.isActive);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primaryDark bg-clip-text text-transparent">
            Categories
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your product categories and hierarchies
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            resetForm();
            setShowFormModal(true);
          }}
          className="flex items-center gap-2 bg-gradient-to-r from-primary to-primaryDark text-white px-6 py-3 rounded-xl shadow-lg shadow-primary/30 hover:shadow-xl transition-all font-medium"
        >
          <Plus size={20} /> Add Category
        </motion.button>
      </motion.div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl"
          >
            <XCircle size={20} />
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-auto">
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search + Filter */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-dark-elevated bg-white dark:bg-dark-surface focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
          />
        </div>
        <div className="flex gap-2">
          {["all", "active", "inactive"].map((filter) => (
            <motion.button
              key={filter}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilterActive(filter as any)}
              className={`px-4 py-3 rounded-xl font-medium transition-all ${
                filterActive === filter
                  ? "bg-gradient-to-r from-primary to-primaryDark text-white shadow-lg shadow-primary/30"
                  : "bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated hover:border-primary"
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* List / Loading / Empty */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Loading categories...
          </p>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-dark-surface rounded-2xl border border-gray-200 dark:border-dark-elevated">
          <FolderTree className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
          <h3 className="text-xl font-semibold mb-2">No categories found</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {searchTerm
              ? "Try adjusting your search"
              : "Get started by creating your first category"}
          </p>
          {!searchTerm && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                resetForm();
                setShowFormModal(true);
              }}
              className="px-6 py-3 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl shadow-lg"
            >
              <Plus size={20} className="inline mr-2" /> Add First Category
            </motion.button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredCategories.map((cat) => (
            <CategoryCard
              key={cat._id}
              category={cat}
              allCategories={categories}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <CategoryFormModal
        isOpen={showFormModal}
        onClose={resetForm}
        formData={formData}
        setFormData={setFormData}
        imageFile={imageFile}
        setImageFile={setImageFile}
        uploading={uploading}
        editingId={editingId}
        categories={categories}
        onSubmit={handleSubmit}
        generateSlug={generateSlug}
      />

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeleteId(null);
        }}
        onConfirm={confirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
