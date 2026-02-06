"use client";

import { useState, useEffect } from "react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { Shield, User, Scale } from "lucide-react";

type UserListItem = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "CLIENT" | "LAWYER" | "ADMIN";
  status?: string;
};

export default function AllUsersList() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<"ALL" | "CLIENT" | "LAWYER" | "ADMIN">("ALL");

  const loadUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const changeRole = async (userId: string, newRole: "ADMIN" | "CLIENT" | "LAWYER") => {
    const action = newRole === "ADMIN" ? "promote to Admin" : "change role";
    if (!confirm(`Are you sure you want to ${action}?`)) return;

    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      toast.success(`Role updated to ${newRole}`);
      loadUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update role");
    }
  };

  const filteredUsers = users.filter(
    (u) => roleFilter === "ALL" || u.role === roleFilter
  );

  if (loading) return <div className="py-16 text-center">Loading users...</div>;

  return (
    <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-slate-900">All Users</h2>

        <div className="flex rounded-lg bg-slate-100 p-1">
          {(["ALL", "CLIENT", "LAWYER", "ADMIN"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                roleFilter === r
                  ? "bg-white shadow-sm text-slate-900"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              {r === "ALL" ? "All" : r}
            </button>
          ))}
        </div>
      </div>

      {/* Table / Cards */}
      <div className="divide-y divide-slate-100">
        {filteredUsers.length === 0 ? (
          <div className="py-16 text-center text-slate-500">No users found</div>
        ) : (
          filteredUsers.map((user) => (
            <div
              key={user.id}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-700 font-medium">
                  {user.firstName[0]}
                  {user.lastName?.[0]}
                </div>
                <div>
                  <div className="font-medium text-slate-900">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="text-sm text-slate-600">{user.email}</div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    user.role === "ADMIN"
                      ? "bg-purple-100 text-purple-800"
                      : user.role === "LAWYER"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {user.role}
                </span>

                <div className="flex gap-3">
                  {user.role !== "ADMIN" && (
                    <button
                      onClick={() => changeRole(user.id, "ADMIN")}
                      className="rounded border border-purple-600 px-3 py-1.5 text-sm font-medium text-purple-700 hover:bg-purple-50"
                    >
                      Make Admin
                    </button>
                  )}

                  {user.role === "ADMIN" && (
                    <button
                      onClick={() => changeRole(user.id, "CLIENT")}
                      className="rounded border border-red-600 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                    >
                      Remove Admin
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}