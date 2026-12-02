/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { Item } from "@/app/types/types";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  AlertTriangle,
  RefreshCw,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  Loader2,
  Package,
} from "lucide-react";
import Image from "next/image";

interface ProductListProps {
  products: Item[];
  setProducts: React.Dispatch<React.SetStateAction<Item[]>>;
  categories: { _id: string; name: string; slug: string }[];
  loading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
  stats: {
    total: number;
    active: number;
    inactive: number;
    lowStock: number;
    outOfStock: number;
  };
  pagination: any;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  itemsPerPage: number;
  setItemsPerPage: React.Dispatch<React.SetStateAction<number>>;
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  categoryFilter: string;
  setCategoryFilter: React.Dispatch<React.SetStateAction<string>>;
  brandFilter: string;
  setBrandFilter: React.Dispatch<React.SetStateAction<string>>;
  statusFilter: "all" | "active" | "inactive" | "low-stock";
  setStatusFilter: React.Dispatch<
    React.SetStateAction<"all" | "active" | "inactive" | "low-stock">
  >;
  sortBy: string;
  setSortBy: React.Dispatch<React.SetStateAction<string>>;
  selectedProducts: string[];
  setSelectedProducts: React.Dispatch<React.SetStateAction<string[]>>;
  bulkAction: string;
  setBulkAction: React.Dispatch<React.SetStateAction<string>>;
  performingBulkAction: boolean;
  handleBulkAction: () => Promise<void>;
  handleDelete: (id: string) => void; // now opens confirm modal
  handleEdit: (product: Item) => void; // NEW
  handleToggleActive: (id: string, currentStatus: boolean) => Promise<void>;
  deletingId: string | null;
}

export default function ProductList({
  products,
  categories,
  loading,
  error,
  fetchProducts,
  stats,
  pagination,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  setItemsPerPage,
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  brandFilter,
  setBrandFilter,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
  selectedProducts,
  setSelectedProducts,
  bulkAction,
  setBulkAction,
  performingBulkAction,
  handleBulkAction,
  handleDelete,
  handleEdit,
  handleToggleActive,
  deletingId,
}: ProductListProps) {
  const getStatusBadge = (item: Item) => {
    if (!item.isActive) {
      return {
        label: "Inactive",
        color: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
      };
    }

    const mainOutOfStock = item.stockQuantity === 0;
    const allVariantsOutOfStock = item.variants?.every(
      (v: any) => v.stockQuantity === 0,
    );

    if (
      mainOutOfStock ||
      (item.variants && item.variants.length > 0 && allVariantsOutOfStock)
    ) {
      return {
        label: "Out of Stock",
        color:
          "bg-gray-100 text-gray-800 dark:bg-gray-900/40 dark:text-gray-300",
      };
    }

    const mainLowStock = item.stockQuantity <= (item.lowStockThreshold || 5);
    const hasLowStockVariant = item.variants?.some(
      (v: any) => v.stockQuantity <= (v.lowStockThreshold || 5),
    );

    if (mainLowStock || hasLowStockVariant) {
      return {
        label: "Low Stock",
        color:
          "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
      };
    }

    return {
      label: "Active",
      color:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    };
  };

  const getTotalStock = (item: Item) => {
    if (item.variants && item.variants.length > 0) {
      return item.variants.reduce(
        (sum: number, v: any) => sum + v.stockQuantity,
        0,
      );
    }
    return item.stockQuantity;
  };

  const handleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map((p) => p._id));
    }
  };

  const handleSelectProduct = (id: string) => {
    setSelectedProducts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  };

  const getUniqueBrands = () => {
    const brands = products
      .map((p) => p.brand)
      .filter((b) => b && b.trim() !== "");
    return Array.from(new Set(brands));
  };

  return (
    <>
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white dark:bg-dark-surface rounded-xl p-4 border border-gray-200 dark:border-gray-800">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            Total Products
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {stats.total}
          </div>
        </div>
        <div className="bg-white dark:bg-dark-surface rounded-xl p-4 border border-gray-200 dark:border-gray-800">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            Active
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats.active}
          </div>
        </div>
        <div className="bg-white dark:bg-dark-surface rounded-xl p-4 border border-gray-200 dark:border-gray-800">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            Inactive
          </div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {stats.inactive}
          </div>
        </div>
        <div className="bg-white dark:bg-dark-surface rounded-xl p-4 border border-gray-200 dark:border-gray-800">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            Low Stock
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {stats.lowStock}
          </div>
        </div>
        <div className="bg-white dark:bg-dark-surface rounded-xl p-4 border border-gray-200 dark:border-gray-800">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            Out of Stock
          </div>
          <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
            {stats.outOfStock}
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="mb-6 bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, SKU, brand..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-dark-elevated text-gray-900 dark:text-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
              />
            </div>

            <button
              onClick={fetchProducts}
              className="p-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-dark-elevated hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors"
              title="Refresh"
            >
              <RefreshCw
                size={20}
                className="text-gray-700 dark:text-gray-300"
              />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-dark-elevated text-gray-900 dark:text-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none min-w-[180px]"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-dark-elevated text-gray-900 dark:text-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none min-w-[180px]"
            >
              <option value="all">All Brands</option>
              {getUniqueBrands().map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-dark-elevated text-gray-900 dark:text-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none min-w-[180px]"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
              <option value="low-stock">Low Stock</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-dark-elevated text-gray-900 dark:text-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none min-w-[180px]"
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="-averageRating">Highest Rated</option>
              <option value="title">Name: A-Z</option>
              <option value="-title">Name: Z-A</option>
            </select>

            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-dark-elevated text-gray-900 dark:text-gray-100 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none min-w-[140px]"
            >
              <option value={12}>12 per page</option>
              <option value={24}>24 per page</option>
              <option value={50}>50 per page</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedProducts.length > 0 && (
        <div className="mb-6 bg-primary/10 dark:bg-primary/20 rounded-xl p-4 border border-primary/30">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {selectedProducts.length} product
              {selectedProducts.length !== 1 ? "s" : ""} selected
            </div>
            <div className="flex items-center gap-3">
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-dark-elevated text-gray-900 dark:text-gray-100 text-sm"
              >
                <option value="">Select Action</option>
                <option value="activate">Activate</option>
                <option value="deactivate">Deactivate</option>
                <option value="delete">Delete</option>
              </select>
              <button
                onClick={handleBulkAction}
                disabled={!bulkAction || performingBulkAction}
                className="px-4 py-2 bg-primary hover:bg-primaryDark text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {performingBulkAction ? (
                  <>
                    <Loader2 size={16} className="inline animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  "Apply"
                )}
              </button>
              <button
                onClick={() => setSelectedProducts([])}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-lg text-sm font-medium transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center text-red-800 dark:text-red-300">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
          <Package className="h-16 w-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-xl font-medium text-gray-900 dark:text-gray-200 mb-2">
            No products found
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            {search ||
            categoryFilter !== "all" ||
            brandFilter !== "all" ||
            statusFilter !== "all"
              ? "Try adjusting your filters"
              : "Get started by adding your first product"}
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-x-scroll md:overflow-x-scroll max-w-[20rem] md:max-w-[71.5vw] md:block">
              <table className="w-full min-w-[900px]">
                <thead className="bg-gray-50 dark:bg-dark-elevated border-b border-gray-200 dark:border-gray-800">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      <input
                        type="checkbox"
                        checked={selectedProducts.length === products.length}
                        onChange={handleSelectAll}
                        className="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Product
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Price
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Stock
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Rating
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  <AnimatePresence>
                    {products.map((product) => {
                      const status = getStatusBadge(product);
                      const hasVariants =
                        product.variants && product.variants.length > 0;
                      const totalStock = getTotalStock(product);
                      console.log(
                        "Product:",
                        product._id,
                        "→ category =",
                        product.category,
                        "type =",
                        typeof product.category,
                      );
                      const categoryName =
                        typeof product.category === "object"
                          ? product.category.name
                          : "Uncategorized";

                      return (
                        <motion.tr
                          key={product._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="hover:bg-gray-50 dark:hover:bg-dark-elevated/60 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <input
                              type="checkbox"
                              checked={selectedProducts.includes(product._id)}
                              onChange={() => handleSelectProduct(product._id)}
                              className="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                            />
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded bg-gray-100 dark:bg-gray-800 flex-shrink-0 overflow-hidden">
                                {product.images?.[0] ? (
                                  <Image
                                    width={500}
                                    height={500}
                                    src={product.images[0]}
                                    alt={product.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <Package size={20} />
                                  </div>
                                )}
                              </div>
                              <div>
                                <div className="font-medium text-gray-900 dark:text-gray-100">
                                  {product.title}
                                </div>
                                <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                                  {product.sku ||
                                    product.slug?.substring(0, 15) + "..."}
                                </div>
                                {product.brand && (
                                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                    {product.brand}
                                  </div>
                                )}
                                {hasVariants && (
                                  <div className="text-xs text-primary mt-1">
                                    {product.variants?.length} variant
                                    {product.variants?.length !== 1 ? "s" : ""}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-gray-900 dark:text-gray-100">
                              {categoryName}
                            </span>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="font-medium text-gray-900 dark:text-gray-100">
                              ₦{product.price.toLocaleString()}
                            </div>
                            {product.discount && product.discount.value > 0 && (
                              <div className="text-sm text-red-600 dark:text-red-400">
                                -
                                {product.discount.type === "percentage"
                                  ? `${product.discount.value}%`
                                  : `₦${product.discount.value}`}
                              </div>
                            )}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 dark:text-gray-100">
                              {totalStock}
                              {totalStock <= (product.lowStockThreshold || 5) &&
                                totalStock > 0 && (
                                  <AlertTriangle
                                    size={14}
                                    className="inline ml-1.5 text-amber-600 dark:text-amber-400"
                                  />
                                )}
                            </div>
                            {hasVariants && (
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                across {product.variants?.length} variants
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm">
                              <span className="text-gray-900 dark:text-gray-100 font-medium">
                                {product.averageRating?.toFixed(1) ?? "—"}
                              </span>
                              <span className="text-gray-500 dark:text-gray-400 ml-1">
                                ({product.reviewCount ?? 0})
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}
                            >
                              {status.label}
                            </span>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() =>
                                  handleToggleActive(
                                    product._id,
                                    product.isActive,
                                  )
                                }
                                className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                                title={
                                  product.isActive ? "Deactivate" : "Activate"
                                }
                              >
                                {product.isActive ? (
                                  <Eye size={18} />
                                ) : (
                                  <EyeOff size={18} />
                                )}
                              </button>

                              <button
                                onClick={() => handleEdit(product)}
                                className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <Pencil size={18} />
                              </button>

                              <button
                                onClick={() => handleDelete(product._id)}
                                disabled={deletingId === product._id}
                                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors disabled:opacity-50"
                                title="Delete"
                              >
                                {deletingId === product._id ? (
                                  <Loader2 size={18} className="animate-spin" />
                                ) : (
                                  <Trash2 size={18} />
                                )}
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(currentPage * itemsPerPage, pagination.total)} of{" "}
                {pagination.total} products
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-elevated disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {Array.from(
                    { length: Math.min(5, pagination.pages) },
                    (_, i) => {
                      let pageNum;
                      if (pagination.pages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= pagination.pages - 2) {
                        pageNum = pagination.pages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-4 py-2 rounded-lg transition-colors ${
                            currentPage === pageNum
                              ? "bg-primary text-white"
                              : "border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-dark-elevated"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    },
                  )}
                </div>
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(pagination.pages, p + 1))
                  }
                  disabled={currentPage === pagination.pages}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-elevated disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
