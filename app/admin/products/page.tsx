/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState, useEffect } from "react";
import { Plus, Package, Download } from "lucide-react";
import { Category, Item, NewItemForm, PaginationData } from "@/app/types/types";
import ProductList from "@/app/components/AdminProducts/ProductList";
import ProductModal from "@/app/components/AdminProducts/CreateProductModal";
import ConfirmDeleteModal from "@/app/components/ConfirmDeleteModal";
import Link from "next/link";

export default function AdminProductsPage() {
  // ────────────────────────────────────────────────
  // STATE
  // ────────────────────────────────────────────────
  const [products, setProducts] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [brandFilter, setBrandFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive" | "low-stock"
  >("all");
  const [sortBy, setSortBy] = useState<string>("-createdAt");

  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    pages: 1,
    hasMore: false,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // Modal states (create + edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [form, setForm] = useState<NewItemForm>({
    title: "",
    slug: "",
    brand: "",
    sku: "",
    price: 0,
    stockQuantity: 0,
    lowStockThreshold: 5,
    images: [],
    features: [],
    tags: [],
    category: "",
    isActive: true,
    description: "",
    warrantyMonths: 0,
    weight: 0,
    metaTitle: "",
    metaDescription: "",
  });

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<string>("");
  const [performingBulkAction, setPerformingBulkAction] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    lowStock: 0,
    outOfStock: 0,
  });

  const [uploadingImages, setUploadingImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  // Delete confirmation modal
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Item | null>(null);

  // ────────────────────────────────────────────────
  // CLOUDINARY UPLOAD
  // ────────────────────────────────────────────────
  const uploadToCloudinary = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append(
      "upload_preset",
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!,
    );

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body: formData },
    );

    if (!response.ok) throw new Error("Failed to upload image");
    const data = await response.json();
    return data.secure_url;
  };

  // ────────────────────────────────────────────────
  // EFFECTS
  // ────────────────────────────────────────────────
  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [
    currentPage,
    itemsPerPage,
    search,
    categoryFilter,
    brandFilter,
    sortBy,
    statusFilter,
  ]);

  useEffect(() => {
    calculateStats();
  }, [products]);

  useEffect(() => {
    return () => {
      uploadingImages.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [uploadingImages]);

  // ────────────────────────────────────────────────
  // API CALLS & HANDLERS
  // ────────────────────────────────────────────────
  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/categories");
      if (!res.ok) throw new Error("Failed to fetch categories");
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : data.categories || []);
    } catch (err: any) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        sort: sortBy,
        admin: "true",
      });

      if (search) params.append("q", search);
      if (categoryFilter !== "all") params.append("category", categoryFilter);
      if (brandFilter !== "all") params.append("brand", brandFilter);

      const res = await fetch(`/api/admin/items?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch products");

      const data = await res.json();
      let fetchedProducts = Array.isArray(data) ? data : data.items || [];

      // Client-side status filtering (if backend doesn't handle it)
      if (statusFilter !== "all") {
        fetchedProducts = fetchedProducts.filter((p: Item) => {
          if (statusFilter === "active") return p.isActive;
          if (statusFilter === "inactive") return !p.isActive;
          if (statusFilter === "low-stock") {
            return (
              (p.stockQuantity <= (p.lowStockThreshold || 5) &&
                p.stockQuantity > 0) ||
              p.variants?.some(
                (v) =>
                  v.stockQuantity <= (v.lowStockThreshold || 5) &&
                  v.stockQuantity > 0,
              )
            );
          }
          return true;
        });
      }

      setProducts(fetchedProducts);

      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product: Item) => {
    setIsEditMode(true);
    setEditingProductId(product._id);

    setForm({
      title: product.title || "",
      slug: product.slug || "",
      brand: product.brand || "",
      sku: product.sku || "",
      price: product.price || 0,
      stockQuantity: product.stockQuantity || 0,
      lowStockThreshold: product.lowStockThreshold || 5,
      images: product.images || [],
      features: product.features || [],
      tags: product.tags || [],
      category:
        typeof product.category === "object"
          ? product.category._id
          : product.category || "",
      isActive: product.isActive ?? true,
      description: product.description || "",
      warrantyMonths: product.warrantyMonths || 0,
      weight: product.weight || 0,
      metaTitle: product.metaTitle || "",
      metaDescription: product.metaDescription || "",
    });

    setModalOpen(true);
  };

  const handleSubmit = async (payload: NewItemForm) => {
    setSaving(true);
    setFormError(null);

    try {
      const url =
        isEditMode && editingProductId
          ? `/api/admin/items/${editingProductId}`
          : "/api/admin/items";

      const method = isEditMode ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.error ||
            `Failed to ${isEditMode ? "update" : "create"} product`,
        );
      }

      const result = await res.json();

      if (isEditMode) {
        setProducts((prev) =>
          prev.map((p) => (p._id === editingProductId ? result : p)),
        );
      } else {
        setProducts((prev) => [result, ...prev]);
      }

      setModalOpen(false);
      resetForm();
    } catch (err: any) {
      setFormError(err.message || "An error occurred");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (id: string) => {
    const product = products.find((p) => p._id === id);
    if (product) {
      setProductToDelete(product);
      setDeleteConfirmOpen(true);
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;

    setDeletingId(productToDelete._id);
    try {
      const res = await fetch(`/api/admin/items/${productToDelete._id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to delete product");
      }

      setProducts((prev) => prev.filter((p) => p._id !== productToDelete._id));
      setDeleteConfirmOpen(false);
    } catch (err: any) {
      alert("Error deleting product: " + err.message);
    } finally {
      setDeletingId(null);
      setProductToDelete(null);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/admin/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      await res.json();
      setProducts((prev) =>
        prev.map((p) =>
          p._id === id ? { ...p, isActive: !currentStatus } : p,
        ),
      );
    } catch (err: any) {
      alert("Error updating status: " + err.message);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedProducts.length === 0) return;

    const actionText =
      bulkAction === "delete"
        ? "delete"
        : bulkAction === "activate"
          ? "activate"
          : "deactivate";
    if (
      !confirm(
        `Are you sure you want to ${actionText} ${selectedProducts.length} product(s)?`,
      )
    )
      return;

    setPerformingBulkAction(true);

    try {
      const promises = selectedProducts.map(async (id) => {
        if (bulkAction === "delete") {
          return fetch(`/api/admin/items/${id}`, { method: "DELETE" });
        }

        const body =
          bulkAction === "activate" ? { isActive: true } : { isActive: false };
        return fetch(`/api/admin/items/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      });

      await Promise.all(promises);

      await fetchProducts();
      setSelectedProducts([]);
      setBulkAction("");
    } catch (err: any) {
      alert("Bulk action failed: " + err.message);
    } finally {
      setPerformingBulkAction(false);
    }
  };

  // ────────────────────────────────────────────────
  // HELPERS
  // ────────────────────────────────────────────────
  const resetForm = () => {
    setForm({
      title: "",
      slug: "",
      brand: "",
      sku: "",
      price: 0,
      stockQuantity: 0,
      lowStockThreshold: 5,
      images: [],
      features: [],
      tags: [],
      category: "",
      isActive: true,
      description: "",
      warrantyMonths: 0,
      weight: 0,
      metaTitle: "",
      metaDescription: "",
    });
    setIsEditMode(false);
    setEditingProductId(null);
    uploadingImages.forEach((url) => URL.revokeObjectURL(url));
    setUploadingImages([]);
  };

  const calculateStats = () => {
    const total = products.length;
    const active = products.filter((p) => p.isActive).length;
    const inactive = products.filter((p) => !p.isActive).length;
    const lowStock = products.filter((p) => {
      const mainLowStock =
        p.stockQuantity <= (p.lowStockThreshold || 5) && p.stockQuantity > 0;
      const variantLowStock = p.variants?.some(
        (v) =>
          v.stockQuantity <= (v.lowStockThreshold || 5) && v.stockQuantity > 0,
      );
      return mainLowStock || variantLowStock;
    }).length;
    const outOfStock = products.filter((p) => {
      const mainOutOfStock = p.stockQuantity === 0;
      const allVariantsOutOfStock = p.variants?.every(
        (v) => v.stockQuantity === 0,
      );
      return (
        mainOutOfStock ||
        (p.variants && p.variants.length > 0 && allVariantsOutOfStock)
      );
    }).length;

    setStats({ total, active, inactive, lowStock, outOfStock });
  };

  const exportToCSV = () => {
    const headers = [
      "Title",
      "SKU",
      "Brand",
      "Price",
      "Stock",
      "Category",
      "Status",
      "Created",
    ];
    const rows = products.map((p) => [
      p.title,
      p.sku || "",
      p.brand || "",
      p.price,
      p.variants?.length
        ? p.variants.reduce((sum, v) => sum + v.stockQuantity, 0)
        : p.stockQuantity,
      typeof p.category === "object" ? p.category.name : "",
      p.isActive ? "Active" : "Inactive",
      new Date(p.createdAt).toLocaleDateString(),
    ]);

    const csv = [
      headers.join(","),
      ...rows.map((r) => r.map((c) => `"${c}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `products-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ────────────────────────────────────────────────
  // RENDER
  // ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark px-4 py-6 sm:py-8 md:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
              <Package className="h-7 w-7 sm:h-8 sm:w-8 text-primary" />
              Products
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage your product inventory
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link
              href={"/admin/products/bulk"}
              className="inline-flex justify-center items-center gap-2 px-5 py-2.5 bg-white hover:bg-gray-100 rounded-lg border border-gray-300 font-medium shadow-sm transition-colors w-full sm:w-auto"
            >
              Upload bulk
            </Link>
            <button
              onClick={exportToCSV}
              className="inline-flex justify-center items-center gap-2 px-4 py-2.5 bg-white dark:bg-dark-surface border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium shadow-sm hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors w-full sm:w-auto"
            >
              <Download size={18} />
              Export
            </button>
            <button
              onClick={() => {
                resetForm();
                setModalOpen(true);
              }}
              className="inline-flex justify-center items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primaryDark text-white rounded-lg font-medium shadow-sm transition-colors w-full sm:w-auto"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>
        </div>

        <ProductList
          products={products}
          setProducts={setProducts}
          categories={categories}
          loading={loading}
          error={error}
          fetchProducts={fetchProducts}
          stats={stats}
          pagination={pagination}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          itemsPerPage={itemsPerPage}
          setItemsPerPage={setItemsPerPage}
          search={search}
          setSearch={setSearch}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          brandFilter={brandFilter}
          setBrandFilter={setBrandFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          selectedProducts={selectedProducts}
          setSelectedProducts={setSelectedProducts}
          bulkAction={bulkAction}
          setBulkAction={setBulkAction}
          performingBulkAction={performingBulkAction}
          handleBulkAction={handleBulkAction}
          handleDelete={handleDeleteClick}
          handleEdit={handleEdit}
          handleToggleActive={handleToggleActive}
          deletingId={deletingId}
        />

        <ProductModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            resetForm();
          }}
          categories={categories}
          form={form}
          setForm={setForm}
          saving={saving}
          setSaving={setSaving}
          formError={formError}
          setFormError={setFormError}
          uploadToCloudinary={uploadToCloudinary}
          uploadingImages={uploadingImages}
          setUploadingImages={setUploadingImages}
          uploading={uploading}
          setUploading={setUploading}
          resetForm={resetForm}
          isEditMode={isEditMode}
          handleSubmit={handleSubmit}
        />

        <ConfirmDeleteModal
          isOpen={deleteConfirmOpen}
          onClose={() => {
            setDeleteConfirmOpen(false);
            setProductToDelete(null);
          }}
          onConfirm={confirmDelete}
          title={productToDelete?.title}
          isDeleting={!!deletingId}
        />
      </div>
    </div>
  );
}
