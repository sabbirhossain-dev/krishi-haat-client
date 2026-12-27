"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Sprout,
  ArrowRight,
  ShoppingBasket,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Leaf,
  MapPin,
} from "lucide-react";
import { Batch } from "@/types";
import { apiFetch } from "@/lib/api";
import { BatchCard } from "@/components/batches/BatchCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/lib/i18n";

const SEASONAL_CROPS = [
  {
    name: "Himsagar Mango",
    origin: "Rajshahi & Chapai",
    season: "May – Jul",
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&q=80",
  },
  {
    name: "Bombai Lychee",
    origin: "Dinajpur",
    season: "May – Jun",
    image: "https://images.unsplash.com/photo-1591616455264-b5e7f6d6c3e9?w=600&q=80",
  },
  {
    name: "Chinigura Rice",
    origin: "Dinajpur & Naogaon",
    season: "Nov – Jan",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80",
  },
  {
    name: "Sundarbans Honey",
    origin: "Satkhira",
    season: "Mar – May",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80",
  },
];

export default function HomePage() {
  const { t } = useLanguage();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ batches: Batch[] }>("/api/batches?status=open&inStock=true&limit=6")
      .then((res) => setBatches(res.batches || []))
      .catch(() => setBatches([]))
      .finally(() => setLoading(false));
  }, []);

  const steps = [
    { icon: Sprout, title: t.step1Title, desc: t.step1Desc },
    { icon: ShoppingBasket, title: t.step2Title, desc: t.step2Desc },
    { icon: ShieldCheck, title: t.step3Title, desc: t.step3Desc },
    { icon: Truck, title: t.step4Title, desc: t.step4Desc },
  ];

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                <Leaf className="h-3.5 w-3.5" />
                {t.heroBadge}
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl leading-tight">
                {t.heroTitle}
              </h1>
              <p className="max-w-2xl text-base text-muted-foreground sm:text-lg leading-relaxed">
                {t.heroSubtitle}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/batches">
                  <Button size="lg">
                    {t.browseHarvests}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="lg" variant="outline">
                    {t.sellHarvest}
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-3 shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1553279768-865429fa0078?w=900&q=80"
                  alt="Fresh Rajshahi Harvest"
                  className="h-72 w-full rounded-2xl object-cover sm:h-80"
                />
                <div className="mt-3 flex items-center justify-between rounded-xl bg-muted/70 px-4 py-3 text-sm">
                  <div>
                    <p className="font-bold text-foreground">100% Traceable Origin</p>
                    <p className="text-xs text-muted-foreground">Verified farmer cooperatives</p>
                  </div>
                  <span className="rounded-lg bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                    Zero Middlemen
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Open Harvest Batches (6 latest) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
              {t.openBatchesTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{t.openBatchesSub}</p>
          </div>
          <Link href="/batches">
            <Button variant="outline">
              {t.viewAllBatches}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 animate-pulse rounded-2xl border border-border bg-card"
              />
            ))}
          </div>
        ) : batches.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            No open harvest batches available right now. Check back soon!
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, idx) => (
              <BatchCard key={batch._id} batch={batch} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* How KrishiHaat Works */}
      <section className="border-y border-border bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
              {t.howItWorksTitle}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{t.howItWorksSub}</p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <Card key={i} className="relative">
                  <CardContent className="p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/12 text-primary">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-extrabold text-accent">
                        STEP 0{i + 1}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-foreground">{step.title}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                      {step.desc}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Crops in Season + Why Farmers */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
            {t.cropsInSeasonTitle}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{t.cropsInSeasonSub}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SEASONAL_CROPS.map((item) => (
            <Card key={item.name} className="overflow-hidden">
              <img
                src={item.image}
                alt={item.name}
                className="h-40 w-full object-cover"
              />
              <CardContent className="p-4">
                <h3 className="font-bold text-foreground">{item.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {item.origin}
                </p>
                <p className="mt-1 text-xs font-semibold text-accent">
                  Season: {item.season}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-14 rounded-3xl border border-border bg-primary/8 p-8 sm:p-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 items-center">
            <div>
              <h3 className="text-2xl font-extrabold text-foreground">
                {t.whyFarmersTitle}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Every pre-order guarantees fair demand-based pricing for verified farmer groups while ensuring chemical-free, freshly harvested produce for your family.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
              {[
                "Admin-verified farmer groups",
                "Zero middleman price markup",
                "Protected Stripe pre-order payments",
                "Automatic refund on failed harvests",
              ].map((point) => (
                <div
                  key={point}
                  className="flex items-center gap-2 rounded-xl bg-card p-3 border border-border font-medium"
                >
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
