"use client";

import Link from "next/link";
import { useParams, useRouter, notFound } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Calendar,
  MapPin,
  Store,
  Truck,
  Package,
  ShieldCheck,
  ArrowLeft,
  CreditCard,
} from "lucide-react";
import { Batch } from "@/types";
import { apiFetch } from "@/lib/api";
import { BD_DISTRICTS } from "@/lib/districts";
import { formatBDT, formatDate } from "@/lib/utils";
import { useAuth } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/shared/StatusBadge";

export default function BatchDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [address, setAddress] = useState("");
  const [quantityKg, setQuantityKg] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    setLoading(true);
    apiFetch<{ data: Batch }>(`/api/batches/${params.id}`)
      .then((res) => {
        setBatch(res.data);
        setQuantityKg(res.data.minOrderKg || 1);
      })
      .catch(() => setMissing(true))
      .finally(() => setLoading(false));
  }, [params?.id]);

  useEffect(() => {
    if (user) {
      if (user.phone && !phone) setPhone(user.phone);
      if (user.district) setDistrict(user.district);
      if (user.address && !address) setAddress(user.address);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    );
  }

  if (missing || !batch) {
    notFound();
  }

  const harvestPassed = new Date(batch.harvestDate) <= new Date();
  const isSoldOut = batch.availableKg <= 0;
  const isClosed = batch.status !== "open";
  const cannotOrderReason = isSoldOut
    ? "This batch is Sold Out."
    : isClosed
    ? `This batch is currently ${batch.status}.`
    : harvestPassed
    ? "Pre-orders closed because the harvest date has passed."
    : null;

  const availablePercent = Math.min(
    100,
    Math.max(0, Math.round((batch.availableKg / batch.totalKg) * 100))
  );

  const validQty = Number.isInteger(Number(quantityKg)) ? Number(quantityKg) : 0;
  const subtotal = validQty * batch.pricePerKg;
  const total = subtotal + batch.deliveryCharge;

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(`/login?callbackUrl=/batches/${batch._id}`);
      return;
    }

    if (!Number.isInteger(quantityKg) || quantityKg < batch.minOrderKg) {
      toast.error(`Minimum order is ${batch.minOrderKg} kg (whole number)`);
      return;
    }
    if (quantityKg > batch.availableKg) {
      toast.error(`Maximum available is ${batch.availableKg} kg`);
      return;
    }
    if (!phone.trim() || !address.trim()) {
      toast.error("Please enter your phone number and delivery address");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ data: { checkoutUrl: string } }>("/api/orders", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          batchId: batch._id,
          quantityKg,
          buyerPhone: phone.trim(),
          deliveryDistrict: district,
          deliveryAddress: address.trim(),
        }),
      });

      if (res.data?.checkoutUrl) {
        toast.success("Redirecting to Stripe Checkout...");
        window.location.href = res.data.checkoutUrl;
      } else {
        toast.error("Unable to start checkout session");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to place pre-order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/batches"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Harvest Batches
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Batch Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
            <img
              src={batch.image}
              alt={batch.title}
              className="h-72 sm:h-96 w-full object-cover"
            />
          </div>

          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{batch.category}</Badge>
                <Badge variant="secondary">{batch.cropName}</Badge>
                <StatusBadge status={isSoldOut ? "cancelled" : batch.status} />
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                {batch.title}
              </h1>

              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {batch.description}
              </p>

              {/* Progress Bar */}
              <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <span>Available Stock</span>
                  <span className="text-primary">
                    {batch.availableKg} kg left of {batch.totalKg} kg
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${availablePercent}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 pt-2 text-sm">
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted-foreground">Price / kg</p>
                  <p className="mt-1 font-bold text-primary">{formatBDT(batch.pricePerKg)}</p>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted-foreground">Min Order</p>
                  <p className="mt-1 font-bold">{batch.minOrderKg} kg</p>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted-foreground">Delivery Fee</p>
                  <p className="mt-1 font-bold">{formatBDT(batch.deliveryCharge)}</p>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted-foreground">Harvest Date</p>
                  <p className="mt-1 font-bold">{formatDate(batch.harvestDate)}</p>
                </div>
              </div>

              {/* Operator Summary */}
              <div className="rounded-2xl border border-border bg-primary/5 p-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-primary">
                  Verified Farmer Group
                </h3>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Store className="h-4 w-4 text-primary" />
                    <span className="font-semibold">{batch.farmName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <span>{batch.operatorName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-accent" />
                    <span>{batch.district}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Pre-Order Box */}
        <div className="lg:col-span-5">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Pre-order This Harvest
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cannotOrderReason ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive">
                    {cannotOrderReason}
                  </div>
                  <Button className="w-full" disabled>
                    Pre-order Unavailable
                  </Button>
                </div>
              ) : !user ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Sign in as a buyer to reserve your kg before the harvest closes.
                  </p>
                  <Link href={`/login?callbackUrl=/batches/${batch._id}`}>
                    <Button className="w-full" size="lg">
                      Login to Pre-order Now
                    </Button>
                  </Link>
                </div>
              ) : user.role !== "user" ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm font-medium text-amber-700 dark:text-amber-300">
                  Only buyers can place orders. You are currently signed in as{" "}
                  <strong className="capitalize">{user.role}</strong>.
                </div>
              ) : (
                <form onSubmit={handleOrderSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label>Buyer Name</Label>
                      <Input value={user.name} readOnly disabled />
                    </div>
                    <div className="space-y-1">
                      <Label>Email</Label>
                      <Input value={user.email} readOnly disabled />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        placeholder="017XXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="district">Delivery District</Label>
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
                    <Label htmlFor="address">Delivery Address</Label>
                    <Textarea
                      id="address"
                      placeholder="House, Road, Area..."
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="qty">
                      Quantity (kg) — Min {batch.minOrderKg} kg, Max {batch.availableKg} kg
                    </Label>
                    <Input
                      id="qty"
                      type="number"
                      min={batch.minOrderKg}
                      max={batch.availableKg}
                      step={1}
                      value={quantityKg}
                      onChange={(e) => setQuantityKg(Number(e.target.value))}
                      required
                    />
                  </div>

                  {/* Live Price Summary */}
                  <div className="rounded-xl border border-border bg-muted/50 p-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {validQty} kg × {formatBDT(batch.pricePerKg)}
                      </span>
                      <span className="font-semibold">{formatBDT(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground inline-flex items-center gap-1">
                        <Truck className="h-3.5 w-3.5" /> Delivery Charge
                      </span>
                      <span className="font-semibold">{formatBDT(batch.deliveryCharge)}</span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold text-primary">
                      <span>Total Payable</span>
                      <span>{formatBDT(total)}</span>
                    </div>
                  </div>

                  <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                    <CreditCard className="h-4 w-4" />
                    {submitting ? "Starting Stripe Checkout..." : "Pre-order & Pay with Stripe"}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground inline-flex items-center justify-center gap-1 w-full">
                    <Calendar className="h-3.5 w-3.5" />
                    Dispatched on or after {formatDate(batch.harvestDate)}
                  </p>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
