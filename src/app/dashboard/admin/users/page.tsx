"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, ShieldOff, Edit3, Trash2 } from "lucide-react";
import { AppUser, UserRole } from "@/types";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { BD_DISTRICTS } from "@/lib/districts";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";

export default function AdminUsersPage() {
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<AppUser | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editDistrict, setEditDistrict] = useState("Dhaka");
  const [editRole, setEditRole] = useState<UserRole>("user");
  const [editFarmName, setEditFarmName] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = () => {
    setLoading(true);
    const qs = roleFilter ? `?role=${roleFilter}` : "";
    apiFetch<{ data: AppUser[] }>(`/api/admin/users${qs}`, { auth: true })
      .then((res) => setUsers(res.data || []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const toggleVerify = async (u: AppUser) => {
    try {
      await apiFetch(`/api/admin/users/${u._id}/verify`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ isVerified: !u.isVerified }),
      });
      toast.success(u.isVerified ? "Operator unverified" : "Operator verified");
      loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update verification");
    }
  };

  const openEdit = (u: AppUser) => {
    setEditing(u);
    setEditName(u.name || "");
    setEditPhone(u.phone || "");
    setEditDistrict(u.district || "Dhaka");
    setEditRole(u.role);
    setEditFarmName(u.farmName || "");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await apiFetch(`/api/admin/users/${editing._id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          name: editName.trim(),
          phone: editPhone.trim(),
          district: editDistrict,
          role: editRole,
          farmName: editRole === "operator" ? editFarmName.trim() : "",
        }),
      });
      toast.success("User updated successfully");
      setEditing(null);
      loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update user");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/users/${deleteId}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("User deleted successfully");
      setDeleteId(null);
      loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete user");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">{t.adminUsersTitle}</h1>
          <p className="text-sm text-muted-foreground">
            Filter accounts by role and verify farmer group operators
          </p>
        </div>
        <div className="flex w-full sm:w-auto flex-wrap gap-2">
          <Input
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-56"
          />
          <div className="w-full sm:w-44">
            <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="">All Roles</option>
              <option value="user">Buyers (User)</option>
              <option value="operator">Operators</option>
              <option value="admin">Admins</option>
            </Select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users
                  .filter((u) => {
                    const q = search.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      u.name.toLowerCase().includes(q) ||
                      u.email.toLowerCase().includes(q)
                    );
                  })
                  .map((u) => (
                  <tr key={u._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            u.image ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              u.name
                            )}&background=14532d&color=fff`
                          }
                          alt={u.name}
                          className="h-9 w-9 rounded-full object-cover shrink-0"
                        />
                        <div>
                          <p className="font-semibold">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="capitalize">
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">{u.district || "—"}</td>
                    <td className="px-4 py-3">{formatDate(u.createdAt || "")}</td>
                    <td className="px-4 py-3">
                      {u.role === "operator" ? (
                        <Badge variant={u.isVerified ? "default" : "accent"}>
                          {u.isVerified ? "Verified" : "Pending"}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        {u.role === "operator" && (
                          <Button
                            size="sm"
                            variant={u.isVerified ? "outline" : "default"}
                            onClick={() => toggleVerify(u)}
                          >
                            {u.isVerified ? (
                              <>
                                <ShieldOff className="h-3.5 w-3.5" />
                                Unverify
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Verify
                              </>
                            )}
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => openEdit(u)}>
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        {currentUser?.email !== u.email && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => setDeleteId(u._id)}
                            title="Delete User"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit User"
        description={editing?.email}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="space-y-1">
            <Label>Full Name</Label>
            <Input value={editName} onChange={(e) => setEditName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>District</Label>
              <Select value={editDistrict} onChange={(e) => setEditDistrict(e.target.value)}>
                {BD_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Role</Label>
            <Select
              value={editRole}
              onChange={(e) => setEditRole(e.target.value as UserRole)}
            >
              <option value="user">User (Buyer)</option>
              <option value="operator">Operator</option>
              <option value="admin">Admin</option>
            </Select>
          </div>
          {editRole === "operator" && (
            <div className="space-y-1">
              <Label>Farm / Group Name</Label>
              <Input
                value={editFarmName}
                onChange={(e) => setEditFarmName(e.target.value)}
              />
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmModal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete User?"
        description="This will permanently remove this user account."
        confirmLabel="Delete User"
      />
    </div>
  );
}
