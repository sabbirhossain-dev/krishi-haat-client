"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Edit3, Trash2, Power, Upload } from "lucide-react";
import { Crop, CropCategory } from "@/types";
import { apiFetch } from "@/lib/api";
import { uploadToImgBB } from "@/lib/uploadImage";
import { CROP_CATEGORIES } from "@/lib/districts";
import { useLanguage } from "@/lib/i18n";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function AdminCropsPage() {
  const { t } = useLanguage();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Crop | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CropCategory>("Fruit");
  const [image, setImage] = useState("");
  const [season, setSeason] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToImgBB(file);
      setImage(url);
      toast.success("Crop image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCrops = () => {
    setLoading(true);
    apiFetch<{ data: Crop[] }>("/api/crops")
      .then((res) => setCrops(res.data || []))
      .catch(() => setCrops([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCrops();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setName("");
    setCategory("Fruit");
    setImage("");
    setSeason("");
    setDescription("");
    setModalOpen(true);
  };

  const openEdit = (crop: Crop) => {
    setEditing(crop);
    setName(crop.name);
    setCategory(crop.category);
    setImage(crop.image);
    setSeason(crop.season);
    setDescription(crop.description);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        category,
        image: image.trim(),
        season: season.trim(),
        description: description.trim(),
      };

      if (editing) {
        await apiFetch(`/api/crops/${editing._id}`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify(payload),
        });
        toast.success("Crop updated");
      } else {
        await apiFetch("/api/crops", {
          method: "POST",
          auth: true,
          body: JSON.stringify(payload),
        });
        toast.success("Crop added");
      }
      setModalOpen(false);
      loadCrops();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save crop");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (crop: Crop) => {
    try {
      await apiFetch(`/api/crops/${crop._id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ isActive: !crop.isActive }),
      });
      toast.success(crop.isActive ? "Crop deactivated" : "Crop activated");
      loadCrops();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/crops/${deleteId}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Crop deleted");
      setDeleteId(null);
      loadCrops();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cannot delete crop");
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">{t.adminCropsTitle}</h1>
          <p className="text-sm text-muted-foreground">
            Master crop list used by verified operators to create harvest batches
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Add Crop
        </Button>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      ) : crops.length === 0 ? (
        <EmptyState title="No crops found" description="Add your first crop to get started." />
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Crop</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Season</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {crops.map((crop) => (
                  <tr key={crop._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={crop.image}
                          alt={crop.name}
                          className="h-10 w-10 rounded-lg object-cover shrink-0"
                        />
                        <span className="font-semibold">{crop.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{crop.category}</td>
                    <td className="px-4 py-3">{crop.season}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={crop.isActive ? "active" : "inactive"} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => openEdit(crop)}>
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => toggleActive(crop)}
                        >
                          <Power className="h-3.5 w-3.5" />
                          {crop.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => setDeleteId(crop._id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Crop" : "Add New Crop"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1">
            <Label>Crop Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Category</Label>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value as CropCategory)}
              >
                {CROP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Season</Label>
              <Input
                placeholder="e.g. May to July"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Image URL or Upload</Label>
            <div className="flex gap-2">
              <Input
                placeholder="https://..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                required
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-muted px-3 text-xs font-semibold hover:bg-muted/80 shrink-0">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? "..." : "Upload"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
              </label>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editing ? "Update Crop" : "Add Crop"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmModal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Crop?"
        description="Crops already used by any harvest batch cannot be deleted."
        confirmLabel="Delete Crop"
      />
    </div>
  );
}
