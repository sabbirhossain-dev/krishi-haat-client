"use client";

import { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { PaymentRecord } from "@/types";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent } from "@/components/ui/card";

export default function UserPaymentsPage() {
  const { t } = useLanguage();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: PaymentRecord[] }>("/api/payments/my", { auth: true })
      .then((res) => setPayments(res.data || []))
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">{t.dashPaymentHistory}</h1>
        <p className="text-sm text-muted-foreground">
          All Stripe Checkout transactions for your pre-orders
        </p>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payment records yet"
          description="Your completed or attempted payments will appear here."
        />
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Crop</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-semibold">{p.cropName}</td>
                    <td className="px-4 py-3 font-bold text-primary">
                      {formatBDT(p.amount)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(p.tranId);
                          toast.success("Transaction ID copied");
                        }}
                        className="inline-flex items-center gap-1.5 hover:text-primary cursor-pointer"
                        title="Copy Transaction ID"
                      >
                        <span>{p.tranId}</span>
                        <Copy className="h-3 w-3" />
                      </button>
                    </td>
                    <td className="px-4 py-3">{p.cardType || "Stripe Card"}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3">{formatDate(p.createdAt)}</td>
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
