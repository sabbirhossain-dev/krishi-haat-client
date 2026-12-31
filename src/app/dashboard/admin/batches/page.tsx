"use client";

import { useEffect, useState } from "react";
import { Batch } from "@/types";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export default function AdminBatchesPage() {
  const { t } = useLanguage();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = statusFilter ? `?status=${statusFilter}` : "";
    apiFetch<{ data: Batch[] }>(`/api/admin/batches${qs}`, { auth: true })
      .then((res) => setBatches(res.data || []))
      .catch(() => setBatches([]))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">{t.adminBatchesTitle}</h1>
          <p className="text-sm text-muted-foreground">
            Platform-wide read-only overview of every operator batch
          </p>
        </div>
        <div className="flex w-full sm:w-auto flex-wrap gap-2">
          <Input
            placeholder="Search batch, crop or farm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-56"
          />
          <div className="w-full sm:w-44">
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="dispatched">Dispatched</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      ) : batches.length === 0 ? (
        <EmptyState title="No batches found" />
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3">Operator / Farm</th>
                  <th className="px-4 py-3">Crop</th>
                  <th className="px-4 py-3">Harvest Date</th>
                  <th className="px-4 py-3">Sold / Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {batches
                  .filter((b) => {
                    const q = search.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      b.title.toLowerCase().includes(q) ||
                      b.cropName.toLowerCase().includes(q) ||
                      b.farmName.toLowerCase().includes(q)
                    );
                  })
                  .map((b) => (
                  <tr key={b._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-semibold">{b.title}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{b.farmName}</p>
                      <p className="text-xs text-muted-foreground">{b.operatorEmail}</p>
                    </td>
                    <td className="px-4 py-3">{b.cropName}</td>
                    <td className="px-4 py-3">{formatDate(b.harvestDate)}</td>
                    <td className="px-4 py-3 font-semibold">
                      {b.totalKg - b.availableKg} / {b.totalKg} kg
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.status} />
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
