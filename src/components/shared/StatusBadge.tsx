import { Badge } from "@/components/ui/badge";

const statusStyles: Record<string, "default" | "accent" | "destructive" | "info" | "secondary"> = {
  open: "default",
  confirmed: "default",
  paid: "default",
  VALID: "default",
  active: "default",
  dispatched: "info",
  delivered: "secondary",
  pending: "accent",
  unpaid: "accent",
  refund_pending: "accent",
  cancelled: "destructive",
  failed: "destructive",
  FAILED: "destructive",
  CANCELLED: "destructive",
  inactive: "destructive",
};

export function StatusBadge({ status }: { status: string }) {
  const variant = statusStyles[status] || "secondary";
  const label = status.replace(/_/g, " ");
  return (
    <Badge variant={variant} className="capitalize">
      {label}
    </Badge>
  );
}
