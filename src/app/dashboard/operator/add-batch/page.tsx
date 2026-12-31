"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, PlusCircle, Sparkles, Upload } from "lucide-react";
import { Crop } from "@/types";
import { apiFetch } from "@/lib/api";
import { uploadToImgBB } from "@/lib/uploadImage";
import { BD_DISTRICTS } from "@/lib/districts";
import { useAuth } from "@/components/providers/AppProviders";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function AddBatchPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [cropId, setCropId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [district, setDistrict] = useState("Rajshahi");
  const [harvestDate, setHarvestDate] = useState("");
  const [totalKg, setTotalKg] = useState("");
  const [pricePerKg, setPricePerKg] = useState("");
  const [minOrderKg, setMinOrderKg] = useState("");
  const [deliveryCharge, setDeliveryCharge] = useState("80");
  const [submitting, setSubmitting] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToImgBB(file);
      setImage(url);
      toast.success("Batch image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateDescription = async () => {
    const selectedCrop = crops.find((c) => c._id === cropId);
    if (!selectedCrop) {
      toast.error("Select a crop first");
      return;
    }
    setGeneratingAI(true);
    try {
      const res = await apiFetch<{ data: { description: string } }>(
        "/api/ai/describe-batch",
        {
          method: "POST",
          auth: true,
          body: JSON.stringify({
            cropName: selectedCrop.name,
            district,
            keywords: title.trim() || "freshly harvested, direct from farmer cooperative",
          }),
        }
      );
      if (res.data?.description) {
        setDescription(res.data.description);
        toast.success("AI description generated!");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not generate description");
    } finally {
      setGeneratingAI(false);
    }
  };

  useEffect(() => {
    apiFetch<{ data: Crop[] }>("/api/crops?activeOnly=true")
      .then((res) => {
        setCrops(res.data || []);
        if (res.data?.[0]) setCropId(res.data[0]._id);
      })
      .catch(() => setCrops([]));
  }, []);

  if (user && !user.isVerified) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-500/40 bg-amber-500/12 p-6 text-amber-800 dark:text-amber-200 flex gap-3">
        <AlertTriangle className="h-6 w-6 shrink-0" />
        <div>
          <h2 className="font-bold">Verification Required</h2>
          <p className="mt-1 text-sm">
            Your account is waiting for admin verification. You can create batches after you are verified.
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropId) {
      toast.error("Please select an active crop");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/api/batches", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          cropId,
          title: title.trim(),
          description: description.trim(),
          image: image.trim(),
          district,
          harvestDate,
          totalKg: Number(totalKg),
          pricePerKg: Number(pricePerKg),
          minOrderKg: Number(minOrderKg),
          deliveryCharge: Number(deliveryCharge),
        }),
      });
      toast.success("Harvest batch created successfully!");
      router.push("/dashboard/operator/my-batches");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create batch");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">{t.opAddBatchTitle}</h1>
        <p className="text-sm text-muted-foreground">
          Publish an upcoming harvest for city buyers to pre-order
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Batch Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Operator</Label>
                <Input value={user?.name || ""} readOnly disabled />
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input value={user?.email || ""} readOnly disabled />
              </div>
              <div className="space-y-1">
                <Label>Farm Name</Label>
                <Input value={user?.farmName || ""} readOnly disabled />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="cropId">Crop (Active Only)</Label>
                <Select
                  id="cropId"
                  value={cropId}
                  onChange={(e) => setCropId(e.target.value)}
                  required
                >
                  {crops.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.category})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="district">District</Label>
                <Select
                  id="district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                >
                  {BD_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="title">Batch Title</Label>
              <Input
                id="title"
                placeholder="e.g. Rajshahi Himsagar Mango, Early Harvest"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="description">Description</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleGenerateDescription}
                  disabled={generatingAI}
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  {generatingAI ? "Writing..." : "Write with AI"}
                </Button>
              </div>
              <Textarea
                id="description"
                placeholder="Details about farm quality, harvesting method, and packaging..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="image">Image URL or Upload</Label>
                <div className="flex gap-2">
                  <Input
                    id="image"
                    placeholder="https://..."
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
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
                <Label htmlFor="harvestDate">Expected Harvest Date</Label>
                <Input
                  id="harvestDate"
                  type="date"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="space-y-1">
                <Label htmlFor="totalKg">Total Kg</Label>
                <Input
                  id="totalKg"
                  type="number"
                  min={1}
                  value={totalKg}
                  onChange={(e) => setTotalKg(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="pricePerKg">Price/Kg (BDT)</Label>
                <Input
                  id="pricePerKg"
                  type="number"
                  min={1}
                  value={pricePerKg}
                  onChange={(e) => setPricePerKg(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="minOrderKg">Min Order (Kg)</Label>
                <Input
                  id="minOrderKg"
                  type="number"
                  min={1}
                  value={minOrderKg}
                  onChange={(e) => setMinOrderKg(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="deliveryCharge">Delivery (BDT)</Label>
                <Input
                  id="deliveryCharge"
                  type="number"
                  min={0}
                  value={deliveryCharge}
                  onChange={(e) => setDeliveryCharge(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
              <PlusCircle className="h-4 w-4" />
              {submitting ? "Creating Batch..." : "Publish Harvest Batch"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
