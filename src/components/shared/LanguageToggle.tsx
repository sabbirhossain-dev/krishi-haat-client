"use client";

import { Languages } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export function LanguageToggle() {
  const { lang, toggleLang } = useLanguage();

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleLang}
      className="gap-1.5 font-semibold"
      title="Switch Bangla / English"
    >
      <Languages className="h-4 w-4 text-primary" />
      <span>{lang === "en" ? "বাংলা" : "EN"}</span>
    </Button>
  );
}
