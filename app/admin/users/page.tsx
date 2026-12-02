/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { useSession } from "next-auth/react";
import UsersStatsCards from "@/app/components/AdminUsers.tsx/UsersStatsCards";
import UsersTableControls from "@/app/components/AdminUsers.tsx/UsersTableControls";
import UsersTable from "@/app/components/AdminUsers.tsx/UsersTable";
import UserEditModal from "@/app/components/AdminUsers.tsx/UserEditModal";
import UserDeleteConfirmModal from "@/app/components/AdminUsers.tsx/UserDeleteConfirmModal";

// ────────────────────────────────────────────────
//  Types
// ────────────────────────────────────────────────
interface User {
  _id: string;
  firstName: string;
  lastName?: string;
  email: string;
  role: "user" | "admin";
  isActive: boolean;
  createdAt: string;
  avatar?: string;
}

type BulkAction = "toggleStatus" | "changeRole";
type RoleValue = "user" | "admin";
type StatusValue = boolean;

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "user" | "admin">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "banned">(
    "all",
  );

  const [bulkAction, setBulkAction] = useState<BulkAction | "">("");
  const [bulkValue, setBulkValue] = useState<RoleValue | StatusValue | "">("");
  const [bulkLoading, setBulkLoading] = useState(false);

  const [editUser, setEditUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ role: "", isActive: true });
  const [editLoading, setEditLoading] = useState(false);

  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { data: session } = useSession();
  const currentUserEmail = session?.user?.email;

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (searchTerm) params.set("search", searchTerm);
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (statusFilter !== "all") {
        params.set("isActive", statusFilter === "active" ? "true" : "false");
      }

      const res = await fetch(`/api/admin/users?${params}`);
      if (!res.ok) throw new Error("Failed to load users");

      const data = await res.json();

      const filtered = (data.users || []).filter(
        (u: User) => u.email !== currentUserEmail,
      );

      setUsers(filtered);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [searchTerm, roleFilter, statusFilter, currentUserEmail]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const allSelected = users.length > 0 && selectedIds.size === users.length;
  const someSelected = selectedIds.size > 0 && selectedIds.size < users.length;

  const toggleSelectAll = () => {
    if (allSelected || someSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(users.map((u) => u._id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedIds.size === 0) return;
    setBulkLoading(true);

    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userIds: Array.from(selectedIds),
          action: bulkAction,
          value: bulkValue,
        }),
      });

      if (!res.ok) throw new Error("Bulk action failed");

      await fetchUsers();
      setSelectedIds(new Set());
      setBulkAction("");
      setBulkValue("");
    } catch (err: any) {
      alert(err.message || "Bulk action failed");
    } finally {
      setBulkLoading(false);
    }
  };

  const openEditModal = (user: User) => {
    setEditUser(user);
    setEditForm({ role: user.role, isActive: user.isActive });
  };

  const closeEditModal = () => {
    setEditUser(null);
    setEditForm({ role: "", isActive: true });
  };

  const handleEditChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>,
  ) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: name === "isActive" ? value === "true" : value,
    }));
  };

  const handleSaveEdit = async () => {
    if (!editUser) return;
    setEditLoading(true);

    try {
      const res = await fetch(`/api/admin/users/${editUser._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to update user");
      }

      await fetchUsers();
      closeEditModal();
    } catch (err: any) {
      alert(err.message || "Update failed");
    } finally {
      setEditLoading(false);
    }
  };

  const openDeleteConfirm = (user: User) => {
    setDeleteUser(user);
  };

  const closeDeleteConfirm = () => {
    setDeleteUser(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteUser) return;
    setDeleteLoading(true);

    try {
      const res = await fetch(`/api/admin/users/${deleteUser._id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      await fetchUsers();
      closeDeleteConfirm();
      if (editUser?._id === deleteUser._id) closeEditModal();
    } catch (err: any) {
      alert(err.message || "Delete failed");
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const fullName = `${user.firstName} ${user.lastName || ""}`.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        fullName.includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [users, searchTerm]);

  const stats = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => u.role === "admin").length;
    const active = users.filter((u) => u.isActive).length;
    const banned = total - active;

    return { total, admins, active, banned };
  }, [users]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-bg dark:to-dark-surface text-gray-900 dark:text-gray-100 p-4 sm:p-6 lg:p-5">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-gradient-to-br from-primary to-primaryDark rounded-xl shadow-lg shadow-primary/20">
              <Users className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary to-primaryDark bg-clip-text text-transparent">
                User Management
              </h1>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">
                Manage users, roles, and account status
              </p>
            </div>
          </div>
        </motion.div>

        <UsersStatsCards stats={stats} />

        <UsersTableControls
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          roleFilter={roleFilter}
          setRoleFilter={setRoleFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          selectedIds={selectedIds}
          bulkAction={bulkAction}
          setBulkAction={setBulkAction}
          bulkValue={bulkValue}
          setBulkValue={setBulkValue}
          bulkLoading={bulkLoading}
          handleBulkAction={handleBulkAction}
          allSelected={allSelected}
          someSelected={someSelected}
          toggleSelectAll={toggleSelectAll}
        />

        <UsersTable
          loading={loading}
          error={error}
          filteredUsers={filteredUsers}
          selectedIds={selectedIds}
          toggleSelect={toggleSelect}
          openEditModal={openEditModal}
        />

        <UserEditModal
          editUser={editUser}
          editForm={editForm}
          editLoading={editLoading}
          closeEditModal={closeEditModal}
          handleEditChange={handleEditChange}
          handleSaveEdit={handleSaveEdit}
          openDeleteConfirm={openDeleteConfirm}
        />

        <UserDeleteConfirmModal
          deleteUser={deleteUser}
          deleteLoading={deleteLoading}
          closeDeleteConfirm={closeDeleteConfirm}
          handleConfirmDelete={handleConfirmDelete}
        />
      </div>
    </div>
  );
}
