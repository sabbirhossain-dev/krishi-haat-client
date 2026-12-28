"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { Order } from "@/types";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { useAuth } from "@/components/providers/AppProviders";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") || "";
  const refundPending = searchParams.get("refundPending") === "true";
  const { user, loading: authLoading } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !tranId) {
      setLoading(false);
      return;
    }

    apiFetch<{ data: Order }>(`/api/orders/by-tran/${tranId}`, { auth: true })
      .then((res) => setOrder(res.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [authLoading, user, tranId]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-lg text-center">
        <CardHeader>
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-primary/12 text-primary">
            {refundPending ? (
              <AlertTriangle className="h-8 w-8 text-amber-500" />
            ) : (
              <CheckCircle2 className="h-8 w-8" />
            )}
          </div>
          <CardTitle className="text-2xl">
            {refundPending
              ? "Batch Sold Out — Refund Pending"
              : "Pre-order Confirmed!"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {refundPending ? (
            <p className="text-sm text-muted-foreground">
              Another buyer completed payment for the last available kg just before your payment finished. Your payment was recorded safely and your order is marked{" "}
              <strong className="text-foreground">Refund Pending</strong>.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Thank you! Your Stripe payment was verified and your harvest pre-order is confirmed.
            </p>
          )}

          {loading ? (
            <div className="h-28 animate-pulse rounded-xl bg-muted" />
          ) : order ? (
            <div className="rounded-xl border border-border bg-muted/40 p-4 text-left text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Batch</span>
                <span className="font-semibold text-right">{order.batchTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Quantity</span>
                <span className="font-semibold">{order.quantityKg} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount Paid</span>
                <span className="font-bold text-primary">{formatBDT(order.totalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Transaction ID</span>
                <span className="font-mono text-xs">{order.tranId}</span>
              </div>
            </div>
          ) : tranId ? (
            <p className="text-xs font-mono text-muted-foreground">
              Transaction ID: {tranId}
            </p>
          ) : null}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/dashboard/user/orders">
              <Button>
                Go to My Orders
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/batches">
              <Button variant="outline">Browse More Batches</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
