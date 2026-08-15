"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ShieldCheck, UserCog, Users, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import GlobalApi from "@/app/_services/GlobalApi";

const roles = [
  { value: "admin", label: "Admin" },
  { value: "faculty", label: "Faculty" },
  { value: "student", label: "Student" },
];

export default function UserManagementClient({ currentUserId }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingUserId, setSavingUserId] = useState(null);
  const [pendingRoles, setPendingRoles] = useState({});

  const adminCount = useMemo(
    () => users.filter((user) => user.role === "admin").length,
    [users],
  );

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await GlobalApi.GetUsers();
      setUsers(response.data?.result || []);
      setPendingRoles({});
    } catch (error) {
      toast.error(error.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateRole = async (user) => {
    const nextRole = pendingRoles[user.id] || user.role;

    if (nextRole === user.role) return;

    setSavingUserId(user.id);
    try {
      const response = await GlobalApi.UpdateUserRole({
        id: user.id,
        role: nextRole,
      });
      const updatedUser = response.data?.result;
      setUsers((prev) =>
        prev.map((item) => (item.id === updatedUser.id ? updatedUser : item)),
      );
      setPendingRoles((prev) => {
        const next = { ...prev };
        delete next[user.id];
        return next;
      });
      toast.success("User role updated.");
    } catch (error) {
      toast.error(error.message || "Failed to update role.");
    } finally {
      setSavingUserId(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-10 bg-slate-50/30 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h2 className="font-extrabold text-3xl tracking-tight flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <UserCog className="h-8 w-8 text-primary" />
            </div>
            Manage Users
          </h2>
          <p className="text-muted-foreground mt-1 ml-13">
            Review signed-in accounts and assign institutional access roles.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 shadow-sm">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <span className="text-xs font-black uppercase tracking-widest text-slate-500">
            {adminCount} Admin{adminCount === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-24 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-40" />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              Loading users...
            </p>
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-24 gap-4">
            <Users className="h-12 w-12 text-slate-300" />
            <p className="text-sm font-black text-slate-400 uppercase tracking-widest">
              No users found
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-900/50">
              <TableRow className="hover:bg-transparent border-slate-100 dark:border-slate-800">
                <TableHead className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">
                  User
                </TableHead>
                <TableHead className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">
                  Current Role
                </TableHead>
                <TableHead className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">
                  Assign Role
                </TableHead>
                <TableHead className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const pendingRole = pendingRoles[user.id] || user.role;
                const isDirty = pendingRole !== user.role;
                const isSaving = savingUserId === user.id;
                const isLastAdminSelf =
                  user.id === currentUserId &&
                  user.role === "admin" &&
                  adminCount <= 1;

                return (
                  <TableRow
                    key={user.id}
                    className="group hover:bg-slate-50 dark:hover:bg-slate-900/40 border-slate-100 dark:border-slate-800"
                  >
                    <TableCell className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-xs font-black uppercase">
                          {user.email?.[0] || "U"}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-black text-slate-800 dark:text-slate-100 truncate">
                            {user.email}
                          </p>
                          {user.id === currentUserId && (
                            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
                              Current user
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-8 py-5">
                      <span className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300">
                        {user.role}
                      </span>
                    </TableCell>
                    <TableCell className="px-8 py-5">
                      <select
                        value={pendingRole}
                        onChange={(event) =>
                          setPendingRoles((prev) => ({
                            ...prev,
                            [user.id]: event.target.value,
                          }))
                        }
                        disabled={isSaving || isLastAdminSelf}
                        className="h-11 min-w-36 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                      >
                        {roles.map((role) => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                    </TableCell>
                    <TableCell className="px-8 py-5 text-right">
                      <Button
                        onClick={() => updateRole(user)}
                        disabled={!isDirty || isSaving || isLastAdminSelf}
                        className="h-10 rounded-xl px-5 font-black"
                      >
                        {isSaving ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}
                        Save
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
