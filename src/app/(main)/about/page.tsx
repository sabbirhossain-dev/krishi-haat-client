"use client";

import Link from "next/link";
import { Sprout, ShieldCheck, Truck, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

export default function AboutPage() {
  const { t } = useLanguage();
  const pillars = [
    {
      icon: Users,
      title: "Verified Farmer Cooperatives",
      desc: "Every operator is verified by the KrishiHaat Admin before publishing a single harvest batch.",
    },
    {
      icon: Sprout,
      title: "Pre-Order Before Harvest",
      desc: "Farmers know exact city demand in advance and receive fair pricing without middlemen.",
    },
    {
      icon: ShieldCheck,
      title: "Protected Online Payments",
      desc: "Full transparency with Stripe Checkout and automatic refund protection if a crop fails.",
    },
    {
      icon: Truck,
      title: "Direct Origin Traceability",
      desc: "Know the exact district, farm name, and harvest date of every kilogram you order.",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <div className="text-center space-y-4">
        <span className="inline-block rounded-full bg-primary/12 px-4 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          {t.aboutBadge}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground">
          {t.aboutTitle}
        </h1>
        <p className="mx-auto max-w-2xl text-base text-muted-foreground leading-relaxed">
          In Bangladesh, seasonal produce like mangoes, lychees, aromatic rice, raw honey, and river fish often pass through 3 to 4 middlemen before reaching city homes. KrishiHaat bridges that gap directly.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardContent className="p-6 flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-bold text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="rounded-3xl border border-border bg-primary/8 p-8 text-center space-y-4">
        <h2 className="text-2xl font-extrabold text-foreground">
          Ready to explore this season&apos;s harvests?
        </h2>
        <div className="flex justify-center gap-3">
          <Link href="/batches">
            <Button size="lg">Browse Harvest Batches</Button>
          </Link>
          <Link href="/register">
            <Button size="lg" variant="outline">
              Join as Operator
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
