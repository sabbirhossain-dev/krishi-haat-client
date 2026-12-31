"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { Order } from "@/types";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { InvoiceModal } from "@/components/dashboard/InvoiceModal";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export default function UserOrdersPage() {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  useEffect(() => {
    setLoading(true);
    const qs = statusFilter ? `?status=${statusFilter}` : "";
    apiFetch<{ data: Order[] }>(`/api/orders/my${qs}`, { auth: true })
      .then((res) => setOrders(res.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">{t.dashMyOrders}</h1>
          <p className="text-sm text-muted-foreground">
            Track status and delivery dates for all your harvest pre-orders
          </p>
        </div>
        <div className="w-48">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="dispatched">Dispatched</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="failed">Failed</option>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders found"
          description="You haven't placed any harvest pre-orders matching this filter yet."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {orders.map((order) => (
              <Card key={order._id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    {order.image && (
                      <img
                        src={order.image}
                        alt={order.batchTitle}
                        className="h-12 w-12 rounded-xl object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-foreground">{order.batchTitle}</p>
                      <p className="text-xs text-muted-foreground">{order.farmName}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{order.quantityKg} kg • {formatDate(order.harvestDate)}</span>
                    <span className="text-sm font-extrabold text-primary">
                      {formatBDT(order.totalAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex gap-1.5">
                      <StatusBadge status={order.status} />
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                    {order.paymentStatus === "paid" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setInvoiceOrder(order)}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Invoice
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Desktop Table */}
          <Card className="hidden md:block overflow-hidden">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3">Farm</th>
                  <th className="px-4 py-3">Kg</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Harvest Date</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {order.image && (
                          <img
                            src={order.image}
                            alt={order.batchTitle}
                            className="h-10 w-10 rounded-lg object-cover shrink-0"
                          />
                        )}
                        <div>
                          <p className="font-semibold text-foreground">{order.batchTitle}</p>
                          <p className="text-xs text-muted-foreground">{order.cropName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{order.farmName}</td>
                    <td className="px-4 py-3 font-semibold">{order.quantityKg} kg</td>
                    <td className="px-4 py-3 font-bold text-primary">
                      {formatBDT(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3">{formatDate(order.harvestDate)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {order.paymentStatus === "paid" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setInvoiceOrder(order)}
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Invoice
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
        </>
      )}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
