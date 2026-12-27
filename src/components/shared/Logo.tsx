"use client";

import Link from "next/link";
import { Sprout } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export function Logo({ href = "/" }: { href?: string }) {
  const { t } = useLanguage();

  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
        <Sprout className="h-5 w-5" />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-foreground">
        {t.brand}
      </span>
    </Link>
  );
}
