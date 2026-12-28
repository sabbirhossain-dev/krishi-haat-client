"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ShoppingBag, Scale, Package, CreditCard } from "lucide-react";
import { Batch, Order } from "@/types";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent } from "@/components/ui/card";

interface BatchOrdersPayload {
  batch: Batch;
  orders: Order[];
  summary: {
    totalOrders: number;
    totalKgSold: number;
    kgLeft: number;
    revenue: number;
  };
}

export default function BatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<BatchOrdersPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    apiFetch<{ data: BatchOrdersPayload }>(`/api/batches/${params.id}/orders`, {
      auth: true,
    })
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />;
  }

  if (!data) {
    return (
      <EmptyState
        title="Batch orders unavailable"
        description="This batch could not be found or you do not own it."
      />
    );
  }

  const { batch, orders, summary } = data;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/operator/my-batches"
          className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Batches
        </Link>
        <h1 className="text-2xl font-extrabold text-foreground">{batch.title}</h1>
        <p className="text-sm text-muted-foreground">
          Buyer pre-order manifest for this batch
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Orders" value={summary.totalOrders} icon={ShoppingBag} />
        <StatsCard title="Total Kg Sold" value={`${summary.totalKgSold} kg`} icon={Scale} />
        <StatsCard title="Kg Left" value={`${summary.kgLeft} kg`} icon={Package} />
        <StatsCard title="Revenue" value={formatBDT(summary.revenue)} icon={CreditCard} />
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No buyers yet"
          description="Buyers who pre-order this batch will appear in this list."
        />
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Delivery District & Address</th>
                  <th className="px-4 py-3">Kg</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-semibold">{o.buyerName}</td>
                    <td className="px-4 py-3">{o.buyerPhone}</td>
                    <td className="px-4 py-3">
                      <span className="font-medium">{o.deliveryDistrict}</span> —{" "}
                      <span className="text-muted-foreground">{o.deliveryAddress}</span>
                    </td>
                    <td className="px-4 py-3 font-semibold">{o.quantityKg} kg</td>
                    <td className="px-4 py-3 font-bold text-primary">
                      {formatBDT(o.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
