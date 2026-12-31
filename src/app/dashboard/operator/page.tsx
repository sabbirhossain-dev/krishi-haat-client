"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, Sprout, Scale, CreditCard, AlertTriangle, PlusCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/components/providers/AppProviders";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";

interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
}

export default function OperatorDashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: OperatorStats }>("/api/operator/stats", { auth: true })
      .then((res) => setStats(res.data))
      .catch(() =>
        setStats({ totalBatches: 0, openBatches: 0, totalKgSold: 0, totalRevenue: 0 })
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">
            {t.opOverviewTitle}
          </h1>
          <p className="text-sm text-muted-foreground">
            {user?.farmName || user?.name} — Manage harvest batches and buyer orders
          </p>
        </div>
        {user?.isVerified && (
          <Link href="/dashboard/operator/add-batch">
            <Button>
              <PlusCircle className="h-4 w-4" />
              {t.dashAddBatch}
            </Button>
          </Link>
        )}
      </div>

      {user && !user.isVerified && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/12 p-4 text-amber-800 dark:text-amber-200">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="text-sm font-medium">{t.opPendingBanner}</div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard title={t.statTotalBatches} value={stats?.totalBatches ?? 0} icon={Package} />
          <StatsCard title={t.statOpenBatches} value={stats?.openBatches ?? 0} icon={Sprout} />
          <StatsCard
            title={t.statTotalKgSold}
            value={`${stats?.totalKgSold ?? 0} kg`}
            icon={Scale}
          />
          <StatsCard
            title={t.statTotalRevenue}
            value={formatBDT(stats?.totalRevenue ?? 0)}
            icon={CreditCard}
          />
        </div>
      )}
    </div>
  );
}
