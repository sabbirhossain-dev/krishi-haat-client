"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Edit3, Trash2, Truck, CheckCircle, XCircle, Eye } from "lucide-react";
import { Batch } from "@/types";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function MyBatchesPage() {
  const { t } = useLanguage();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit modal
  const [editing, setEditing] = useState<Batch | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editTotalKg, setEditTotalKg] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editMinOrder, setEditMinOrder] = useState("");
  const [editDelivery, setEditDelivery] = useState("");
  const [saving, setSaving] = useState(false);

  // Confirm modals
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [cancelBatchId, setCancelBatchId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadBatches = () => {
    setLoading(true);
    apiFetch<{ data: Batch[] }>("/api/batches/operator/my", { auth: true })
      .then((res) => setBatches(res.data || []))
      .catch(() => setBatches([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBatches();
  }, []);

  const openEditModal = (b: Batch) => {
    setEditing(b);
    setEditTitle(b.title);
    setEditDesc(b.description);
    setEditTotalKg(String(b.totalKg));
    setEditPrice(String(b.pricePerKg));
    setEditMinOrder(String(b.minOrderKg));
    setEditDelivery(String(b.deliveryCharge));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    setSaving(true);
    try {
      await apiFetch(`/api/batches/${editing._id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDesc.trim(),
          totalKg: Number(editTotalKg),
          pricePerKg: Number(editPrice),
          minOrderKg: Number(editMinOrder),
          deliveryCharge: Number(editDelivery),
        }),
      });
      toast.success("Batch updated successfully");
      setEditing(null);
      loadBatches();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update batch");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      await apiFetch(`/api/batches/${deleteId}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Batch deleted");
      setDeleteId(null);
      loadBatches();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cannot delete batch");
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: "dispatched" | "delivered" | "cancelled") => {
    setActionLoading(true);
    try {
      await apiFetch(`/api/batches/${id}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      });
      toast.success(`Batch marked as ${status}`);
      setCancelBatchId(null);
      loadBatches();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">{t.opMyBatchesTitle}</h1>
          <p className="text-sm text-muted-foreground">
            Manage open batches, update fulfillment status, and inspect buyer orders
          </p>
        </div>
        <Link href="/dashboard/operator/add-batch">
          <Button>{t.dashAddBatch}</Button>
        </Link>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      ) : batches.length === 0 ? (
        <EmptyState
          title="No batches created yet"
          description="Create your first harvest batch once your operator account is verified."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {batches.map((b) => {
              const soldKg = b.totalKg - b.availableKg;
              return (
                <Card key={b._id}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={b.image}
                        alt={b.title}
                        className="h-12 w-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-foreground">{b.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {b.cropName} • {formatDate(b.harvestDate)}
                        </p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Sold: {soldKg} / {b.totalKg} kg</span>
                      <span className="text-sm font-extrabold text-primary">
                        {formatBDT(b.pricePerKg)}/kg
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <Link href={`/dashboard/operator/my-batches/${b._id}`}>
                        <Button size="sm" variant="outline">
                          <Eye className="h-3.5 w-3.5" />
                          Orders
                        </Button>
                      </Link>
                      {b.status === "open" && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => openEditModal(b)}>
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleStatusChange(b._id, "dispatched")}
                          >
                            <Truck className="h-3.5 w-3.5" />
                            Dispatch
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setCancelBatchId(b._id)}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => setDeleteId(b._id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                      {b.status === "dispatched" && (
                        <Button size="sm" onClick={() => handleStatusChange(b._id, "delivered")}>
                          <CheckCircle className="h-3.5 w-3.5" />
                          Mark Delivered
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Desktop Table */}
          <Card className="hidden md:block overflow-hidden">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3">Harvest Date</th>
                  <th className="px-4 py-3">Sold / Total</th>
                  <th className="px-4 py-3">Price/Kg</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {batches.map((b) => {
                  const soldKg = b.totalKg - b.availableKg;
                  return (
                    <tr key={b._id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={b.image}
                            alt={b.title}
                            className="h-10 w-10 rounded-lg object-cover shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-foreground">{b.title}</p>
                            <p className="text-xs text-muted-foreground">{b.cropName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{formatDate(b.harvestDate)}</td>
                      <td className="px-4 py-3 font-semibold">
                        {soldKg} / {b.totalKg} kg
                      </td>
                      <td className="px-4 py-3 font-bold text-primary">
                        {formatBDT(b.pricePerKg)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Link href={`/dashboard/operator/my-batches/${b._id}`}>
                            <Button size="sm" variant="outline" title="View Orders">
                              <Eye className="h-3.5 w-3.5" />
                              Orders
                            </Button>
                          </Link>

                          {b.status === "open" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openEditModal(b)}
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleStatusChange(b._id, "dispatched")}
                              >
                                <Truck className="h-3.5 w-3.5" />
                                Dispatch
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => setCancelBatchId(b._id)}
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-destructive"
                                onClick={() => setDeleteId(b._id)}
                                title="Delete Batch"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          )}

                          {b.status === "dispatched" && (
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(b._id, "delivered")}
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              Mark Delivered
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
        </>
      )}

      {/* Edit Modal */}
      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Harvest Batch"
        description="Total kg cannot be set lower than already sold kg."
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="space-y-1">
            <Label>Title</Label>
            <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
          </div>
          <div className="space-y-1">
            <Label>Description</Label>
            <Textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Total Kg</Label>
              <Input
                type="number"
                value={editTotalKg}
                onChange={(e) => setEditTotalKg(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Price / Kg</Label>
              <Input
                type="number"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Min Order Kg</Label>
              <Input
                type="number"
                value={editMinOrder}
                onChange={(e) => setEditMinOrder(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Delivery Charge</Label>
              <Input
                type="number"
                value={editDelivery}
                onChange={(e) => setEditDelivery(e.target.value)}
                required
              />
            </div>
          </div>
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

      {/* Delete Confirm */}
      <ConfirmModal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={actionLoading}
        title="Delete Harvest Batch?"
        description="This action cannot be undone. Batches with confirmed orders cannot be deleted."
        confirmLabel="Delete Batch"
      />

      {/* Cancel Batch Confirm */}
      <ConfirmModal
        open={Boolean(cancelBatchId)}
        onClose={() => setCancelBatchId(null)}
        onConfirm={() => cancelBatchId && handleStatusChange(cancelBatchId, "cancelled")}
        loading={actionLoading}
        title="Cancel Harvest Batch?"
        description="Warning: Cancelling this batch will cancel all confirmed orders and mark all paid orders as Refund Pending."
        confirmLabel="Yes, Cancel Batch"
      />
    </div>
  );
}
