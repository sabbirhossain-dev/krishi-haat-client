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
    // Dashboard shared
    dashWebsite: "Website",
    dashBackHome: "Back to Home",
    dashOverview: "Overview",
    dashAnalytics: "Analytics",
    dashMyOrders: "My Orders",
    dashPaymentHistory: "Payment History",
    dashAddBatch: "Add Batch",
    dashMyBatches: "My Batches",
    dashManageCrops: "Manage Crops",
    dashManageUsers: "Manage Users",
    dashAllBatches: "All Batches",
    dashTransactions: "Transactions",
    dashProfile: "Profile",
    dashRoleUser: "User Dashboard",
    dashRoleOperator: "Operator Dashboard",
    dashRoleAdmin: "Admin Dashboard",
    // User Dashboard
    userOverviewTitle: "Buyer Overview",
    userOverviewSub: "Track your harvest pre-orders and total farm purchases",
    statTotalOrders: "Total Orders",
    statActiveOrders: "Active Orders",
    statTotalKgPurchased: "Total Kg Purchased",
    statTotalSpent: "Total Spent",
    // Operator Dashboard
    opOverviewTitle: "Operator Overview",
    opPendingBanner:
      "Your account is waiting for admin verification. You can create batches after you are verified.",
    statTotalBatches: "Total Batches",
    statOpenBatches: "Open Batches",
    statTotalKgSold: "Total Kg Sold",
    statTotalRevenue: "Total Revenue",
    opAddBatchTitle: "Add Harvest Batch",
    opMyBatchesTitle: "My Harvest Batches",
    // Admin Dashboard
    adminAnalyticsTitle: "Platform Analytics",
    adminAnalyticsSub: "Aggregated platform metrics powered by MongoDB pipelines",
    statTotalUsers: "Total Users",
    statTotalOperators: "Total Operators",
    adminRevenueChartTitle: "Revenue by Crop Category",
    adminCropsTitle: "Manage Crops",
    adminUsersTitle: "Manage Users",
    adminBatchesTitle: "All Harvest Batches",
    adminTransactionsTitle: "Transactions",
    adminTotalValidRevenue: "Total Valid Platform Revenue",
    // Profile
    profileTitle: "My Profile",
    profileSub: "Update your contact information, photo, and delivery/farm address",
    saveChanges: "Save Changes",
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
    // Dashboard shared
    dashWebsite: "ওয়েবসাইট",
    dashBackHome: "হোমে ফিরে যান",
    dashOverview: "ওভারভিউ",
    dashAnalytics: "অ্যানালিটিক্স",
    dashMyOrders: "আমার অর্ডার",
    dashPaymentHistory: "পেমেন্ট হিস্ট্রি",
    dashAddBatch: "ব্যাচ যোগ করুন",
    dashMyBatches: "আমার ব্যাচসমূহ",
    dashManageCrops: "ফসল পরিচালনা",
    dashManageUsers: "ইউজার পরিচালনা",
    dashAllBatches: "সব ব্যাচ",
    dashTransactions: "লেনদেনসমূহ",
    dashProfile: "প্রোফাইল",
    dashRoleUser: "ক্রেতা ড্যাশবোর্ড",
    dashRoleOperator: "অপারেটর ড্যাশবোর্ড",
    dashRoleAdmin: "অ্যাডমিন ড্যাশবোর্ড",
    // User Dashboard
    userOverviewTitle: "ক্রেতা ওভারভিউ",
    userOverviewSub: "আপনার ফসল প্রি-অর্ডার ও মোট কেনাকাটার হিসাব দেখুন",
    statTotalOrders: "মোট অর্ডার",
    statActiveOrders: "চলমান অর্ডার",
    statTotalKgPurchased: "মোট কেনা (কেজি)",
    statTotalSpent: "মোট খরচ",
    // Operator Dashboard
    opOverviewTitle: "অপারেটর ওভারভিউ",
    opPendingBanner:
      "আপনার অ্যাকাউন্ট অ্যাডমিন যাচাইয়ের অপেক্ষায় রয়েছে। যাচাইকৃত হলেই আপনি নতুন ব্যাচ তৈরি করতে পারবেন।",
    statTotalBatches: "মোট ব্যাচ",
    statOpenBatches: "চালু ব্যাচ",
    statTotalKgSold: "মোট বিক্রি (কেজি)",
    statTotalRevenue: "মোট আয়",
    opAddBatchTitle: "নতুন ফসলের ব্যাচ যোগ করুন",
    opMyBatchesTitle: "আমার ফসলের ব্যাচসমূহ",
    // Admin Dashboard
    adminAnalyticsTitle: "প্ল্যাটফর্ম অ্যানালিটিক্স",
    adminAnalyticsSub: "MongoDB অ্যাগ্রিগেশন পাইপলাইন থেকে প্রাপ্ত প্ল্যাটফর্মের পরিসংখ্যান",
    statTotalUsers: "মোট ইউজার",
    statTotalOperators: "মোট অপারেটর",
    adminRevenueChartTitle: "ক্যাটাগরি অনুযায়ী আয়",
    adminCropsTitle: "ফসল পরিচালনা",
    adminUsersTitle: "ইউজার পরিচালনা",
    adminBatchesTitle: "সব ফসলের ব্যাচ",
    adminTransactionsTitle: "সকল লেনদেন",
    adminTotalValidRevenue: "মোট বৈধ প্ল্যাটফর্ম আয়",
    // Profile
    profileTitle: "আমার প্রোফাইল",
    profileSub: "আপনার যোগাযোগের তথ্য, ছবি ও ঠিকানা আপডেট করুন",
    saveChanges: "পরিবর্তন সেভ করুন",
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
