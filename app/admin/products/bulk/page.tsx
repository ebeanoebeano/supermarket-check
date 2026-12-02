// app/components/admin/BulkUploadProducts.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Download,
} from "lucide-react";

// Dynamically import xlsx to avoid SSR issues
const BulkUploadProducts = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasHeaders, setHasHeaders] = useState(true);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const validTypes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
        "text/csv",
        "application/json",
      ];

      if (!validTypes.includes(selectedFile.type)) {
        setError("Please upload an Excel (.xlsx, .xls) or CSV file");
        return;
      }

      setFile(selectedFile);
      setError(null);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file first");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("hasHeaders", hasHeaders.toString());

      const response = await fetch("/api/admin/items/bulk", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = async () => {
    // Dynamically import xlsx only when needed (client-side)
    const XLSX = await import("xlsx");

    // Create Excel template
    const templateData = [
      [
        "title",
        "slug",
        "price",
        "stockQuantity",
        "category",
        "brand",
        "description",
        "features",
        "tags",
        "sku",
      ],
      [
        "iPhone 15 Pro",
        "iphone-15-pro",
        "129999",
        "50",
        "Smartphones",
        "Apple",
        "Latest iPhone with A17 chip",
        "A17 Chip,5G,OLED Display",
        "apple,iphone,smartphone",
        "SKU-APPLE-IP15PRO",
      ],
      [
        "Samsung Galaxy S24",
        "samsung-galaxy-s24",
        "99999",
        "30",
        "Smartphones",
        "Samsung",
        "Flagship Samsung phone",
        "Snapdragon 8 Gen 3,AMOLED",
        "samsung,android,smartphone",
        "SKU-SAMSUNG-S24",
      ],
      [
        "LG Split AC 1.5HP",
        "lg-split-ac-15hp",
        "519000",
        "12",
        "Air Conditioners",
        "LG",
        "Dual inverter AC",
        "Inverter,Energy Saving",
        "lg,ac,air-conditioner",
        "SKU-LG-AC15",
      ],
      [
        'Sony Bravia 65" 4K TV',
        "sony-bravia-65-4k",
        "899000",
        "15",
        "Televisions",
        "Sony",
        "4K OLED Smart TV",
        "OLED,Android TV,Dolby Atmos",
        "sony,tv,television",
        "SKU-SONY-TV65",
      ],
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products Template");

    // Download
    XLSX.writeFile(workbook, "product-upload-template.xlsx");
  };

  const downloadCSVTemplate = () => {
    const csvContent = [
      "title,slug,price,stockQuantity,category,brand,description,features,tags,sku",
      "iPhone 15 Pro,iphone-15-pro,129999,50,Smartphones,Apple,Latest iPhone with A17 chip,A17 Chip|5G|OLED Display,apple|iphone|smartphone,SKU-APPLE-IP15PRO",
      "Samsung Galaxy S24,samsung-galaxy-s24,99999,30,Smartphones,Samsung,Flagship Samsung phone,Snapdragon 8 Gen 3|AMOLED,samsung|android|smartphone,SKU-SAMSUNG-S24",
      "LG Split AC 1.5HP,lg-split-ac-15hp,519000,12,Air Conditioners,LG,Dual inverter AC,Inverter|Energy Saving,lg|ac|air-conditioner,SKU-LG-AC15",
      'Sony Bravia 65" 4K TV,sony-bravia-65-4k,899000,15,Televisions,Sony,4K OLED Smart TV,OLED|Android TV|Dolby Atmos,sony|tv|television,SKU-SONY-TV65',
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "product-upload-template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Bulk Upload Products
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Upload an Excel or CSV file to create multiple products at once.
          Images can be added later.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Upload File
          </h2>

          <div className="space-y-4">
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                file
                  ? "border-primary bg-primary/5"
                  : "border-gray-300 dark:border-gray-600 hover:border-primary"
              }`}
            >
              <input
                type="file"
                id="file-upload"
                className="hidden"
                accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                onChange={handleFileChange}
                disabled={uploading}
              />

              <label htmlFor="file-upload" className="cursor-pointer">
                <div className="flex flex-col items-center">
                  <div className="p-3 rounded-full bg-primary/10 mb-4">
                    <FileSpreadsheet className="h-8 w-8 text-primary" />
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-2">
                    {file ? file.name : "Choose Excel or CSV file"}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    Click to browse or drag and drop
                  </p>
                  <button
                    type="button"
                    className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    Select File
                  </button>
                </div>
              </label>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="hasHeaders"
                checked={hasHeaders}
                onChange={(e) => setHasHeaders(e.target.checked)}
                className="rounded text-primary focus:ring-primary"
              />
              <label
                htmlFor="hasHeaders"
                className="text-sm text-gray-700 dark:text-gray-300"
              >
                First row contains column headers
              </label>
            </div>

            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className={`w-full py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                !file || uploading
                  ? "bg-gray-300 dark:bg-gray-700 cursor-not-allowed"
                  : "bg-primary hover:bg-primary/90 text-white"
              }`}
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={20} />
                  Upload Products
                </>
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
                  <p className="text-red-700 dark:text-red-300">{error}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Templates Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Download Templates
          </h2>

          <div className="space-y-4">
            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Excel Template (.xlsx)
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Download and fill this Excel template with your product data
              </p>
              <button
                onClick={downloadTemplate}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 flex items-center gap-2"
              >
                <Download size={16} />
                Download Excel Template
              </button>
            </div>

            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                CSV Template (.csv)
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Simple CSV format for easy editing
              </p>
              <button
                onClick={downloadCSVTemplate}
                className="px-4 py-2 bg-gray-800 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-900 dark:hover:bg-gray-600 flex items-center gap-2"
              >
                <Download size={16} />
                Download CSV Template
              </button>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <h3 className="font-medium text-blue-900 dark:text-blue-300 mb-2">
                Required Fields
              </h3>
              <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
                <li>
                  • <strong>title</strong> - Product title (required)
                </li>
                <li>
                  • <strong>price</strong> - Product price (required, must be
                  positive)
                </li>
                <li>
                  • <strong>stockQuantity</strong> - Available stock (required,
                  minimum 0)
                </li>
                <li>
                  • <strong>category</strong> - Category name or slug (required)
                </li>
                <li>
                  • <strong>slug</strong> - URL slug (auto-generated if empty)
                </li>
                <li>
                  • <strong>brand</strong> - Brand name (optional)
                </li>
                <li>
                  • <strong>description</strong> - Product description
                  (optional)
                </li>
                <li>
                  • <strong>features</strong> - Comma or pipe-separated features
                  (optional)
                </li>
                <li>
                  • <strong>tags</strong> - Comma or pipe-separated tags
                  (optional)
                </li>
                <li>
                  • <strong>sku</strong> - SKU code (auto-generated if empty)
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
              <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Upload Complete
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {result.message}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {result.summary.total}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Total Rows
              </div>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-700 dark:text-green-400">
                {result.summary.created}
              </div>
              <div className="text-sm text-green-600 dark:text-green-300">
                Created
              </div>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-red-700 dark:text-red-400">
                {result.summary.failed}
              </div>
              <div className="text-sm text-red-600 dark:text-red-300">
                Failed
              </div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                {result.summary.successRate}
              </div>
              <div className="text-sm text-blue-600 dark:text-blue-300">
                Success Rate
              </div>
            </div>
          </div>

          {result.errors.length > 0 && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                Errors:
              </h4>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {result.errors.map((error: string, index: number) => (
                  <div
                    key={index}
                    className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-800 rounded-lg"
                  >
                    <p className="text-sm text-red-700 dark:text-red-300">
                      {error}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>Note:</strong> Products were created without images. You
              can add images later by editing each product.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default BulkUploadProducts;
