"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "bn";

const dictionary = {
  en: {
    brand: "KrishiHaat",
    tagline: "Farm-to-Home Harvest Pre-Order Platform",
    navHome: "Home",
    navBatches: "Harvest Batches",
    navAI: "AI Assistant",
    navAbout: "About",
    login: "Login",
    register: "Register",
    dashboard: "Dashboard",
    logout: "Logout",
    heroBadge: "Direct From Bangladeshi Farmers",
    heroTitle: "Pre-order This Season's Harvest, Straight From the Farmer",
    heroSubtitle:
      "Skip 3–4 middlemen. Book upcoming mangoes, lychees, aromatic rice, raw honey & river fish before harvest with transparent farm pricing.",
    browseHarvests: "Browse Harvests",
    sellHarvest: "Sell Your Harvest",
    openBatchesTitle: "Open Harvest Batches",
    openBatchesSub: "Fresh upcoming harvests available for pre-order right now",
    viewAllBatches: "View All Batches",
    viewDetails: "View Details",
    soldOut: "Sold Out",
    available: "Available",
    harvestDate: "Harvest",
    howItWorksTitle: "How KrishiHaat Works",
    howItWorksSub: "Four simple steps from farm soil to your kitchen table",
    step1Title: "Choose a Harvest",
    step1Desc: "Browse verified farmer groups and upcoming seasonal batches by district.",
    step2Title: "Pre-order in kg",
    step2Desc: "Select your required quantity in kg before the harvest date closes.",
    step3Title: "Pay Securely",
    step3Desc: "Complete payment online with Stripe Checkout. No hidden middleman fees.",
    step4Title: "Get It Delivered",
    step4Desc: "Farmers harvest to order and dispatch straight to your doorstep.",
    cropsInSeasonTitle: "Crops in Season",
    cropsInSeasonSub: "Curated Bangladeshi produce directly from origin districts",
    whyFarmersTitle: "Why Buy Direct From Farmers?",
    footerQuickLinks: "Quick Links",
    footerCategories: "Crop Categories",
    footerContact: "Contact Info",
    batchesHeading: "Harvest Batches",
    batchesSearchPlaceholder: "Search by batch title or crop...",
    searchBtn: "Search",
    allCategories: "All Categories",
    allDistricts: "All Districts",
    clearFilters: "Clear all filters",
    aboutBadge: "About KrishiHaat",
    aboutTitle: "Empowering Bangladeshi Farmers Through Direct Pre-Orders",
    aiTitle: "KrishiHaat AI Harvest Assistant",
    aiSubtitle: "Powered by Google Gemini using live open harvest batches from our database",
  },
  bn: {
    brand: "কৃষিহাট",
    tagline: "খামার থেকে সরাসরি ঘরে ফসল প্রি-অর্ডার প্ল্যাটফর্ম",
    navHome: "হোম",
    navBatches: "ফসলের ব্যাচ",
    navAI: "এআই সহকারী",
    navAbout: "আমাদের সম্পর্কে",
    login: "লগইন",
    register: "রেজিস্টার",
    dashboard: "ড্যাশবোর্ড",
    logout: "লগআউট",
    heroBadge: "সরাসরি বাংলাদেশের কৃষকের খামার থেকে",
    heroTitle: "মৌসুমি ফসল কাটার আগেই প্রি-অর্ডার করুন সরাসরি কৃষকের কাছ থেকে",
    heroSubtitle:
      "৩-৪টি মধ্যস্বত্বভোগী এড়িয়ে ন্যায্য মূল্যে রাজশহীর আম, দিনাজপুরের লিচু, চিনিগুঁড়া চাল, মধু ও পদ্মার ইলিশ প্রি-অর্ডার করুন।",
    browseHarvests: "ফসল দেখুন",
    sellHarvest: "ফসল বিক্রি করুন",
    openBatchesTitle: "চলমান ফসলের ব্যাচ",
    openBatchesSub: "প্রি-অর্ডারের জন্য উন্মুক্ত তাজা মৌসুমি ফসলের ব্যাচসমূহ",
    viewAllBatches: "সব ব্যাচ দেখুন",
    viewDetails: "বিস্তারিত দেখুন",
    soldOut: "শেষ হয়ে গেছে",
    available: "বাকি আছে",
    harvestDate: "সংগ্রহ",
    howItWorksTitle: "কৃষিহাট কীভাবে কাজ করে",
    howItWorksSub: "খামার থেকে আপনার টেবিল পর্যন্ত সহজ ৪টি ধাপ",
    step1Title: "ফসল বাছাই করুন",
    step1Desc: "যাচাইকৃত কৃষক গ্রুপ ও জেলাভিত্তিক আসন্ন ফসলের ব্যাচ দেখুন।",
    step2Title: "কেজি হিসেবে প্রি-অর্ডার",
    step2Desc: "ফসল তোলার তারিখের আগে আপনার প্রয়োজনীয় কেজি নির্ধারণ করুন।",
    step3Title: "নিরাপদ পেমেন্ট",
    step3Desc: "Stripe-এর মাধ্যমে নিরাপদ অনলাইন পেমেন্ট সম্পন্ন করুন।",
    step4Title: "সরাসরি ডেলিভারি",
    step4Desc: "ফসল তোলার সাথে সাথেই আপনার ঠিকানায় পৌঁছে যাবে।",
    cropsInSeasonTitle: "মৌসুমি ফসলসমূহ",
    cropsInSeasonSub: "দেশের সেরা উৎস জেলা থেকে সংগৃহীত খাঁটি কৃষিপণ্য",
    whyFarmersTitle: "কেন সরাসরি কৃষকের কাছ থেকে কিনবেন?",
    footerQuickLinks: "প্রয়োজনীয় লিংক",
    footerCategories: "ফসলের ধরন",
    footerContact: "যোগাযোগ",
    batchesHeading: "ফসলের ব্যাচসমূহ",
    batchesSearchPlaceholder: "ফসল বা ব্যাচের নাম দিয়ে খুঁজুন...",
    searchBtn: "খুঁজুন",
    allCategories: "সব ক্যাটাগরি",
    allDistricts: "সব জেলা",
    clearFilters: "ফিল্টার মুছুন",
    aboutBadge: "কৃষিহাট সম্পর্কে",
    aboutTitle: "সরাসরি প্রি-অর্ডারের মাধ্যমে বাংলাদেশের কৃষকদের ক্ষমতায়ন",
    aiTitle: "কৃষিহাট এআই ফসল সহকারী",
    aiSubtitle: "ডাটাবেজের চলমান ফসলের ব্যাচ অনুযায়ী Google Gemini-চালিত সহকারী",
  },
} as const;

type Dictionary = (typeof dictionary)["en"];

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("krishihaat_lang");
    if (saved === "en" || saved === "bn") {
      setLangState(saved);
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    localStorage.setItem("krishihaat_lang", next);
  };

  const toggleLang = () => {
    setLang(lang === "en" ? "bn" : "en");
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: dictionary[lang] as Dictionary,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
