"use client";

import { Printer } from "lucide-react";
import { Order } from "@/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface InvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

export function InvoiceModal({ order, onClose }: InvoiceModalProps) {
  if (!order) return null;

  return (
    <Dialog
      open={Boolean(order)}
      onClose={onClose}
      title="KrishiHaat Pre-Order Invoice"
      description={`Transaction ID: ${order.tranId}`}
    >
      <div className="space-y-4 text-sm">
        <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Buyer</span>
            <span className="font-semibold">{order.buyerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Phone</span>
            <span>{order.buyerPhone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Delivery</span>
            <span className="text-right">
              {order.deliveryAddress}, {order.deliveryDistrict}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border p-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Harvest Batch</span>
            <span className="font-semibold text-right">{order.batchTitle}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Farm</span>
            <span>{order.farmName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Expected Harvest</span>
            <span>{formatDate(order.harvestDate)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">
              {order.quantityKg} kg × {formatBDT(order.pricePerKg)}
            </span>
            <span>{formatBDT(order.quantityKg * order.pricePerKg)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Delivery Charge</span>
            <span>{formatBDT(order.deliveryCharge)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold text-primary">
            <span>Total Paid</span>
            <span>{formatBDT(order.totalAmount)}</span>
          </div>
        </div>

        <div className="flex justify-end gap-2 print:hidden">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
