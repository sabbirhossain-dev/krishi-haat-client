"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save, Upload } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { apiFetch } from "@/lib/api";
import { BD_DISTRICTS } from "@/lib/districts";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setImage(user.image || "");
      setPhone(user.phone || "");
      setDistrict(user.district || "Dhaka");
      setAddress(user.address || "");
      setFarmName(user.farmName || "");
    }
  }, [user]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey || apiKey === "your_imgbb_api_key") {
      toast.error("ImgBB API key not configured. You can paste an image URL directly.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (json?.data?.url) {
        setImage(json.data.url);
        toast.success("Image uploaded!");
      } else {
        toast.error("Image upload failed");
      }
    } catch {
      toast.error("Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/users/profile", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim(),
          phone: phone.trim(),
          district,
          address: address.trim(),
          farmName: user?.role === "operator" ? farmName.trim() : undefined,
        }),
      });
      await refreshUser();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">{t.profileTitle}</h1>
        <p className="text-sm text-muted-foreground">{t.profileSub}</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4 border-b border-border">
          <img
            src={
              image ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                user.name
              )}&background=14532d&color=fff`
            }
            alt={user.name}
            className="h-16 w-16 rounded-2xl object-cover border border-border"
          />
          <div>
            <CardTitle>{user.name}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
            <Badge className="mt-1.5 capitalize">{user.role}</Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Email (Read-only)</Label>
                <Input value={user.email} readOnly disabled />
              </div>
              <div className="space-y-1.5">
                <Label>Role (Read-only)</Label>
                <Input value={user.role} readOnly disabled className="capitalize" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="image">Profile Photo URL (or upload)</Label>
              <div className="flex gap-2">
                <Input
                  id="image"
                  placeholder="https://..."
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-muted px-3 text-xs font-semibold hover:bg-muted/80">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? "Uploading..." : "Upload"}</span>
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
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

              {user.role === "operator" && (
                <div className="space-y-1.5">
                  <Label htmlFor="farmName">Farm / Group Name</Label>
                  <Input
                    id="farmName"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">
                {user.role === "operator" ? "Farm Address" : "Delivery Address"}
              </Label>
              <Textarea
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : t.saveChanges}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
