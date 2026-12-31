"use client";

import { useEffect, useState } from "react";
import { Users, Store, Package, CreditCard } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface AdminStats {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  totalRevenue: number;
  revenueByCategory: Array<{ category: string; revenue: number; transactions: number }>;
}

export default function AdminDashboardPage() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: AdminStats }>("/api/admin/stats", { auth: true })
      .then((res) => setStats(res.data))
      .catch(() =>
        setStats({
          totalUsers: 0,
          totalOperators: 0,
          pendingOperators: 0,
          totalBatches: 0,
          totalRevenue: 0,
          revenueByCategory: [],
        })
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">
          {t.adminAnalyticsTitle}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t.adminAnalyticsSub}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCard title={t.statTotalUsers} value={stats?.totalUsers ?? 0} icon={Users} />
            <StatsCard
              title={t.statTotalOperators}
              value={stats?.totalOperators ?? 0}
              subtitle={`${stats?.pendingOperators ?? 0} waiting verification`}
              icon={Store}
            />
            <StatsCard title={t.statTotalBatches} value={stats?.totalBatches ?? 0} icon={Package} />
            <StatsCard
              title={t.statTotalRevenue}
              value={formatBDT(stats?.totalRevenue ?? 0)}
              icon={CreditCard}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t.adminRevenueChartTitle}</CardTitle>
              <CardDescription>
                Sum of valid payments grouped by crop category (BDT)
              </CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              {stats?.revenueByCategory && stats.revenueByCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.revenueByCategory}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="category" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip
                      formatter={(value) => formatBDT(Number(value ?? 0))}
                    />
                    <Bar dataKey="revenue" fill="#14532d" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  No valid payment data available for chart yet.
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
