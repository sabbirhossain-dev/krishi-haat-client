"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag, Truck, Package, CreditCard, ArrowRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface UserStats {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
}

export default function UserDashboardPage() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: UserStats }>("/api/user/stats", { auth: true })
      .then((res) => setStats(res.data))
      .catch(() =>
        setStats({ totalOrders: 0, activeOrders: 0, totalKgPurchased: 0, totalSpent: 0 })
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">{t.userOverviewTitle}</h1>
          <p className="text-sm text-muted-foreground">
            {t.userOverviewSub}
          </p>
        </div>
        <Link href="/batches">
          <Button>
            {t.browseHarvests}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title={t.statTotalOrders}
            value={stats?.totalOrders ?? 0}
            icon={ShoppingBag}
          />
          <StatsCard
            title={t.statActiveOrders}
            value={stats?.activeOrders ?? 0}
            subtitle="Confirmed & Dispatched"
            icon={Truck}
          />
          <StatsCard
            title={t.statTotalKgPurchased}
            value={`${stats?.totalKgPurchased ?? 0} kg`}
            icon={Package}
          />
          <StatsCard
            title={t.statTotalSpent}
            value={formatBDT(stats?.totalSpent ?? 0)}
            icon={CreditCard}
          />
        </div>
      )}

      <Card>
        <CardContent className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-foreground">
              Need help finding the right harvest?
            </h3>
            <p className="text-sm text-muted-foreground">
              Ask our Gemini-powered AI Harvest Assistant for live recommendations.
            </p>
          </div>
          <Link href="/ai-assistant">
            <Button variant="outline">Open AI Assistant</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
